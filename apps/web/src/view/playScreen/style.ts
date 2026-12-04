import styled, { keyframes } from 'styled-components';

/* ── OOC-Studio LNX Full-Viewport Split Workspace ── */

export const StudioViewport = styled.div`
  display: flex;
  flex-direction: column;
  height: 100dvh;
  width: 100%;
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text};
  overflow: hidden;
`;

export const StudioHeader = styled.header`
  flex-shrink: 0;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm}px;
  min-height: 38px;
  padding: 4px ${({ theme }) => theme.spacing.md}px;
  background: ${({ theme }) => theme.colors.panel3};
  border-bottom: 1px solid ${({ theme }) => theme.colors.line};

  ${({ theme }) => theme.media.mobile} {
    grid-template-columns: auto minmax(0, 1fr);
    padding: 6px ${({ theme }) => theme.spacing.sm}px;
    gap: 6px;
  }
`;

export const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
`;

export const StatusGlyph = styled.span`
  color: ${({ theme }) => theme.colors.primaryLight};
  font-size: 12px;
  line-height: 1;
  user-select: none;

  ${({ theme }) => theme.media.mobile} {
    display: none;
  }
`;

export const HeaderBackBtn = styled.button`
  appearance: none;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.keyBg};
  color: ${({ theme }) => theme.colors.primaryLight};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  padding: 3px 9px;
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  white-space: nowrap;
  transition: ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.text};
  }
`;

export const HeaderCenter = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 8px;
  min-width: 0;
  overflow: hidden;
  text-align: center;

  ${({ theme }) => theme.media.mobile} {
    justify-content: flex-start;
    text-align: left;
  }
`;

export const HeaderStoryTitle = styled.h1`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.md}px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ theme }) => theme.colors.primaryLight};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const HeaderMetaSep = styled.span`
  color: ${({ theme }) => theme.colors.subtle};
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  flex-shrink: 0;

  ${({ theme }) => theme.media.tablet} {
    display: none;
  }
`;

export const HeaderSubtitle = styled.span`
  color: ${({ theme }) => theme.colors.primary};
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  ${({ theme }) => theme.media.tablet} {
    display: none;
  }
`;

export const HeaderRight = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;

  ${({ theme }) => theme.media.mobile} {
    grid-column: 1 / -1;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 6px;
  }
`;

export const HeaderActionBtn = styled.button`
  appearance: none;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: transparent;
  color: ${({ theme }) => theme.colors.textSoft};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  padding: 2px 8px;
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  transition: ${({ theme }) => theme.transitions.fast};

  &:hover:not(:disabled) {
    border-color: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.primaryLight};
    background: ${({ theme }) => theme.colors.keyBg};
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

export const HeaderClock = styled.span`
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  color: ${({ theme }) => theme.colors.textSoft};
  font-variant-numeric: tabular-nums;
  padding-left: 6px;
  border-left: 1px solid ${({ theme }) => theme.colors.line};

  ${({ theme }) => theme.media.tablet} {
    display: none;
  }
`;

export const WorkspaceBody = styled.div`
  flex: 1;
  min-height: 0;
  display: flex;
  position: relative;
  overflow: hidden;
`;

export const NarrativeColumn = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

export const ChatFeed = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 18px 28px 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;

  ${({ theme }) => theme.media.tablet} {
    padding: 14px 18px 16px;
  }

  ${({ theme }) => theme.media.mobile} {
    padding: 12px 12px 14px;
    gap: 12px;
  }
`;

export const NarrativeInner = styled.div`
  width: 100%;
  max-width: 82ch;
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

export const SummaryCard = styled.section`
  width: 100%;
  min-width: 0;
  border: 1px solid ${({ theme }) => theme.colors.line};
  border-left: 2px solid ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background: ${({ theme }) => theme.colors.panel};
  padding: 10px 14px;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 6px;
`;

export const SummaryHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
`;

export const SummaryLabel = styled.div`
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  letter-spacing: 0.8px;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.primary};
`;

export const SummaryToggle = styled.button`
  border: 0;
  background: transparent;
  padding: 0;
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  color: ${({ theme }) => theme.colors.muted};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};

  &:hover {
    color: ${({ theme }) => theme.colors.primaryLight};
  }
`;

export const SummarySection = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 4px;
  padding-top: 6px;
  border-top: 1px solid ${({ theme }) => theme.colors.line};
`;

export const SummaryText = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.textSoft};
  overflow-wrap: anywhere;
`;

export const SummaryList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

export const SummaryMeta = styled.div`
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  color: ${({ theme }) => theme.colors.muted};
  line-height: 1.5;
  overflow-wrap: anywhere;
`;

export const SystemNotice = styled.div`
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  color: ${({ theme }) => theme.colors.subtle};
  padding: 2px 4px;
  line-height: 1.55;
`;

/* ── Player Action: Exact OOC-Studio LNX mint "❯ texto" line (no chat bubble) ── */
export const PlayerMessage = styled.article`
  color: ${({ theme }) => theme.colors.teal};
  font-size: ${({ theme }) => theme.fontSizes.base}px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  line-height: 1.6;
  padding: 4px 4px 0;
  display: flex;
  align-items: flex-start;
  gap: 8px;

  &::before {
    content: '❯';
    color: ${({ theme }) => theme.colors.teal};
    flex-shrink: 0;
  }
`;

export const PlayerMessageBody = styled.div`
  min-width: 0;
  flex: 1;
`;

/* ── Narrator Prose: Clean full-width monospace novel flow ── */
export const NarratorMessage = styled.article`
  width: 100%;
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: ${({ theme }) => theme.fontSizes.base}px;
  line-height: 1.72;
  color: ${({ theme }) => theme.colors.text};
  padding: 0 4px 6px;

  ${({ theme }) => theme.media.mobile} {
    font-size: ${({ theme }) => theme.fontSizes.md}px;
    line-height: 1.68;
  }
`;

export const TurnParagraph = styled.p`
  margin: 0 0 12px;
  white-space: pre-wrap;

  &:last-child {
    margin-bottom: 0;
  }
`;

export const DialogueLine = styled.div`
  margin: 10px 0;
  padding: 6px 12px;
  border-left: 2px solid ${({ theme }) => theme.colors.primary};
  background: ${({ theme }) => theme.colors.panel}88;
  border-radius: 0 ${({ theme }) => theme.radii.sm}px ${({ theme }) => theme.radii.sm}px 0;

  &:last-child {
    margin-bottom: 0;
  }
`;

export const SpeakerName = styled.span`
  display: block;
  color: ${({ theme }) => theme.colors.primaryLight};
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  letter-spacing: 0.4px;
  margin-bottom: 2px;
`;

export const PhysicalAction = styled.em`
  color: ${({ theme }) => theme.colors.textSoft};
  font-style: italic;
`;

export const SpokenQuote = styled.span`
  color: ${({ theme }) => theme.colors.text};
`;

export const EndingBanner = styled.div`
  color: ${({ theme }) => theme.colors.gold};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  padding: 10px 4px 0;
  margin-top: 8px;
  border-top: 1px solid ${({ theme }) => theme.colors.goldLine};
`;

export const EventTags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
`;

export const StreamingPreview = styled(NarratorMessage)`
  color: ${({ theme }) => theme.colors.textSoft};
  border-left: 2px dashed ${({ theme }) => theme.colors.primary};
  padding-left: 12px;
`;

/* ── Status Line (#status) ── */
const pulseDot = keyframes`
  0%, 80%, 100% {
    opacity: 0.25;
  }
  40% {
    opacity: 1;
  }
`;

export const StatusBarLine = styled.div`
  flex-shrink: 0;
  min-height: 24px;
  padding: 2px 16px;
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.subtle};
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

export const ThinkingBanner = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: ${({ theme }) => theme.colors.subtle};
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
`;

export const ThinkingDots = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 3px;

  i {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.primary};
    animation: ${pulseDot} 1.2s infinite ease-in-out;
  }

  i:nth-child(2) {
    animation-delay: 0.2s;
  }

  i:nth-child(3) {
    animation-delay: 0.4s;
  }
`;

export const ErrorBanner = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm}px;
  padding: 6px 12px;
  margin: 0 12px 6px;
  border: 1px solid ${({ theme }) => theme.colors.red};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background: ${({ theme }) => `${theme.colors.red}18`};
  color: ${({ theme }) => theme.colors.red};
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  flex-wrap: wrap;
`;

/* ── Docked Bottom Input (#entrada) ── */
export const ComposerWrap = styled.form`
  flex-shrink: 0;
  padding: 0 12px 8px;
  background: ${({ theme }) => theme.colors.background};
  display: grid;
  gap: 8px;

  ${({ theme }) => theme.media.mobile} {
    padding: 0 8px 6px;
    gap: 6px;
  }
`;

export const SuggestionDrawer = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;

  ${({ theme }) => theme.media.tablet} {
    grid-template-columns: 1fr;
  }
`;

export const SuggestionChip = styled.button`
  text-align: left;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background: ${({ theme }) => theme.colors.panel2};
  color: ${({ theme }) => theme.colors.textSoft};
  padding: 8px 11px;
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  line-height: 1.45;
  display: flex;
  flex-direction: column;
  gap: 4px;
  transition: ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.text};
  }
`;

export const SuggestionBadge = styled.span`
  font-size: 10px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  letter-spacing: 0.8px;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.primary};
`;

export const CommandDrawer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

export const CommandPill = styled.button`
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  background: ${({ theme }) => theme.colors.panel2};
  color: ${({ theme }) => theme.colors.textSoft};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  padding: 5px 10px;
  text-align: left;
  display: grid;
  gap: 2px;
  transition: ${({ theme }) => theme.transitions.fast};

  strong {
    font-size: ${({ theme }) => theme.fontSizes.xs}px;
    color: ${({ theme }) => theme.colors.teal};
  }

  span {
    font-size: 10px;
    color: ${({ theme }) => theme.colors.muted};
  }

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.text};
  }
`;

export const CommandBar = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 8px;
  border: 1px solid ${({ theme }) => theme.colors.inputBorder};
  border-top: 2px solid ${({ theme }) => theme.colors.inputBorder};
  border-radius: 3px;
  background: ${({ theme }) => theme.colors.panel};
  padding: 6px 10px;
  transition: border-color 0.15s ease;

  &:focus-within {
    border-color: ${({ theme }) => theme.colors.primary};
    border-top-color: ${({ theme }) => theme.colors.primary};
  }

  ${({ theme }) => theme.media.mobile} {
    flex-direction: column;
    align-items: stretch;
    gap: 6px;
  }
`;

export const ActionTextarea = styled.textarea`
  flex: 1;
  width: 100%;
  min-width: 0;
  min-height: 28px;
  max-height: 140px;
  resize: none;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors.text};
  font-size: ${({ theme }) => theme.fontSizes.md}px;
  line-height: 1.5;
  outline: none;
  padding: 2px 4px;

  &::placeholder {
    color: ${({ theme }) => theme.colors.subtle};
  }
`;

export const BarInlineTools = styled.div`
  display: flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;

  ${({ theme }) => theme.media.mobile} {
    justify-content: space-between;
    flex-wrap: wrap;
  }
`;

export const CircleToolBtn = styled.button<{ $active?: boolean }>`
  width: 28px;
  height: 28px;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  border: 1px solid
    ${({ $active, theme }) => ($active ? theme.colors.primary : theme.colors.border)};
  background: ${({ $active, theme }) =>
    $active ? `${theme.colors.primary}28` : theme.colors.keyBg};
  color: ${({ $active, theme }) => ($active ? theme.colors.primaryLight : theme.colors.textSoft)};
  display: grid;
  place-items: center;
  padding: 0;
  transition: ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.primaryLight};
  }
`;

export const TokenSelect = styled.select`
  height: 28px;
  max-width: 100%;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background: ${({ theme }) => theme.colors.keyBg};
  color: ${({ theme }) => theme.colors.textSoft};
  padding: 0 7px;
  font-size: 11px;
  outline: none;
  cursor: pointer;

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.primaryLight};
  }
`;

export const SendSquareBtn = styled.button`
  height: 28px;
  padding: 0 10px;
  border: 1px solid ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.primaryContrast};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  transition: ${({ theme }) => theme.transitions.fast};

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.primaryLight};
    border-color: ${({ theme }) => theme.colors.primaryLight};
  }

  &:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
`;

/* ── Bottom Keybinding Footer (exact OOC-Studio LNX Footer) ── */
export const StudioFooter = styled.footer`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 28px;
  padding: 3px 12px;
  background: ${({ theme }) => theme.colors.panel3};
  border-top: 1px solid ${({ theme }) => theme.colors.line};
  font-size: 11px;
  color: ${({ theme }) => theme.colors.muted};
  overflow-x: auto;
`;

export const FooterShortcuts = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  white-space: nowrap;
`;

export const FooterKeyBtn = styled.button`
  appearance: none;
  border: 0;
  background: transparent;
  padding: 0;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: ${({ theme }) => theme.colors.textSoft};
  font-size: 11px;
  transition: ${({ theme }) => theme.transitions.fast};

  kbd {
    font-family: ${({ theme }) => theme.fonts.mono};
    color: ${({ theme }) => theme.colors.gold};
    background: ${({ theme }) => theme.colors.keyBg};
    padding: 1px 4px;
    border-radius: 2px;
    font-weight: ${({ theme }) => theme.fontWeights.bold};
  }

  &:hover:not(:disabled) {
    color: ${({ theme }) => theme.colors.primaryLight};
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

/* ── Persistent Right Side Panel (#painel — exact OOC-Studio LNX) ── */
export const DrawerBackdrop = styled.div<{ $open: boolean }>`
  display: none;

  ${({ theme }) => theme.media.laptop} {
    display: ${({ $open }) => ($open ? 'block' : 'none')};
    position: fixed;
    inset: 0;
    background: ${({ theme }) => theme.colors.overlay};
    z-index: 40;
  }
`;

export const WorldDrawer = styled.aside<{ $open: boolean }>`
  width: ${({ $open }) => ($open ? '370px' : '0px')};
  flex-shrink: 0;
  background: ${({ theme }) => theme.colors.panel};
  border-left: ${({ $open, theme }) => ($open ? `1px solid ${theme.colors.line}` : '0')};
  padding: ${({ $open }) => ($open ? '16px 18px' : '0')};
  overflow-y: ${({ $open }) => ($open ? 'auto' : 'hidden')};
  overflow-x: hidden;
  display: flex;
  flex-direction: column;
  gap: 16px;
  transition: width 0.18s ease, padding 0.18s ease;

  ${({ theme }) => theme.media.laptop} {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    width: 360px;
    max-width: 90vw;
    padding: 16px 18px;
    border-left: 1px solid ${({ theme }) => theme.colors.line};
    z-index: 41;
    overflow-y: auto;
    transform: translateX(${({ $open }) => ($open ? '0' : '104%')});
    transition: transform 0.2s ease;
    box-shadow: ${({ theme }) => theme.shadows.drawer};
  }
`;

export const DrawerHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.line};

  h2 {
    margin: 0;
    font-size: ${({ theme }) => theme.fontSizes.xs}px;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: ${({ theme }) => theme.colors.primaryLight};
    font-weight: ${({ theme }) => theme.fontWeights.bold};
  }
`;

export const PanelSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

export const PanelHeading = styled.h3`
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  text-transform: uppercase;
  letter-spacing: 0.7px;
  color: ${({ theme }) => theme.colors.primary};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  margin: 0;
`;

export const PanelBulletList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 5px;

  li {
    font-size: ${({ theme }) => theme.fontSizes.sm}px;
    color: ${({ theme }) => theme.colors.textSoft};
    line-height: 1.48;
    padding-left: 12px;
    position: relative;

    &::before {
      content: '•';
      position: absolute;
      left: 0;
      color: ${({ theme }) => theme.colors.textSoft};
    }
  }
`;

export const PanelMutedText = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  color: ${({ theme }) => theme.colors.textSoft};
  line-height: 1.5;
`;

/* ── Segmented 10-Block Stat Bar (exact OOC-Studio LNX ▬▬▬▭▭▭▭▭▭▭) ── */
export const StatRow = styled.div`
  display: grid;
  gap: 3px;
  margin-bottom: 6px;

  &:last-child {
    margin-bottom: 0;
  }
`;

export const StatName = styled.div`
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  color: ${({ theme }) => theme.colors.textSoft};
`;

export const StatBarLine = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
`;

export const StatSegments = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 2px;
`;

export const StatSeg = styled.span<{ $filled: boolean }>`
  width: 12px;
  height: 6px;
  border-radius: 1px;
  background: ${({ $filled, theme }) => ($filled ? theme.colors.text : 'transparent')};
  border: 1px solid
    ${({ $filled, theme }) => ($filled ? theme.colors.text : theme.colors.borderStrong)};
`;

export const StatValueLabel = styled.span`
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  color: ${({ theme }) => theme.colors.textSoft};
  font-variant-numeric: tabular-nums;
`;

export const StatDesc = styled.small`
  color: ${({ theme }) => theme.colors.muted};
  font-size: 11px;
`;

export const RegionRow = styled.div`
  display: grid;
  gap: 3px;
  padding-top: 6px;
  border-top: 1px solid ${({ theme }) => theme.colors.line};

  &:first-of-type {
    border-top: 0;
    padding-top: 0;
  }

  small {
    color: ${({ theme }) => theme.colors.textSoft};
    font-size: 11px;
    line-height: 1.45;
  }
`;

export const RegionTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  flex-wrap: wrap;

  strong {
    font-size: ${({ theme }) => theme.fontSizes.sm}px;
    color: ${({ theme }) => theme.colors.text};
  }
`;

export const RippleRow = styled.div`
  display: grid;
  gap: 3px;
  padding-top: 6px;
  border-top: 1px solid ${({ theme }) => theme.colors.line};

  &:first-of-type {
    border-top: 0;
    padding-top: 0;
  }

  strong {
    font-size: ${({ theme }) => theme.fontSizes.xs}px;
    color: ${({ theme }) => theme.colors.text};
  }

  small {
    color: ${({ theme }) => theme.colors.textSoft};
    font-size: 11px;
    line-height: 1.45;
  }
`;

export const CharacterRow = styled.div`
  display: grid;
  gap: 2px;
  padding-top: 5px;
  border-top: 1px solid ${({ theme }) => theme.colors.line};

  &:first-of-type {
    border-top: 0;
    padding-top: 0;
  }

  strong {
    font-size: ${({ theme }) => theme.fontSizes.sm}px;
    color: ${({ theme }) => theme.colors.text};
  }

  small {
    color: ${({ theme }) => theme.colors.textSoft};
    font-size: 11px;
    line-height: 1.45;
  }
`;

export const KeywordItem = styled.div`
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  color: ${({ theme }) => theme.colors.textSoft};
  line-height: 1.5;

  span {
    color: ${({ theme }) => theme.colors.teal};
  }
`;

export const ResetConfirmText = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.md}px;
  line-height: 1.65;
  color: ${({ theme }) => theme.colors.textSoft};
`;

export const ResetModalActions = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.spacing.xs}px;
  width: 100%;
  flex-wrap: wrap;
`;

export const HelpBlock = styled.div`
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  color: ${({ theme }) => theme.colors.textSoft};
  line-height: 1.65;
  display: grid;
  gap: 10px;

  strong {
    color: ${({ theme }) => theme.colors.primaryLight};
  }

  code {
    color: ${({ theme }) => theme.colors.teal};
    background: ${({ theme }) => theme.colors.inputBg};
    padding: 1px 5px;
    border-radius: 3px;
  }
`;
