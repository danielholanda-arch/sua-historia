import { Injectable } from '@nestjs/common';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { IGameSession, IStory, IUserProfile } from '@storyforge/shared';
import { DEFAULT_PROFILE, DEFAULT_SESSIONS, DEFAULT_STORIES } from './seed-data.js';

export interface ISessionEventRecord {
  id: string;
  sessionId: string;
  turnNumber: number;
  eventType: string;
  payloadJson: string;
  createdAt: string;
}

export const DEFAULT_USER_ID = DEFAULT_PROFILE.id;

function maskApiKey(key: string): string {
  const clean = key.trim();
  if (clean.length <= 8) return '••••••••';
  return `${clean.slice(0, 4)}••••${clean.slice(-4)}`;
}

@Injectable()
export class LocalStoreService {
  private readonly db: DatabaseSync;

  constructor(
    dbPath = resolve(process.cwd(), 'data', 'storyforge.db'),
    seedDemoData = false,
  ) {
    if (dbPath !== ':memory:') {
      mkdirSync(dirname(dbPath), { recursive: true });
    }
    this.db = new DatabaseSync(dbPath);
    if (dbPath !== ':memory:') {
      this.db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL;');
    }
    this.initSchema();
    this.seedIfEmpty(seedDemoData);
  }

  private initSchema(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS stories (
        id TEXT PRIMARY KEY,
        status TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        data TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        story_id TEXT NOT NULL,
        user_id TEXT NOT NULL DEFAULT '${DEFAULT_USER_ID}',
        updated_at TEXT NOT NULL,
        data TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS session_events (
        id TEXT PRIMARY KEY,
        session_id TEXT NOT NULL,
        turn_number INTEGER NOT NULL,
        event_type TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS session_snapshots (
        session_id TEXT PRIMARY KEY,
        data TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS idempotency_keys (
        session_id TEXT NOT NULL,
        idempotency_key TEXT NOT NULL,
        turn_id TEXT NOT NULL,
        PRIMARY KEY (session_id, idempotency_key)
      );

      CREATE TABLE IF NOT EXISTS profile (
        id TEXT PRIMARY KEY,
        data TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS user_secrets (
        user_id TEXT PRIMARY KEY,
        gemini_api_key TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_sessions_story_id ON sessions(story_id);
      CREATE INDEX IF NOT EXISTS idx_session_events_session_turn ON session_events(session_id, turn_number);
    `);

    // Migração segura para bancos existentes sem a coluna user_id em sessions
    const cols = this.db.prepare('PRAGMA table_info(sessions)').all() as Array<{ name: string }>;
    if (!cols.some((c) => c.name === 'user_id')) {
      this.db.exec(
        `ALTER TABLE sessions ADD COLUMN user_id TEXT NOT NULL DEFAULT '${DEFAULT_USER_ID}';`,
      );
    }
    this.db.exec('CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);');
  }

  runInTransaction<T>(fn: () => T): T {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const result = fn();
      this.db.exec('COMMIT');
      return result;
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }

  private seedIfEmpty(seedDemoData: boolean): void {
    if (seedDemoData) {
      const storyCount = this.db.prepare('SELECT COUNT(*) as total FROM stories').get() as {
        total: number;
      };
      if (storyCount.total === 0) {
        for (const story of DEFAULT_STORIES) {
          this.saveStory({ ...story, authorId: story.authorId ?? DEFAULT_USER_ID });
        }
      }

      const sessionCount = this.db.prepare('SELECT COUNT(*) as total FROM sessions').get() as {
        total: number;
      };
      if (sessionCount.total === 0) {
        for (const session of DEFAULT_SESSIONS) {
          this.saveSession({ ...session, userId: session.userId ?? DEFAULT_USER_ID });
        }
      }
    }

    const profileRow = this.db
      .prepare('SELECT data FROM profile WHERE id = ?')
      .get(DEFAULT_PROFILE.id) as { data: string } | undefined;
    if (!profileRow) {
      this.saveProfile(DEFAULT_PROFILE);
    }
  }

  private normalizeStory(raw: IStory): IStory {
    return {
      ...raw,
      authorId: raw.authorId ?? DEFAULT_USER_ID,
    };
  }

  private normalizeSession(raw: IGameSession): IGameSession {
    return {
      ...raw,
      userId: raw.userId ?? DEFAULT_USER_ID,
    };
  }

  listStories(): IStory[] {
    const rows = this.db
      .prepare('SELECT data FROM stories ORDER BY updated_at DESC')
      .all() as Array<{ data: string }>;
    return rows.map((row) => this.normalizeStory(JSON.parse(row.data) as IStory));
  }

  getStory(id: string): IStory | null {
    const row = this.db.prepare('SELECT data FROM stories WHERE id = ?').get(id) as
      | { data: string }
      | undefined;
    return row ? this.normalizeStory(JSON.parse(row.data) as IStory) : null;
  }

  saveStory(story: IStory): IStory {
    const normalized = this.normalizeStory(story);
    this.db
      .prepare(
        `INSERT INTO stories (id, status, updated_at, data)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           status = excluded.status,
           updated_at = excluded.updated_at,
           data = excluded.data`,
      )
      .run(normalized.id, normalized.status, normalized.updatedAt, JSON.stringify(normalized));
    return normalized;
  }

  deleteStory(id: string): boolean {
    return this.runInTransaction(() => {
      const existing = this.getStory(id);
      if (!existing) return false;
      this.db
        .prepare(
          'DELETE FROM session_events WHERE session_id IN (SELECT id FROM sessions WHERE story_id = ?)',
        )
        .run(id);
      this.db
        .prepare(
          'DELETE FROM session_snapshots WHERE session_id IN (SELECT id FROM sessions WHERE story_id = ?)',
        )
        .run(id);
      this.db
        .prepare(
          'DELETE FROM idempotency_keys WHERE session_id IN (SELECT id FROM sessions WHERE story_id = ?)',
        )
        .run(id);
      this.db.prepare('DELETE FROM sessions WHERE story_id = ?').run(id);
      this.db.prepare('DELETE FROM stories WHERE id = ?').run(id);
      return true;
    });
  }

  listSessions(userId?: string): IGameSession[] {
    const rows = userId
      ? (this.db
          .prepare('SELECT data FROM sessions WHERE user_id = ? ORDER BY updated_at DESC')
          .all(userId) as Array<{ data: string }>)
      : (this.db
          .prepare('SELECT data FROM sessions ORDER BY updated_at DESC')
          .all() as Array<{ data: string }>);
    return rows.map((row) => this.normalizeSession(JSON.parse(row.data) as IGameSession));
  }

  getSession(id: string): IGameSession | null {
    const row = this.db.prepare('SELECT data FROM sessions WHERE id = ?').get(id) as
      | { data: string }
      | undefined;
    return row ? this.normalizeSession(JSON.parse(row.data) as IGameSession) : null;
  }

  saveSession(session: IGameSession): IGameSession {
    const normalized = this.normalizeSession(session);
    this.db
      .prepare(
        `INSERT INTO sessions (id, story_id, user_id, updated_at, data)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           story_id = excluded.story_id,
           user_id = excluded.user_id,
           updated_at = excluded.updated_at,
           data = excluded.data`,
      )
      .run(
        normalized.id,
        normalized.storyId,
        normalized.userId ?? DEFAULT_USER_ID,
        normalized.updatedAt,
        JSON.stringify(normalized),
      );
    return normalized;
  }

  saveSessionSnapshot(session: IGameSession): void {
    this.db
      .prepare(
        `INSERT INTO session_snapshots (session_id, data, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(session_id) DO UPDATE SET
           data = excluded.data,
           updated_at = excluded.updated_at`,
      )
      .run(session.id, JSON.stringify(session), new Date().toISOString());
  }

  getSessionSnapshot(sessionId: string): IGameSession | null {
    const row = this.db
      .prepare('SELECT data FROM session_snapshots WHERE session_id = ?')
      .get(sessionId) as { data: string } | undefined;
    return row ? this.normalizeSession(JSON.parse(row.data) as IGameSession) : null;
  }

  clearSessionSnapshot(sessionId: string): void {
    this.db.prepare('DELETE FROM session_snapshots WHERE session_id = ?').run(sessionId);
  }

  deleteSession(sessionId: string): boolean {
    return this.runInTransaction(() => {
      const existing = this.getSession(sessionId);
      if (!existing) return false;
      this.db.prepare('DELETE FROM session_events WHERE session_id = ?').run(sessionId);
      this.db.prepare('DELETE FROM session_snapshots WHERE session_id = ?').run(sessionId);
      this.db.prepare('DELETE FROM idempotency_keys WHERE session_id = ?').run(sessionId);
      this.db.prepare('DELETE FROM sessions WHERE id = ?').run(sessionId);
      return true;
    });
  }

  hasIdempotencyKey(sessionId: string, key: string): boolean {
    const row = this.db
      .prepare(
        'SELECT turn_id FROM idempotency_keys WHERE session_id = ? AND idempotency_key = ?',
      )
      .get(sessionId, key);
    return Boolean(row);
  }

  recordIdempotencyKey(sessionId: string, key: string, turnId: string): void {
    this.db
      .prepare(
        `INSERT OR IGNORE INTO idempotency_keys (session_id, idempotency_key, turn_id)
         VALUES (?, ?, ?)`,
      )
      .run(sessionId, key, turnId);
  }

  appendSessionEvent(event: ISessionEventRecord): void {
    this.db
      .prepare(
        `INSERT INTO session_events (id, session_id, turn_number, event_type, payload_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
      )
      .run(
        event.id,
        event.sessionId,
        event.turnNumber,
        event.eventType,
        event.payloadJson,
        event.createdAt,
      );
  }

  deleteSessionEventsForTurn(sessionId: string, turnNumber: number): void {
    this.db
      .prepare('DELETE FROM session_events WHERE session_id = ? AND turn_number = ?')
      .run(sessionId, turnNumber);
  }

  listSessionEvents(sessionId: string): ISessionEventRecord[] {
    return this.db
      .prepare(
        `SELECT id, session_id as sessionId, turn_number as turnNumber, event_type as eventType,
                payload_json as payloadJson, created_at as createdAt
         FROM session_events
         WHERE session_id = ?
         ORDER BY turn_number ASC, created_at ASC`,
      )
      .all(sessionId) as unknown as ISessionEventRecord[];
  }

  getUserGeminiApiKey(userId = DEFAULT_USER_ID): string | undefined {
    const row = this.db
      .prepare('SELECT gemini_api_key FROM user_secrets WHERE user_id = ?')
      .get(userId) as { gemini_api_key: string } | undefined;
    const clean = row?.gemini_api_key?.trim();
    return clean || undefined;
  }

  setUserGeminiApiKey(userId: string, apiKey: string): void {
    const clean = apiKey.trim();
    if (!clean) {
      this.db.prepare('DELETE FROM user_secrets WHERE user_id = ?').run(userId);
      return;
    }
    this.db
      .prepare(
        `INSERT INTO user_secrets (user_id, gemini_api_key, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(user_id) DO UPDATE SET
           gemini_api_key = excluded.gemini_api_key,
           updated_at = excluded.updated_at`,
      )
      .run(userId, clean, new Date().toISOString());
  }

  getProfile(
    userId = DEFAULT_USER_ID,
    fallbackDisplayName?: string,
    fallbackLogin?: string,
  ): IUserProfile {
    const row = this.db.prepare('SELECT data FROM profile WHERE id = ?').get(userId) as
      | { data: string }
      | undefined;
    const storedKey = this.getUserGeminiApiKey(userId);
    const keyMeta = storedKey
      ? { hasGeminiApiKey: true, geminiApiKeyMasked: maskApiKey(storedKey) }
      : { hasGeminiApiKey: false, geminiApiKeyMasked: undefined };

    if (!row) {
      const base: IUserProfile =
        userId === DEFAULT_PROFILE.id
          ? DEFAULT_PROFILE
          : {
              ...DEFAULT_PROFILE,
              id: userId,
              displayName: fallbackDisplayName || 'Jogador',
              handle: fallbackLogin ? `@${fallbackLogin}` : `@${userId}`,
              bio: '',
              characters: [],
              activeCharacterId: undefined,
            };
      return { ...base, ...keyMeta };
    }

    const parsed = JSON.parse(row.data) as Partial<IUserProfile>;
    return {
      ...DEFAULT_PROFILE,
      id: userId,
      ...parsed,
      characters: Array.isArray(parsed.characters) ? parsed.characters : [],
      preferences: { ...DEFAULT_PROFILE.preferences, ...parsed.preferences },
      ...keyMeta,
    };
  }

  saveProfile(profile: IUserProfile): IUserProfile {
    const sanitized: IUserProfile = {
      id: profile.id,
      displayName: profile.displayName,
      handle: profile.handle,
      bio: profile.bio,
      favoriteGenre: profile.favoriteGenre,
      activeCharacterId: profile.activeCharacterId,
      characters: profile.characters,
      preferences: profile.preferences,
    };
    this.db
      .prepare(
        `INSERT INTO profile (id, data)
         VALUES (?, ?)
         ON CONFLICT(id) DO UPDATE SET data = excluded.data`,
      )
      .run(sanitized.id, JSON.stringify(sanitized));
    return this.getProfile(sanitized.id);
  }
}
