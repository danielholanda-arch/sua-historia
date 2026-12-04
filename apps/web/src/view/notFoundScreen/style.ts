import styled from 'styled-components';
import { Link } from 'react-router-dom';

export const Container = styled.main`
  min-height: 100vh;
  display: grid;
  place-content: center;
  gap: ${({ theme }) => theme.spacing.sm}px;
  text-align: center;
  padding: ${({ theme }) => theme.spacing.md}px;
`;

export const Code = styled.span`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: ${({ theme }) => theme.fontSizes.xxl * 2}px;
  color: ${({ theme }) => theme.colors.primary};
  line-height: 1;
`;

export const Message = styled.p`
  color: ${({ theme }) => theme.colors.muted};
  margin: 0;
`;

export const BackLink = styled(Link)`
  font-weight: ${({ theme }) => theme.fontWeights.bold};
`;
