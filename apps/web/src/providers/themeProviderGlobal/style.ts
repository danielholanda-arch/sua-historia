import { createGlobalStyle } from 'styled-components';

export const GlobalStyle = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }

  html {
    scroll-behavior: smooth;
    -webkit-text-size-adjust: 100%;
    color-scheme: dark;
  }

  body {
    margin: 0;
    min-height: 100vh;
    background: ${({ theme }) => theme.colors.background};
    color: ${({ theme }) => theme.colors.text};
    font-family: ${({ theme }) => theme.fonts.body};
    font-size: ${({ theme }) => theme.fontSizes.base}px;
    line-height: 1.65;
    -webkit-font-smoothing: antialiased;

    ${({ theme }) => theme.media.mobile} {
      font-size: ${({ theme }) => theme.fontSizes.md}px;
    }
  }

  button, input, textarea, select { font: inherit; }
  button { cursor: pointer; }
  img, svg { display: block; max-width: 100%; }

  a {
    color: ${({ theme }) => theme.colors.primaryLight};
    text-decoration: none;
  }

  ::selection {
    background: ${({ theme }) => theme.colors.primary}66;
    color: ${({ theme }) => theme.colors.text};
  }

  * {
    scrollbar-width: thin;
    scrollbar-color: ${({ theme }) => `${theme.colors.borderStrong} ${theme.colors.background}`};
  }

  *::-webkit-scrollbar {
    width: 7px;
    height: 7px;
  }

  *::-webkit-scrollbar-track {
    background: ${({ theme }) => theme.colors.background};
  }

  *::-webkit-scrollbar-thumb {
    background: ${({ theme }) => theme.colors.line};
    border-radius: 2px;
  }

  *::-webkit-scrollbar-thumb:hover {
    background: ${({ theme }) => theme.colors.primary};
  }
`;
