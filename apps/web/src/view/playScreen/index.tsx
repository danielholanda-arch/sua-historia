import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { ResponseTokenTier } from '@storyforge/shared';
import { ButtonGlobal } from '@/components/buttonGlobal';
import { CardGlobal } from '@/components/cardGlobal';
import { ModalGlobal } from '@/components/modalGlobal';
import { TagGlobal } from '@/components/tagGlobal';
import { RESPONSE_TOKEN_OPTIONS } from '@/constants/responseTokens';
import { useGameSession } from '@/hooks/useGameSession';
import { useProfile } from '@/hooks/useProfile';
import { buildPath } from '@/utils/buildPath';
import { parseNarrativeText, type INarrativeSegment } from '@/utils/parseNarrativeText';
import { WorldDrawerPanel } from './WorldDrawerPanel';
import {
  ActionTextarea,
  BarInlineTools,
  ChatFeed,
  CircleToolBtn,
  CommandBar,
  CommandDrawer,
  CommandPill,
  ComposerWrap,
  DialogueLine,
  EndingBanner,
  ErrorBanner,
  EventTags,
  FooterKeyBtn,
  FooterShortcuts,
  HeaderActionBtn,
  HeaderBackBtn,
  HeaderCenter,
  HeaderClock,
  HeaderLeft,
  HeaderMetaSep,
  HeaderRight,
  HeaderStoryTitle,
  HeaderSubtitle,
  HelpBlock,
  NarrativeColumn,
  NarrativeInner,
  NarratorMessage,
  PhysicalAction,
  PlayerMessage,
  PlayerMessageBody,
  ResetConfirmText,
  ResetModalActions,
  SendSquareBtn,
  SpeakerName,
  SpokenQuote,
  StatusBarLine,
  StatusGlyph,
  StreamingPreview,
  StudioFooter,
  StudioHeader,
  StudioViewport,
  SuggestionBadge,
  SuggestionChip,
  SuggestionDrawer,
  SummaryCard,
  SummaryHeader,
  SummaryLabel,
  SummaryList,
  SummaryMeta,
  SummarySection,
  SummaryText,
  SummaryToggle,
  SystemNotice,
  ThinkingBanner,
  ThinkingDots,
  TokenSelect,
  TurnParagraph,
  WorkspaceBody,
} from './style';

const THINKING_STEPS = [
  'Analisando sua ação e consequências...',
  'Consultando personagens e memória do mundo...',
  'Gerando novos passos da narrativa...',
];

function formatClock(date: Date): string {
  return date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function renderSegments(segments: INarrativeSegment[], keyPrefix: string) {
  return segments.map((seg, sIdx) => {
    if (seg.type === 'action') {
      return <PhysicalAction key={`${keyPrefix}-${sIdx}`}>*{seg.value}*</PhysicalAction>;
    }
    if (seg.type === 'speech') {
      return <SpokenQuote key={`${keyPrefix}-${sIdx}`}>“{seg.value}”</SpokenQuote>;
    }
    return <span key={`${keyPrefix}-${sIdx}`}>{seg.value}</span>;
  });
}

export function PlayScreen() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const {
    session,
    loading,
    sending,
    undoing,
    resetting,
    error,
    clearError,
    pendingActionText,
    streamPhase,
    partialNarration,
    sendAction,
    undoLastTurn,
    resetSession,
  } = useGameSession(sessionId);
  const { profile, updateProfile } = useProfile();

  const [actionText, setActionText] = useState('');
  const [overrideTokens, setOverrideTokens] = useState<ResponseTokenTier | null>(null);
  const [worldOpen, setWorldOpen] = useState(
    () => (typeof window !== 'undefined' ? window.innerWidth > 1100 : true),
  );
  const [ideasOpen, setIdeasOpen] = useState(false);
  const [commandsOpen, setCommandsOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [summaryExpanded, setSummaryExpanded] = useState(false);
  const [thinkingStep, setThinkingStep] = useState(0);
  const [clockText, setClockText] = useState(() => formatClock(new Date()));
  const feedEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const selectedTokens: ResponseTokenTier =
    overrideTokens ?? profile?.preferences.responseTokens ?? 800;
  const showSuggestions = profile?.preferences.showSuggestedActions ?? true;
  const showEngineEvents = profile?.preferences.showEngineEvents ?? false;
  const showNpcThoughts = Boolean(profile?.preferences.showNpcThoughts);
  const storyCommands = session?.commands ?? [];
  const showCommandsDrawer =
    storyCommands.length > 0 && (commandsOpen || actionText.trimStart().startsWith('/'));

  const knownSpeakers = useMemo(
    () => (session?.characters ?? []).map((c) => c.name),
    [session?.characters],
  );

  // Relógio ao vivo no cabeçalho (igual OOC-Studio LNX)
  useEffect(() => {
    const id = window.setInterval(() => setClockText(formatClock(new Date())), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Atalhos globais estilo OOC-Studio LNX (F2 painel, F1 ajuda)
  useEffect(() => {
    const handleGlobalKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'F2') {
        event.preventDefault();
        setWorldOpen((prev) => !prev);
      } else if (event.key === 'F1') {
        event.preventDefault();
        setHelpOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      feedEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    });
    return () => window.cancelAnimationFrame(id);
  }, [
    session?.turns.length,
    sending,
    pendingActionText,
    partialNarration,
    ideasOpen,
    showCommandsDrawer,
  ]);

  useEffect(() => {
    if (!sending) return undefined;
    const timer = window.setInterval(() => {
      setThinkingStep((prev) => (prev + 1) % THINKING_STEPS.length);
    }, 1800);
    return () => window.clearInterval(timer);
  }, [sending]);

  const insertWrappedToken = (wrapper: '*' | "'") => {
    const el = inputRef.current;
    if (!el) {
      setActionText((prev) => `${prev}${wrapper}${wrapper}`);
      return;
    }

    const start = el.selectionStart ?? actionText.length;
    const end = el.selectionEnd ?? actionText.length;
    const selected = actionText.slice(start, end);
    const prefix = start > 0 && actionText[start - 1] !== ' ' ? ' ' : '';
    const inserted = `${prefix}${wrapper}${selected}${wrapper}`;
    const next = actionText.slice(0, start) + inserted + actionText.slice(end);
    setActionText(next);

    const cursorPos = selected ? start + inserted.length : start + prefix.length + 1;
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(cursorPos, cursorPos);
    });
  };

  const submitAction = async () => {
    if (!actionText.trim() || sending) return;
    const text = actionText;
    setActionText('');
    setIdeasOpen(false);
    setCommandsOpen(false);
    setThinkingStep(0);
    const result = await sendAction(text, selectedTokens);
    if (!result) {
      setActionText(text);
    }
  };

  const handleChangeResponseTokens = (nextTokens: ResponseTokenTier) => {
    setOverrideTokens(nextTokens);
    if (profile) {
      void updateProfile({
        ...profile,
        preferences: {
          ...profile.preferences,
          responseTokens: nextTokens,
          narrativeDensity: nextTokens >= 1200 ? 'detailed' : 'balanced',
        },
      });
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submitAction();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      void submitAction();
      return;
    }
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void submitAction();
    }
  };

  if (loading) {
    return (
      <StudioViewport>
        <StudioHeader>
          <HeaderLeft>
            <StatusGlyph aria-hidden="true">○</StatusGlyph>
            <HeaderBackBtn type="button" onClick={() => navigate(buildPath('home'))}>
              ← Voltar
            </HeaderBackBtn>
          </HeaderLeft>
          <HeaderCenter>
            <HeaderStoryTitle>Carregando...</HeaderStoryTitle>
          </HeaderCenter>
          <HeaderRight>
            <HeaderClock>{clockText}</HeaderClock>
          </HeaderRight>
        </StudioHeader>
        <ChatFeed>
          <CardGlobal>
            <p>Preparando cena...</p>
          </CardGlobal>
        </ChatFeed>
      </StudioViewport>
    );
  }

  if (!session) {
    return (
      <StudioViewport>
        <StudioHeader>
          <HeaderLeft>
            <StatusGlyph aria-hidden="true">○</StatusGlyph>
            <HeaderBackBtn type="button" onClick={() => navigate(buildPath('home'))}>
              ← Voltar
            </HeaderBackBtn>
          </HeaderLeft>
          <HeaderCenter>
            <HeaderStoryTitle>Sessão não encontrada</HeaderStoryTitle>
          </HeaderCenter>
          <HeaderRight>
            <HeaderClock>{clockText}</HeaderClock>
          </HeaderRight>
        </StudioHeader>
        <ChatFeed>
          <CardGlobal>
            <p>Essa partida ainda não existe ou foi limpa.</p>
            <ButtonGlobal
              label="Ir para Histórias"
              variant="primary"
              onClick={() => navigate(buildPath('home'))}
            />
          </CardGlobal>
        </ChatFeed>
      </StudioViewport>
    );
  }

  const handleReset = async () => {
    if (resetting || sending) return;
    const fresh = await resetSession();
    setConfirmReset(false);
    if (fresh) {
      setActionText('');
      setIdeasOpen(false);
      setCommandsOpen(false);
      setSummaryExpanded(false);
      navigate(buildPath('play', { sessionId: fresh.id }), { replace: true });
    }
  };

  const personaLabel = session.protagonistName || session.protagonistRole;
  const sessionSubtitle = `${personaLabel} · ${session.worldState.currentLocation} (${session.worldState.region}) · Dia ${session.worldState.worldDay} · Turno ${session.turnCount}`;
  const activeRipplesCount = (session.worldState.worldRipples ?? []).length;

  return (
    <StudioViewport>
      <StudioHeader>
        <HeaderLeft>
          <StatusGlyph aria-hidden="true">○</StatusGlyph>
          <HeaderBackBtn type="button" onClick={() => navigate(buildPath('home'))}>
            ← Voltar
          </HeaderBackBtn>
        </HeaderLeft>

        <HeaderCenter>
          <HeaderStoryTitle>{session.storyTitle}</HeaderStoryTitle>
          <HeaderMetaSep aria-hidden="true">—</HeaderMetaSep>
          <HeaderSubtitle>{sessionSubtitle}</HeaderSubtitle>
        </HeaderCenter>

        <HeaderRight>
          <HeaderActionBtn
            type="button"
            disabled={sending || resetting || undoing || session.turnCount <= 1}
            onClick={() => void undoLastTurn()}
          >
            {undoing ? 'Desfazendo...' : 'Desfazer'}
          </HeaderActionBtn>
          <HeaderActionBtn
            type="button"
            disabled={sending || resetting || undoing}
            onClick={() => setConfirmReset(true)}
          >
            Resetar
          </HeaderActionBtn>
          <HeaderActionBtn type="button" onClick={() => setWorldOpen(true)}>
            {activeRipplesCount > 0 ? `Mundo vivo (${activeRipplesCount})` : 'Mundo vivo'}
          </HeaderActionBtn>
          <HeaderClock>{clockText}</HeaderClock>
        </HeaderRight>
      </StudioHeader>

      <WorkspaceBody>
        <NarrativeColumn>
          <ChatFeed aria-live="polite">
            <NarrativeInner>
              {session.storySummary ? (
                <SummaryCard aria-label="Sumário da história">
                  <SummaryHeader>
                    <SummaryLabel>
                      Sumário ·{' '}
                      {[session.storySummary.genre, session.storySummary.tone]
                        .filter(Boolean)
                        .join(' · ')}
                    </SummaryLabel>
                    <SummaryToggle
                      type="button"
                      onClick={() => setSummaryExpanded((prev) => !prev)}
                    >
                      {summaryExpanded ? 'Recolher' : 'Expandir tudo'}
                    </SummaryToggle>
                  </SummaryHeader>

                  {session.storySummary.subtitle ? (
                    <SummaryText>
                      <strong>{session.storySummary.subtitle}</strong>
                    </SummaryText>
                  ) : null}

                  {summaryExpanded ? (
                    <>
                      <SummaryText>{session.storySummary.premisePrompt}</SummaryText>

                      {session.storySummary.openingHook ||
                      session.storySummary.globalCrisis ||
                      session.storySummary.politicalPlot ? (
                        <SummarySection>
                          {session.storySummary.openingHook ? (
                            <SummaryMeta>
                              <strong>Gatilho inicial:</strong> {session.storySummary.openingHook}
                            </SummaryMeta>
                          ) : null}
                          {session.storySummary.globalCrisis ? (
                            <SummaryMeta>
                              <strong>Crise no mundo:</strong> {session.storySummary.globalCrisis}
                            </SummaryMeta>
                          ) : null}
                          {session.storySummary.politicalPlot ? (
                            <SummaryMeta>
                              <strong>Trama central:</strong> {session.storySummary.politicalPlot}
                            </SummaryMeta>
                          ) : null}
                        </SummarySection>
                      ) : null}

                      {session.storySummary.acts.length > 0 ? (
                        <SummarySection>
                          <SummaryMeta>
                            <strong>Etapas da história:</strong>
                          </SummaryMeta>
                          {session.storySummary.acts.map((a) => (
                            <SummaryMeta key={a.roman}>
                              • <strong>Ato {a.roman} — {a.title}:</strong> {a.summary}
                            </SummaryMeta>
                          ))}
                        </SummarySection>
                      ) : null}

                      {session.storySummary.rules.length > 0 ? (
                        <SummaryList>
                          {session.storySummary.rules.map((rule) => {
                            const label = typeof rule === 'string' ? rule : rule.label;
                            const desc = typeof rule === 'string' ? undefined : rule.description;
                            return (
                              <TagGlobal key={label}>
                                {desc ? `${label}: ${desc}` : label}
                              </TagGlobal>
                            );
                          })}
                        </SummaryList>
                      ) : null}
                    </>
                  ) : null}
                </SummaryCard>
              ) : null}

              {session.turns.map((turn) => {
                if (turn.speaker === 'system') {
                  return <SystemNotice key={turn.id}>{turn.text}</SystemNotice>;
                }

                if (turn.speaker === 'player') {
                  return (
                    <PlayerMessage key={turn.id}>
                      <PlayerMessageBody>
                        {parseNarrativeText(turn.text, knownSpeakers).map((p, pIdx) => (
                          <TurnParagraph key={`${turn.id}-p-${pIdx}`}>
                            {renderSegments(p.segments, `${turn.id}-${pIdx}`)}
                          </TurnParagraph>
                        ))}
                      </PlayerMessageBody>
                    </PlayerMessage>
                  );
                }

                return (
                  <NarratorMessage key={turn.id}>
                    {parseNarrativeText(turn.text, knownSpeakers).map((paragraph, pIdx) =>
                      paragraph.speaker ? (
                        <DialogueLine key={`${turn.id}-p-${pIdx}`}>
                          <SpeakerName>{paragraph.speaker}</SpeakerName>
                          {renderSegments(paragraph.segments, `${turn.id}-${pIdx}`)}
                        </DialogueLine>
                      ) : (
                        <TurnParagraph key={`${turn.id}-p-${pIdx}`}>
                          {renderSegments(paragraph.segments, `${turn.id}-${pIdx}`)}
                        </TurnParagraph>
                      ),
                    )}

                    {showEngineEvents && turn.emittedEvents && turn.emittedEvents.length > 0 ? (
                      <EventTags>
                        {turn.intent ? <TagGlobal tone="purple">{turn.intent}</TagGlobal> : null}
                        {turn.emittedEvents.map((evt) => (
                          <TagGlobal key={evt}>{evt}</TagGlobal>
                        ))}
                      </EventTags>
                    ) : null}
                  </NarratorMessage>
                );
              })}

              {pendingActionText ? (
                <PlayerMessage>
                  <PlayerMessageBody>
                    {parseNarrativeText(pendingActionText, knownSpeakers).map((p, pIdx) => (
                      <TurnParagraph key={`pending-${pIdx}`}>
                        {renderSegments(p.segments, `pending-${pIdx}`)}
                      </TurnParagraph>
                    ))}
                  </PlayerMessageBody>
                </PlayerMessage>
              ) : null}

              {partialNarration ? (
                <StreamingPreview>
                  {parseNarrativeText(partialNarration, knownSpeakers).map((paragraph, pIdx) =>
                    paragraph.speaker ? (
                      <DialogueLine key={`stream-p-${pIdx}`}>
                        <SpeakerName>{paragraph.speaker}</SpeakerName>
                        {renderSegments(paragraph.segments, `stream-${pIdx}`)}
                      </DialogueLine>
                    ) : (
                      <TurnParagraph key={`stream-p-${pIdx}`}>
                        {renderSegments(paragraph.segments, `stream-${pIdx}`)}
                      </TurnParagraph>
                    ),
                  )}
                </StreamingPreview>
              ) : null}

              {session.status === 'completed' ? (
                <EndingBanner>✦ FIM — História concluída com base nas suas escolhas.</EndingBanner>
              ) : null}

              <div ref={feedEndRef} />
            </NarrativeInner>
          </ChatFeed>

          {error ? (
            <ErrorBanner role="alert">
              <span>{error}</span>
              <ButtonGlobal label="Fechar" onClick={clearError} />
            </ErrorBanner>
          ) : null}

          <StatusBarLine>
            {sending ? (
              <ThinkingBanner role="status" aria-live="polite">
                <ThinkingDots aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </ThinkingDots>
                <span>{streamPhase ?? THINKING_STEPS[thinkingStep]}</span>
              </ThinkingBanner>
            ) : (
              <span>
                {session.worldState.currentLocation} ({session.worldState.region}) · Dia{' '}
                {session.worldState.worldDay} · Turno {session.turnCount}
              </span>
            )}
          </StatusBarLine>

          <ComposerWrap onSubmit={handleSubmit}>
            {showCommandsDrawer ? (
              <CommandDrawer aria-label="Comandos da história">
                {storyCommands.map((cmd) => (
                  <CommandPill
                    key={cmd.command}
                    type="button"
                    onClick={() => {
                      setActionText(cmd.command);
                      setCommandsOpen(false);
                      inputRef.current?.focus();
                    }}
                  >
                    <strong>{cmd.command}</strong>
                    {cmd.description ? <span>{cmd.description}</span> : null}
                  </CommandPill>
                ))}
              </CommandDrawer>
            ) : null}

            {showSuggestions && ideasOpen && session.suggestedActions.length > 0 ? (
              <SuggestionDrawer>
                {session.suggestedActions.map((suggestion, idx) => (
                  <SuggestionChip
                    key={suggestion}
                    type="button"
                    onClick={() => {
                      setActionText(suggestion);
                      setIdeasOpen(false);
                      inputRef.current?.focus();
                    }}
                  >
                    <SuggestionBadge>Ideia {String.fromCharCode(65 + idx)}</SuggestionBadge>
                    <span>
                      {renderSegments(
                        parseNarrativeText(suggestion, knownSpeakers)[0]?.segments ?? [
                          { type: 'text', value: suggestion },
                        ],
                        `idea-${idx}`,
                      )}
                    </span>
                  </SuggestionChip>
                ))}
              </SuggestionDrawer>
            ) : null}

            <CommandBar>
              <ActionTextarea
                ref={inputRef}
                id="freeActionInput"
                aria-label="O que você faz?"
                rows={1}
                value={actionText}
                onChange={(e) => setActionText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder='O que você faz?  ("fala" · *ação/intenção* · /ajuda)'
              />

              <BarInlineTools>
                <CircleToolBtn
                  type="button"
                  aria-label="Inserir ação física"
                  title="Inserir *ação física*"
                  onClick={() => insertWrappedToken('*')}
                >
                  *
                </CircleToolBtn>

                <CircleToolBtn
                  type="button"
                  aria-label="Inserir fala"
                  title="Inserir 'fala do personagem'"
                  onClick={() => insertWrappedToken("'")}
                >
                  “”
                </CircleToolBtn>

                {storyCommands.length > 0 ? (
                  <CircleToolBtn
                    type="button"
                    $active={showCommandsDrawer}
                    aria-label="Mostrar comandos da história"
                    title="Comandos rápidos (/)"
                    onClick={() => {
                      setCommandsOpen((prev) => !prev);
                      setIdeasOpen(false);
                    }}
                  >
                    /
                  </CircleToolBtn>
                ) : null}

                {showSuggestions && session.suggestedActions.length > 0 ? (
                  <CircleToolBtn
                    type="button"
                    $active={ideasOpen}
                    aria-label="Mostrar ideias de ação"
                    title="Sugestões de ação"
                    onClick={() => {
                      setIdeasOpen((prev) => !prev);
                      setCommandsOpen(false);
                    }}
                  >
                    ✦
                  </CircleToolBtn>
                ) : null}

                <TokenSelect
                  aria-label="Tamanho da resposta"
                  title="Orçamento de tokens e média de caracteres por resposta"
                  value={selectedTokens}
                  onChange={(e) =>
                    handleChangeResponseTokens(Number(e.target.value) as ResponseTokenTier)
                  }
                >
                  {RESPONSE_TOKEN_OPTIONS.map((opt) => (
                    <option key={opt.tokens} value={opt.tokens}>
                      {opt.compactLabel}
                    </option>
                  ))}
                </TokenSelect>

                <SendSquareBtn
                  type="submit"
                  aria-label="Enviar ação"
                  disabled={sending || !actionText.trim()}
                >
                  →
                </SendSquareBtn>
              </BarInlineTools>
            </CommandBar>
          </ComposerWrap>
        </NarrativeColumn>

        <WorldDrawerPanel
          open={worldOpen}
          session={session}
          showNpcThoughts={showNpcThoughts}
          onClose={() => setWorldOpen(false)}
        />
      </WorkspaceBody>

      <StudioFooter aria-label="Barra de atalhos">
        <FooterShortcuts>
          <FooterKeyBtn type="button" onClick={() => navigate(buildPath('home'))}>
            <kbd>^q</kbd> Histórias
          </FooterKeyBtn>
          <FooterKeyBtn type="button" onClick={() => navigate(buildPath('studio'))}>
            <kbd>^n</kbd> Estúdio
          </FooterKeyBtn>
          <FooterKeyBtn type="button" onClick={() => setWorldOpen((prev) => !prev)}>
            <kbd>f2</kbd> Painel
          </FooterKeyBtn>
          <FooterKeyBtn
            type="button"
            disabled={sending || resetting || undoing || session.turnCount <= 1}
            onClick={() => void undoLastTurn()}
          >
            <kbd>^z</kbd> Desfazer
          </FooterKeyBtn>
          <FooterKeyBtn type="button" onClick={() => setHelpOpen(true)}>
            <kbd>f1</kbd> Ajuda
          </FooterKeyBtn>
        </FooterShortcuts>

        <FooterShortcuts>
          <FooterKeyBtn type="button" onClick={() => setIdeasOpen((prev) => !prev)}>
            <kbd>↵</kbd> Enviar · <kbd>⇧↵</kbd> Quebra
          </FooterKeyBtn>
        </FooterShortcuts>
      </StudioFooter>

      <ModalGlobal
        open={confirmReset}
        size="compact"
        title="Resetar história?"
        subtitle={`Reiniciar "${session.storyTitle}" do início`}
        onClose={() => {
          if (!resetting) setConfirmReset(false);
        }}
        footer={
          <ResetModalActions>
            <ButtonGlobal
              label="Cancelar"
              disabled={resetting}
              onClick={() => setConfirmReset(false)}
            />
            <ButtonGlobal
              label={resetting ? 'Resetando...' : 'Confirmar reset'}
              variant="primary"
              disabled={resetting}
              onClick={() => void handleReset()}
            />
          </ResetModalActions>
        }
      >
        <ResetConfirmText>
          Tem certeza que deseja resetar esta história? Todas as mensagens, avanços de dias e
          mudanças nas relações desta partida serão reiniciados para o Turno 1.
        </ResetConfirmText>
      </ModalGlobal>

      <ModalGlobal
        open={helpOpen}
        size="compact"
        title="Ajuda · Atalhos & Escrita"
        subtitle="Comandos e convenções do modo OOC-Studio"
        onClose={() => setHelpOpen(false)}
      >
        <HelpBlock>
          <div>
            <strong>Como escrever sua ação:</strong>
            <br />
            <code>&quot;fala&quot;</code> ou <code>&apos;fala&apos;</code> = diálogo dito em voz
            alta pelo protagonista.
            <br />
            <code>*ação*</code> = gesto físico, movimento ou intenção observável.
          </div>
          <div>
            <strong>Atalhos:</strong>
            <br />
            <code>F2</code> alterna o painel lateral · <code>F1</code> abre esta ajuda ·{' '}
            <code>Enter</code> envia · <code>Shift+Enter</code> quebra linha.
          </div>
          <div>
            <strong>Mundo vivo:</strong>
            <br />
            Ações políticas (como a queda de um governante em outro estado) propagam notícias com
            atraso realista e geram sucessão de poder visível no painel lateral.
          </div>
        </HelpBlock>
      </ModalGlobal>
    </StudioViewport>
  );
}
