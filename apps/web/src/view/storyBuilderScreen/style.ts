import styled from 'styled-components';

export const StoriesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: ${({ theme }) => theme.spacing.md}px;

  ${({ theme }) => theme.media.mobile} {
    grid-template-columns: 1fr;
  }
`;

export const StudioStoryCard = styled.article`
  border: 1px solid ${({ theme }) => theme.colors.line};
  border-radius: ${({ theme }) => theme.radii.md}px;
  background: ${({ theme }) => theme.colors.panel2};
  padding: ${({ theme }) => theme.spacing.md}px;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.sm}px;

  h2 {
    margin: 0;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: ${({ theme }) => theme.fontSizes.lg}px;
    font-weight: ${({ theme }) => theme.fontWeights.bold};
    color: ${({ theme }) => theme.colors.primaryLight};
    line-height: 1.3;
  }

  p {
    margin: 0;
    color: ${({ theme }) => theme.colors.textSoft};
    font-size: ${({ theme }) => theme.fontSizes.sm}px;
    line-height: 1.55;
    flex: 1;
  }
`;

export const StudioCardCover = styled.img`
  width: 100%;
  height: 156px;
  object-fit: cover;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid ${({ theme }) => theme.colors.line};
  background: ${({ theme }) => theme.colors.background};
`;

export const StudioCardTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  flex-wrap: wrap;
`;

export const StudioCardActions = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  padding-top: ${({ theme }) => theme.spacing.xs}px;
  border-top: 1px solid ${({ theme }) => theme.colors.line};
`;

export const EmptyStudio = styled.div`
  color: ${({ theme }) => theme.colors.muted};
  font-size: ${({ theme }) => theme.fontSizes.md}px;
  padding: ${({ theme }) => theme.spacing.xl}px ${({ theme }) => theme.spacing.md}px;
  border: 1px dashed ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md}px;
  text-align: center;
  display: grid;
  gap: ${({ theme }) => theme.spacing.sm}px;
  justify-items: center;
`;

export const StepperNav = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  padding-bottom: ${({ theme }) => theme.spacing.md}px;
  margin-bottom: ${({ theme }) => theme.spacing.lg}px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.line};
  overflow-x: auto;
  scrollbar-width: thin;
`;

export const StepPill = styled.button<{ $active: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  padding: 6px 11px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ $active, theme }) =>
    $active ? theme.fontWeights.bold : theme.fontWeights.medium};
  background: ${({ $active, theme }) =>
    $active ? `${theme.colors.primary}22` : 'transparent'};
  color: ${({ $active, theme }) => ($active ? theme.colors.primaryLight : theme.colors.muted)};
  border: 1px solid
    ${({ $active, theme }) => ($active ? theme.colors.primary : 'transparent')};
  transition: ${({ theme }) => theme.transitions.fast};
  flex-shrink: 0;

  &:hover {
    color: ${({ theme }) => theme.colors.primaryLight};
    background: ${({ theme }) => theme.colors.keyBg};
  }
`;

export const StepChevron = styled.span`
  color: ${({ theme }) => theme.colors.subtle};
  font-size: ${({ theme }) => theme.fontSizes.md}px;
  flex-shrink: 0;
  user-select: none;
`;

export const RequiredMark = styled.span`
  color: ${({ theme }) => theme.colors.primary};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
`;

export const EditorCanvas = styled.div`
  width: 100%;
  max-width: 820px;
  margin: 0 auto;
  display: grid;
  gap: 24px;
`;

export const FieldBlock = styled.div`
  display: grid;
  gap: 8px;
`;

export const FieldTitle = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: ${({ theme }) => theme.fontSizes.md}px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ theme }) => theme.colors.label};
`;

export const FieldHeading = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: ${({ theme }) => theme.fontSizes.md}px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ theme }) => theme.colors.label};
`;

export const FieldHelp = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  color: ${({ theme }) => theme.colors.muted};
  line-height: 1.5;
`;

export const InputShell = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  padding: 0 14px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background: ${({ theme }) => theme.colors.inputBg};
  transition: ${({ theme }) => theme.transitions.fast};

  &:focus-within {
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

export const BigInput = styled.input`
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors.text};
  font-size: ${({ theme }) => theme.fontSizes.md}px;
  padding: 10px 0;
  outline: none;

  &::placeholder {
    color: ${({ theme }) => theme.colors.subtle};
  }
`;

export const StandaloneInput = styled.input`
  width: 100%;
  min-height: 40px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background: ${({ theme }) => theme.colors.inputBg};
  color: ${({ theme }) => theme.colors.text};
  padding: 8px 12px;
  font-size: ${({ theme }) => theme.fontSizes.md}px;
  outline: none;
  transition: ${({ theme }) => theme.transitions.fast};

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
  }

  &::placeholder {
    color: ${({ theme }) => theme.colors.subtle};
  }
`;

export const StandaloneSelect = styled.select`
  width: 100%;
  min-height: 40px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background: ${({ theme }) => theme.colors.inputBg};
  color: ${({ theme }) => theme.colors.text};
  padding: 8px 12px;
  font-size: ${({ theme }) => theme.fontSizes.md}px;
  outline: none;

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

export const TextareaShell = styled.div`
  display: grid;
  gap: 8px;
  padding: 12px 14px 8px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background: ${({ theme }) => theme.colors.inputBg};
  transition: ${({ theme }) => theme.transitions.fast};

  &:focus-within {
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

export const BigTextarea = styled.textarea<{ $minHeight?: number }>`
  width: 100%;
  min-height: ${({ $minHeight }) => $minHeight ?? 110}px;
  resize: vertical;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors.text};
  font-size: ${({ theme }) => theme.fontSizes.md}px;
  line-height: 1.6;
  outline: none;

  &::placeholder {
    color: ${({ theme }) => theme.colors.subtle};
  }
`;

export const CardTextarea = styled.textarea<{ $minHeight?: number }>`
  width: 100%;
  min-height: ${({ $minHeight }) => $minHeight ?? 96}px;
  resize: vertical;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background: ${({ theme }) => theme.colors.inputBg};
  color: ${({ theme }) => theme.colors.text};
  padding: 10px 12px;
  font-size: ${({ theme }) => theme.fontSizes.md}px;
  line-height: 1.6;
  outline: none;
  transition: ${({ theme }) => theme.transitions.fast};

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
  }

  &::placeholder {
    color: ${({ theme }) => theme.colors.subtle};
  }
`;

export const TextareaFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  color: ${({ theme }) => theme.colors.subtle};
`;

export const CharCounter = styled.span`
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  color: ${({ theme }) => theme.colors.subtle};
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
`;

export const CoverUploadRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.spacing.md}px;
  flex-wrap: wrap;
`;

export const CoverPreviewBox = styled.img`
  width: 112px;
  height: 148px;
  object-fit: cover;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  background: ${({ theme }) => theme.colors.background};
`;

export const CoverActions = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs}px;
  flex-wrap: wrap;
`;

export const HiddenFileInput = styled.input`
  display: none;
`;

export const QuickChipRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

export const QuickChip = styled.button<{ $active: boolean }>`
  border-radius: ${({ theme }) => theme.radii.pill}px;
  padding: 6px 12px;
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  border: 1px solid
    ${({ $active, theme }) => ($active ? theme.colors.primary : theme.colors.borderStrong)};
  background: ${({ $active, theme }) =>
    $active ? `${theme.colors.primary}20` : theme.colors.panel2};
  color: ${({ $active, theme }) => ($active ? theme.colors.primaryLight : theme.colors.textSoft)};
  transition: ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

export const SectionTopBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm}px;
  flex-wrap: wrap;
`;

export const ItemCard = styled.div`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md}px;
  background: ${({ theme }) => theme.colors.panel2};
  padding: 18px;
  display: grid;
  gap: 14px;
`;

export const ItemCardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm}px;
  flex-wrap: wrap;

  strong {
    font-size: ${({ theme }) => theme.fontSizes.md + 1}px;
    color: ${({ theme }) => theme.colors.primaryLight};
  }
`;

export const GridTwo = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.spacing.sm}px;

  ${({ theme }) => theme.media.mobile} {
    grid-template-columns: 1fr;
  }
`;

export const GridThree = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${({ theme }) => theme.spacing.sm}px;

  ${({ theme }) => theme.media.tablet} {
    grid-template-columns: 1fr;
  }
`;

export const StatsNumberGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${({ theme }) => theme.spacing.sm}px;

  ${({ theme }) => theme.media.mobile} {
    grid-template-columns: 1fr;
  }
`;

export const SmallLabel = styled.label`
  display: grid;
  gap: 6px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.textSoft};
`;

export const AddInlineRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1.4fr auto;
  gap: ${({ theme }) => theme.spacing.xs}px;
  align-items: center;

  ${({ theme }) => theme.media.tablet} {
    grid-template-columns: 1fr;
  }
`;

export const RuleList = styled.div`
  display: grid;
  gap: 10px;
`;

export const RuleRowCard = styled.div`
  display: grid;
  grid-template-columns: 1fr 1.5fr auto;
  gap: ${({ theme }) => theme.spacing.xs}px;
  align-items: center;
  padding: 10px 12px;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.panel2};

  ${({ theme }) => theme.media.tablet} {
    grid-template-columns: 1fr;
  }
`;

export const EmptySectionBox = styled.div`
  padding: 20px;
  border: 1px dashed ${({ theme }) => theme.colors.borderStrong};
  border-radius: ${({ theme }) => theme.radii.md}px;
  color: ${({ theme }) => theme.colors.muted};
  font-size: ${({ theme }) => theme.fontSizes.md}px;
  text-align: center;
`;

export const FooterStatus = styled.div`
  flex: 1;
  min-width: 180px;
`;

export const FooterNavButtons = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs}px;
  flex-wrap: wrap;

  ${({ theme }) => theme.media.mobile} {
    width: 100%;
    justify-content: space-between;
  }
`;

export const Feedback = styled.p<{ $error?: boolean }>`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.md}px;
  color: ${({ $error, theme }) => ($error ? theme.colors.red : theme.colors.teal)};
`;

export const LegalHint = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  color: ${({ theme }) => theme.colors.subtle};
`;
