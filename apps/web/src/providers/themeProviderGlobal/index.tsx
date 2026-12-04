import { ThemeProvider } from 'styled-components';
import { theme } from '@/constants/theme';
import { GlobalStyle } from './style';
import type { IThemeProviderGlobalProps } from './types';

export function ThemeProviderGlobal({ children }: IThemeProviderGlobalProps) {
  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      {children}
    </ThemeProvider>
  );
}
