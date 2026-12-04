import styled from 'styled-components';

export const LoginViewport = styled.main`
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: ${({ theme }) => theme.spacing.md}px;
  background: ${({ theme }) => theme.colors.background};
`;

export const LoginCard = styled.section`
  width: 100%;
  max-width: 420px;
  background: ${({ theme }) => theme.colors.panel2};
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  border-radius: ${({ theme }) => theme.radii.lg}px;
  box-shadow: ${({ theme }) => theme.shadows.card};
  overflow: hidden;
`;

export const LoginHeader = styled.header`
  padding: ${({ theme }) => theme.spacing.md}px ${({ theme }) => theme.spacing.lg}px;
  background: ${({ theme }) => theme.colors.panel3};
  border-bottom: 1px solid ${({ theme }) => theme.colors.line};
  display: grid;
  gap: 4px;

  h1 {
    margin: 0;
    font-size: ${({ theme }) => theme.fontSizes.lg}px;
    color: ${({ theme }) => theme.colors.primaryLight};
    font-weight: ${({ theme }) => theme.fontWeights.bold};
  }

  p {
    margin: 0;
    font-size: ${({ theme }) => theme.fontSizes.xs}px;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

export const LoginForm = styled.form`
  padding: ${({ theme }) => theme.spacing.lg}px;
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
  color: ${({ theme }) => theme.colors.label};
  text-transform: uppercase;
  letter-spacing: 0.6px;
`;

export const Input = styled.input`
  width: 100%;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background: ${({ theme }) => theme.colors.inputBg};
  color: ${({ theme }) => theme.colors.text};
  padding: 10px 12px;
  font-size: ${({ theme }) => theme.fontSizes.md}px;
  outline: none;

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

export const ErrorText = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  color: ${({ theme }) => theme.colors.red};
  padding: 8px 10px;
  border: 1px solid ${({ theme }) => theme.colors.red};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background: ${({ theme }) => `${theme.colors.red}18`};
`;

export const HintText = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  color: ${({ theme }) => theme.colors.subtle};
  line-height: 1.5;
`;
