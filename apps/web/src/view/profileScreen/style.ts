import styled from 'styled-components';

export const TabBar = styled.div`
  display: inline-flex;
  gap: 4px;
  padding: 4px;
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background: ${({ theme }) => theme.colors.panel};
  margin-bottom: ${({ theme }) => theme.spacing.lg}px;
`;

export const TabButton = styled.button<{ $active: boolean }>`
  border: 0;
  border-radius: 6px;
  padding: 8px 14px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  background: ${({ $active, theme }) => ($active ? theme.colors.primary : 'transparent')};
  color: ${({ $active, theme }) =>
    $active ? theme.colors.primaryContrast : theme.colors.muted};
  transition: ${({ theme }) => theme.transitions.fast};
`;

export const ProfileGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: ${({ theme }) => theme.spacing.md}px;
  align-items: start;

  ${({ theme }) => theme.media.tablet} {
    grid-template-columns: 1fr;
  }
`;

export const Form = styled.form`
  display: grid;
  gap: ${({ theme }) => theme.spacing.md}px;
`;

export const Field = styled.div`
  display: grid;
  gap: 6px;
`;

export const Label = styled.label`
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  letter-spacing: 0.6px;
  color: ${({ theme }) => theme.colors.label};
  text-transform: uppercase;
`;

export const Input = styled.input`
  width: 100%;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background: ${({ theme }) => theme.colors.inputBg};
  color: ${({ theme }) => theme.colors.text};
  padding: 9px 12px;
  font-size: ${({ theme }) => theme.fontSizes.md}px;
  outline: none;

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

export const Textarea = styled.textarea`
  width: 100%;
  min-height: 88px;
  resize: vertical;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background: ${({ theme }) => theme.colors.inputBg};
  color: ${({ theme }) => theme.colors.text};
  padding: 9px 12px;
  font-size: ${({ theme }) => theme.fontSizes.md}px;
  outline: none;

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

export const Select = styled.select`
  width: 100%;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background: ${({ theme }) => theme.colors.inputBg};
  color: ${({ theme }) => theme.colors.text};
  padding: 9px 12px;
  font-size: ${({ theme }) => theme.fontSizes.md}px;
`;

export const CheckboxRow = styled.label`
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: ${({ theme }) => theme.fontSizes.md}px;
  color: ${({ theme }) => theme.colors.textSoft};
  cursor: pointer;
`;

export const SectionHeading = styled.h2`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: ${({ theme }) => theme.fontSizes.lg}px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ theme }) => theme.colors.primaryLight};
  margin: 0 0 ${({ theme }) => theme.spacing.md}px;
`;

export const CharacterList = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.sm}px;
`;

export const CharacterCard = styled.article<{ $active: boolean }>`
  border: 1px solid
    ${({ $active, theme }) => ($active ? theme.colors.primary : theme.colors.border)};
  border-radius: ${({ theme }) => theme.radii.md}px;
  background: ${({ theme }) => theme.colors.panel};
  padding: ${({ theme }) => theme.spacing.md}px;
  display: grid;
  gap: 8px;
`;

export const CharacterTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;

  strong {
    font-size: ${({ theme }) => theme.fontSizes.base + 1}px;
    font-family: ${({ theme }) => theme.fonts.heading};
  }
`;

export const CharacterMeta = styled.div`
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  color: ${({ theme }) => theme.colors.muted};
`;

export const CharacterBio = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  color: ${({ theme }) => theme.colors.textSoft};
  line-height: 1.6;
`;

export const CharacterActions = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;

export const SavedMsg = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.teal};
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
`;

export const ApiKeyBox = styled.div`
  display: grid;
  gap: 8px;
  padding: ${({ theme }) => theme.spacing.sm}px;
  border: 1px solid ${({ theme }) => theme.colors.line};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background: ${({ theme }) => theme.colors.panel};
`;

export const ApiKeyHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
`;

export const ApiKeyHint = styled.small`
  color: ${({ theme }) => theme.colors.muted};
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  line-height: 1.5;
`;

export const EmptyHint = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.muted};
  font-size: ${({ theme }) => theme.fontSizes.md}px;
  padding: ${({ theme }) => theme.spacing.lg}px;
  border: 1px dashed ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md}px;
  text-align: center;
`;
