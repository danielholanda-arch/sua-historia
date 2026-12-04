import type {
  IGameSession,
  IGameTurn,
  ISendActionInput,
  ISendActionResponse,
  IStory,
  ResponseTokenTier,
} from '@storyforge/shared';
import { SEED_SESSIONS } from '@/constants/seedData';
import { ApiHttpError, apiRequest, apiStreamPost } from './apiClient';
import { storageService } from './storageService';
import { storyService } from './storyService';

const SESSIONS_KEY = 'storyforge:sessions:v1';
const SNAPSHOTS_KEY = 'storyforge:session-snapshots:v1';

export interface IActionStreamProgress {
  phase: string;
  partialNarration?: string;
}

function readSessions(): IGameSession[] {
  return storageService.get<IGameSession[]>(SESSIONS_KEY, SEED_SESSIONS);
}

function writeSessions(sessions: IGameSession[]): void {
  storageService.set(SESSIONS_KEY, sessions);
}

function saveLocalSnapshot(session: IGameSession): void {
  const snapshots = storageService.get<Record<string, IGameSession>>(SNAPSHOTS_KEY, {});
  snapshots[session.id] = session;
  storageService.set(SNAPSHOTS_KEY, snapshots);
}

function popLocalSnapshot(sessionId: string): IGameSession | null {
  const snapshots = storageService.get<Record<string, IGameSession>>(SNAPSHOTS_KEY, {});
  const found = snapshots[sessionId] ?? null;
  if (found) {
    delete snapshots[sessionId];
    storageService.set(SNAPSHOTS_KEY, snapshots);
  }
  return found;
}

interface IActionInterpretation {
  intent: string;
  resolution: IGameTurn['resolution'];
  narration: string;
  emittedEvents: string[];
  newFact?: string;
  suggestedActions: string[];
  trustDelta?: number;
  dayAdvance: number;
}

function interpretActionLocally(actionText: string, session: IGameSession): IActionInterpretation {
  const raw = actionText.trim();
  const norm = raw.toLocaleLowerCase('pt-BR');
  const leadChar =
    session.characters.find((c) => c.status !== 'dead')?.name ??
    session.characters[0]?.name ??
    'Alguém próximo';

  if (raw.startsWith('/') && session.commands?.length) {
    const matchedCmd = session.commands.find((c) => {
      const token = c.command.trim().toLocaleLowerCase('pt-BR');
      const normalized = token.startsWith('/') ? token : `/${token}`;
      return norm.startsWith(normalized);
    });
    if (matchedCmd) {
      return {
        intent: 'comando_historia',
        resolution: 'success',
        narration: `Comando ${matchedCmd.command} ativado — ${matchedCmd.description}.\n\n${matchedCmd.prompt || 'O estado atual da cena e das relações é atualizado com base nos acontecimentos recentes.'}\n\nQual será o seu próximo movimento?`,
        emittedEvents: ['SLASH_COMMAND_EXECUTED'],
        suggestedActions: session.suggestedActions,
        dayAdvance: 0,
      };
    }
  }

  if (/rei|lorde|audi[eê]ncia|nobre|corte/.test(norm)) {
    return {
      intent: 'negociar_protecao',
      resolution: 'partial',
      narration:
        'Os guardas da Cidadela recebem sua solicitação, mas o rei não é obrigado a atendê-lo de imediato. O capitão exige o registro formal de uma petição antes de liberar a entrada.',
      emittedEvents: ['AUDIENCE_REQUESTED', 'PLOT_THREAD_OPENED'],
      newFact: 'Petição de audiência registrada na Cidadela Real.',
      suggestedActions: [
        'Aguardar na antecâmara observando quem entra e sai.',
        'Subornar um escrivão para acelerar a audiência.',
        'Procurar outro aliado fora da corte.',
      ],
      dayAdvance: 1,
    };
  }

  if (/perdo|convers|explic|dialog/.test(norm)) {
    return {
      intent: 'reconciliacao_ou_dialogo',
      resolution: 'partial',
      narration: `Você baixa a guarda o suficiente para ouvir. ${leadChar} hesita antes de revelar que recebeu ameaças diretas nos últimos dias. A confiança não volta por completo, mas a porta para a verdade se abre.`,
      emittedEvents: ['RECONCILIATION_ATTEMPTED', 'RELATIONSHIP_REEVALUATED'],
      newFact: `${leadChar} revelou estar agindo sob ameaça direta.`,
      suggestedActions: [
        'Exigir o nome de quem está por trás das ameaças.',
        'Pedir provas concretas agora mesmo.',
        'Afastar-se e decidir depois.',
      ],
      trustDelta: 15,
      dayAdvance: 0,
    };
  }

  if (/ir embora|fug|partir|viaj|sair/.test(norm)) {
    return {
      intent: 'afastamento',
      resolution: 'success',
      narration:
        'Você vira as costas ao salão e parte antes que a notícia se espalhe. As estradas seguem abertas, mas os conflitos locais continuam amadurecendo sem a sua intervenção.',
      emittedEvents: ['TRAVEL_ATTEMPTED', 'PLOT_THREAD_DEPRIORITIZED'],
      newFact: `Você deixou ${session.worldState.currentLocation} por vontade própria.`,
      suggestedActions: [
        'Seguir para a fronteira em busca de anonimato.',
        'Parar em uma taverna para ouvir rumores da região.',
        'Enviar um mensageiro anônimo de volta à cidade.',
      ],
      dayAdvance: 2,
    };
  }

  if (/mata|matar|cortar|ferir|atac|arrancar|golpear/.test(norm)) {
    return {
      intent: 'agressao',
      resolution: 'partial',
      narration:
        'Você avança com hostilidade, mas o alvo recua a tempo e os ruídos atraem atenção no corredor. O motor registra a tentativa de confronto — nenhum ferimento irreversível foi confirmado ainda.',
      emittedEvents: ['ATTACK_ATTEMPTED', 'OUTCOME_PENDING'],
      newFact: 'Confronto físico interrompido antes de se tornar fatal.',
      suggestedActions: [
        'Recuar antes da chegada dos guardas.',
        'Imobilizar e interrogar sem ferir.',
        'Desarmar a situação com uma ameaça velada.',
      ],
      trustDelta: -30,
      dayAdvance: 0,
    };
  }

  return {
    intent: 'acao_personalizada',
    resolution: 'success',
    narration: `Sua iniciativa (“${actionText.trim()}”) é avaliada diante dos recursos, local e pessoas presentes em ${session.worldState.currentLocation}. O ambiente reage de forma coerente e o registro narrativo preserva as consequências confirmadas.`,
    emittedEvents: ['CUSTOM_ACTION', 'CONTEXT_VALIDATION'],
    newFact: `Ação registrada no turno ${session.turnCount + 1}: ${actionText.trim()}`,
    suggestedActions: [
      'Observar a reação das pessoas ao redor.',
      'Investigar pistas próximas antes de avançar.',
      'Mudar de região para buscar novos contatos.',
    ],
    dayAdvance: 1,
  };
}

function sendActionOffline(sessionId: string, payload: ISendActionInput, cause?: unknown): ISendActionResponse {
  const sessions = readSessions();
  const current = sessions.find((s) => s.id === sessionId);
  if (!current) {
    throw new Error('Sessão não encontrada.', { cause });
  }

  saveLocalSnapshot(current);

  const now = new Date().toISOString();
  const nextTurnNumber = current.turnCount + 1;
  const outcome = interpretActionLocally(payload.actionText, current);

  const playerTurn: IGameTurn = {
    id: `turn-p-${payload.idempotencyKey}`,
    turnNumber: nextTurnNumber,
    speaker: 'player',
    text: payload.actionText.trim(),
    timestamp: now,
  };

  const narratorTurn: IGameTurn = {
    id: `turn-n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    turnNumber: nextTurnNumber,
    speaker: 'narrator',
    text: outcome.narration,
    intent: outcome.intent,
    resolution: outcome.resolution,
    emittedEvents: outcome.emittedEvents,
    timestamp: now,
  };

  const updatedCharacters = current.characters.map((char, idx) =>
    idx === 0 && outcome.trustDelta && char.status !== 'dead'
      ? {
          ...char,
          trustLevel: Math.max(-100, Math.min(100, char.trustLevel + outcome.trustDelta)),
        }
      : char,
  );

  const updatedFacts = outcome.newFact
    ? [...current.worldState.playerKnownFacts, outcome.newFact]
    : current.worldState.playerKnownFacts;

  const updatedSession: IGameSession = {
    ...current,
    turnCount: nextTurnNumber,
    updatedAt: now,
    worldState: {
      ...current.worldState,
      worldDay: current.worldState.worldDay + outcome.dayAdvance,
      playerKnownFacts: updatedFacts,
    },
    characters: updatedCharacters,
    suggestedActions: outcome.suggestedActions,
    turns: [...current.turns, playerTurn, narratorTurn],
  };

  writeSessions(sessions.map((s) => (s.id === sessionId ? updatedSession : s)));
  return { session: updatedSession, newTurn: narratorTurn };
}

export const sessionService = {
  async listSessions(): Promise<IGameSession[]> {
    try {
      return await apiRequest<IGameSession[]>('/sessions');
    } catch (error) {
      if (error instanceof ApiHttpError) throw error;
      return readSessions();
    }
  },

  async getSessionById(sessionId: string): Promise<IGameSession | null> {
    try {
      return await apiRequest<IGameSession>(`/sessions/${encodeURIComponent(sessionId)}`);
    } catch (error) {
      if (error instanceof ApiHttpError) {
        if (error.status === 404) return null;
        throw error;
      }
      return readSessions().find((s) => s.id === sessionId) ?? null;
    }
  },

  async deleteSession(sessionId: string): Promise<void> {
    try {
      await apiRequest<{ deleted: boolean }>(`/sessions/${encodeURIComponent(sessionId)}`, {
        method: 'DELETE',
      });
    } catch (error) {
      if (error instanceof ApiHttpError && error.status !== 404) {
        throw error;
      }
    }
    const remaining = readSessions().filter((s) => s.id !== sessionId);
    writeSessions(remaining);
  },

  async createSession(
    story: IStory,
    protagonist?:
      | { name?: string; role?: string; bio?: string; responseTokens?: ResponseTokenTier }
      | string,
  ): Promise<IGameSession> {
    const opts = typeof protagonist === 'string' ? { role: protagonist } : (protagonist ?? {});

    try {
      return await apiRequest<IGameSession>('/sessions', {
        method: 'POST',
        body: JSON.stringify({
          storyId: story.id,
          protagonistName: opts.name,
          protagonistRole: opts.role,
          protagonistBio: opts.bio,
          responseTokens: opts.responseTokens,
        }),
      });
    } catch (error) {
      if (error instanceof ApiHttpError) throw error;
      const now = new Date().toISOString();
      const firstLocation = story.blueprint.locations[0];
      const protagonistRole = opts.role ?? 'Viajante';

      const session: IGameSession = {
        id: `session-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        storyId: story.id,
        storyTitle: story.title,
        storyVersion: story.version,
        storySummary: {
          genre: story.blueprint.genre,
          tone: story.blueprint.tone,
          subtitle: story.subtitle || undefined,
          premisePrompt: story.premisePrompt || story.subtitle,
          openingHook: story.blueprint.openingHook || undefined,
          globalCrisis: story.blueprint.globalCrisis || undefined,
          politicalPlot: story.blueprint.politicalPlot || undefined,
          locations: story.blueprint.locations.map((l) => ({
            name: l.name,
            region: l.region,
            description: l.description,
          })),
          rules: story.blueprint.rules.map((r) => ({
            label: r.label,
            description: r.description,
          })),
          acts: story.blueprint.acts
            .filter((a) => a.title || a.summary)
            .map((a) => ({ roman: a.roman, title: a.title, summary: a.summary })),
        },
        protagonistName: opts.name,
        protagonistRole,
        protagonistBio: opts.bio,
        status: 'active',
        turnCount: 1,
        updatedAt: now,
        worldState: {
          worldDay: 1,
          currentAct: 1,
          currentLocation: firstLocation?.name ?? 'Ponto de Partida',
          region: firstLocation?.region ?? 'Região Central',
          activeCrises: story.blueprint.globalCrisis ? [story.blueprint.globalCrisis] : [],
          canonicalFacts: [`História iniciada na versão v${story.version}.`],
          playerKnownFacts: [story.blueprint.openingHook].filter(Boolean),
          regions: [],
          worldRipples: [],
        },
        characters: story.blueprint.characters.map((char) => {
          const initialLoc = story.blueprint.locations.find((l) => l.id === char.initialLocationId);
          return {
            characterId: char.id,
            name: char.name,
            role: char.role,
            status: char.isAlive ? 'healthy' : 'dead',
            trustLevel: 0,
            locationName: initialLoc?.name ?? firstLocation?.name ?? 'Ponto de Partida',
            homeRegion: initialLoc?.region ?? firstLocation?.region ?? 'Região Central',
            knownFacts: [char.motivation],
          };
        }),
        plotThreads: story.blueprint.acts.map((act, index) => ({
          id: `thread-act-${act.number}`,
          title: act.title,
          status: 'active',
          visibility: index === 0 ? 'known' : 'hidden',
        })),
        stats: story.blueprint.stats?.length
          ? story.blueprint.stats.map((s) => ({
              id: s.id,
              name: s.name,
              value: s.initialValue,
              minValue: s.minValue,
              maxValue: s.maxValue,
              description: s.description,
            }))
          : undefined,
        commands: story.blueprint.commands?.length
          ? story.blueprint.commands.map((c) => ({
              command: c.command,
              description: c.description,
              prompt: c.prompt,
            }))
          : undefined,
        suggestedActions: [
          'Observar o ambiente e identificar quem está por perto.',
          'Iniciar uma conversa direta com o personagem mais próximo.',
          'Seguir outro caminho fora do esperado.',
        ],
        turns: [
          {
            id: `turn-sys-${Date.now()}`,
            turnNumber: 1,
            speaker: 'system',
            text: `Sessão iniciada como ${protagonistRole} · Ato I — ${story.blueprint.acts[0]?.title ?? 'Início'}.`,
            timestamp: now,
          },
          {
            id: `turn-nar-${Date.now() + 1}`,
            turnNumber: 1,
            speaker: 'narrator',
            text: `${story.blueprint.openingHook}. ${story.premisePrompt}`,
            timestamp: now,
          },
        ],
      };

      const sessions = readSessions();
      writeSessions([session, ...sessions]);
      return session;
    }
  },

  async sendAction(
    sessionId: string,
    payload: ISendActionInput,
    onProgress?: (event: IActionStreamProgress) => void,
  ): Promise<ISendActionResponse> {
    // Tenta streaming SSE quando o caller quer progresso em tempo real
    if (onProgress && typeof ReadableStream !== 'undefined') {
      try {
        return await apiStreamPost<ISendActionResponse, IActionStreamProgress>(
          `/sessions/${encodeURIComponent(sessionId)}/actions/stream`,
          payload,
          {
            onProgress,
            onDone: () => undefined,
          },
        );
      } catch (error) {
        if (error instanceof ApiHttpError) {
          throw error;
        }
        // Se SSE não estiver disponível ou falhar por rede, cai no endpoint padrão/offline
      }
    }

    try {
      return await apiRequest<ISendActionResponse>(
        `/sessions/${encodeURIComponent(sessionId)}/actions`,
        {
          method: 'POST',
          body: JSON.stringify(payload),
        },
      );
    } catch (error) {
      if (error instanceof ApiHttpError) {
        throw error;
      }
      return sendActionOffline(sessionId, payload, error);
    }
  },

  async undoLastTurn(sessionId: string): Promise<IGameSession> {
    try {
      return await apiRequest<IGameSession>(`/sessions/${encodeURIComponent(sessionId)}/undo`, {
        method: 'POST',
      });
    } catch (error) {
      if (error instanceof ApiHttpError) {
        throw error;
      }
      const snapshot = popLocalSnapshot(sessionId);
      if (!snapshot) {
        throw new Error('Não há turno anterior disponível para desfazer.', { cause: error });
      }
      const sessions = readSessions();
      writeSessions(sessions.map((s) => (s.id === sessionId ? snapshot : s)));
      return snapshot;
    }
  },

  async resetSession(sessionId: string): Promise<IGameSession> {
    try {
      return await apiRequest<IGameSession>(`/sessions/${encodeURIComponent(sessionId)}/reset`, {
        method: 'POST',
      });
    } catch (error) {
      if (error instanceof ApiHttpError) {
        throw error;
      }

      const sessions = readSessions();
      const current = sessions.find((s) => s.id === sessionId);
      if (!current) {
        throw new Error('Sessão não encontrada.', { cause: error });
      }

      const story = await storyService.getStoryById(current.storyId);
      if (!story) {
        throw new Error('História original não encontrada.', { cause: error });
      }

      const fresh = await this.createSession(story, {
        name: current.protagonistName,
        role: current.protagonistRole,
        bio: current.protagonistBio,
      });
      writeSessions([fresh, ...sessions.filter((s) => s.id !== sessionId)]);
      return fresh;
    }
  },
};
