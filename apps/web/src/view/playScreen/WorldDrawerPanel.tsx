import { useEffect } from 'react';
import type { IGameSession, RulerStatus } from '@storyforge/shared';
import { ButtonGlobal } from '@/components/buttonGlobal';
import { TagGlobal } from '@/components/tagGlobal';
import {
  CharacterRow,
  DrawerBackdrop,
  DrawerHeader,
  KeywordItem,
  PanelBulletList,
  PanelHeading,
  PanelMutedText,
  PanelSection,
  RegionRow,
  RegionTop,
  RippleRow,
  StatBarLine,
  StatDesc,
  StatName,
  StatRow,
  StatSeg,
  StatSegments,
  StatValueLabel,
  WorldDrawer,
} from './style';

export interface IWorldDrawerPanelProps {
  open: boolean;
  session: IGameSession;
  showNpcThoughts: boolean;
  onClose: () => void;
}

const RULER_STATUS_LABEL: Record<
  RulerStatus,
  { text: string; tone: 'teal' | 'gold' | 'red' | 'purple' }
> = {
  stable: { text: 'Estável', tone: 'teal' },
  contested: { text: 'Disputado', tone: 'gold' },
  vacant: { text: 'Trono vago', tone: 'red' },
  new_ruler: { text: 'Novo governante', tone: 'purple' },
};

const CHAR_STATUS_LABEL: Record<string, string> = {
  dead: 'Morto(a)',
  injured: 'Ferido(a)',
  missing: 'Desaparecido(a)',
};

const STAT_BLOCKS = 10;

export function WorldDrawerPanel({
  open,
  session,
  showNpcThoughts,
  onClose,
}: IWorldDrawerPanelProps) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const regions = session.worldState.regions ?? [];
  const ripples = session.worldState.worldRipples ?? [];
  const agenda = session.worldState.upcomingAgenda ?? [];
  const commands = session.commands ?? [];
  const activeThreads = session.plotThreads.filter((t) => t.visibility !== 'hidden');

  return (
    <>
      <DrawerBackdrop $open={open} onClick={onClose} />
      <WorldDrawer $open={open} aria-label="Estado do mundo vivo" aria-hidden={!open}>
        <DrawerHeader>
          <h2>Painel · F2</h2>
          <ButtonGlobal label="Fechar" onClick={onClose} />
        </DrawerHeader>

        <PanelSection>
          <PanelHeading>ESTADO DA CENA</PanelHeading>
          <PanelBulletList>
            <li>
              Local: {session.worldState.currentLocation} ({session.worldState.region})
            </li>
            <li>
              Momento: Dia {session.worldState.worldDay} · Ato {session.worldState.currentAct} ·
              Turno {session.turnCount}
            </li>
            <li>
              Protagonista: {session.protagonistName || session.protagonistRole}
              {session.protagonistName && session.protagonistRole
                ? ` (${session.protagonistRole})`
                : ''}
            </li>
            {agenda.length > 0 ? <li>Agenda: {agenda.join('; ')}</li> : null}
          </PanelBulletList>
        </PanelSection>

        <PanelSection>
          <PanelHeading>RELAÇÕES & ELENCO</PanelHeading>
          {session.characters.length === 0 ? (
            <PanelMutedText>—</PanelMutedText>
          ) : (
            session.characters.map((char) => (
              <CharacterRow key={char.characterId}>
                <strong>
                  {char.name}
                  {CHAR_STATUS_LABEL[char.status] ? ` · ${CHAR_STATUS_LABEL[char.status]}` : ''}
                  {char.mood && char.status !== 'dead' ? ` · ${char.mood}` : ''}
                </strong>
                <small>
                  {char.role} · {char.locationName}
                  {char.homeRegion ? ` (${char.homeRegion})` : ''} · Confiança: {char.trustLevel}
                </small>
                {showNpcThoughts && char.internalThought ? (
                  <small>💬 {char.internalThought}</small>
                ) : null}
              </CharacterRow>
            ))
          )}
        </PanelSection>

        {session.stats && session.stats.length > 0 ? (
          <PanelSection>
            <PanelHeading>STATS</PanelHeading>
            {session.stats.map((stat) => {
              const span = Math.max(1, stat.maxValue - stat.minValue);
              const ratio = Math.max(0, Math.min(1, (stat.value - stat.minValue) / span));
              const filledCount = Math.round(ratio * STAT_BLOCKS);

              return (
                <StatRow key={stat.id}>
                  <StatName>{stat.name}</StatName>
                  <StatBarLine>
                    <StatSegments aria-hidden="true">
                      {Array.from({ length: STAT_BLOCKS }, (_, idx) => (
                        <StatSeg key={idx} $filled={idx < filledCount} />
                      ))}
                    </StatSegments>
                    <StatValueLabel>
                      {stat.value} / {stat.maxValue}
                    </StatValueLabel>
                  </StatBarLine>
                  {stat.description ? <StatDesc>{stat.description}</StatDesc> : null}
                </StatRow>
              );
            })}
          </PanelSection>
        ) : null}

        {regions.length > 0 ? (
          <PanelSection>
            <PanelHeading>ESTADOS & REGIÕES</PanelHeading>
            {regions.map((region) => {
              const badge = RULER_STATUS_LABEL[region.rulerStatus];
              return (
                <RegionRow key={region.name}>
                  <RegionTop>
                    <strong>{region.name}</strong>
                    <TagGlobal tone={badge.tone}>{badge.text}</TagGlobal>
                  </RegionTop>
                  <small>
                    {region.rulerName
                      ? `Governante: ${region.rulerName}${region.rulerRole ? ` (${region.rulerRole})` : ''}`
                      : 'Sem governante definido'}{' '}
                    · Estabilidade: {region.stability}%
                  </small>
                  {region.recentNews.length > 0 ? (
                    <small>{region.recentNews[region.recentNews.length - 1]}</small>
                  ) : null}
                </RegionRow>
              );
            })}
          </PanelSection>
        ) : null}

        {ripples.length > 0 ? (
          <PanelSection>
            <PanelHeading>REPERCUSSÕES NO MUNDO</PanelHeading>
            {ripples.slice(-5).map((ripple) => (
              <RippleRow key={ripple.id}>
                <RegionTop>
                  <strong>{ripple.title}</strong>
                  <TagGlobal tone={ripple.status === 'in_transit' ? 'gold' : 'purple'}>
                    {ripple.status === 'in_transit'
                      ? `Dia ${ripple.arrivalDay}`
                      : 'Confirmada'}
                  </TagGlobal>
                </RegionTop>
                <small>{ripple.consequenceSummary ?? ripple.description}</small>
                <small>
                  {ripple.originRegion} → {ripple.targetRegions.join(', ')}
                </small>
              </RippleRow>
            ))}
          </PanelSection>
        ) : null}

        <PanelSection>
          <PanelHeading>MEMÓRIA LONGA</PanelHeading>
          {session.worldState.playerKnownFacts.length > 0 ? (
            <PanelBulletList>
              {session.worldState.playerKnownFacts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </PanelBulletList>
          ) : (
            <PanelMutedText>—</PanelMutedText>
          )}
        </PanelSection>

        <PanelSection>
          <PanelHeading>FINAL</PanelHeading>
          <PanelMutedText>
            {session.status === 'completed'
              ? '✦ Campanha encerrada'
              : activeThreads.length > 0
                ? `${activeThreads.length} trama(s) ativa(s) · Ato ${session.worldState.currentAct}`
                : `Ato ${session.worldState.currentAct} em andamento`}
          </PanelMutedText>
        </PanelSection>

        {commands.length > 0 ? (
          <PanelSection>
            <PanelHeading>COMANDOS</PanelHeading>
            {commands.map((cmd, idx) => (
              <KeywordItem key={cmd.command}>
                #{idx + 1} <span>●</span> {cmd.command}
                {cmd.description ? ` · ${cmd.description}` : ''}
              </KeywordItem>
            ))}
          </PanelSection>
        ) : null}
      </WorldDrawer>
    </>
  );
}
