import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthProviderGlobal } from '@/providers/authProviderGlobal';
import { ThemeProviderGlobal } from '@/providers/themeProviderGlobal';
import { AppRoutes } from '@/routes';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProviderGlobal>
      <AuthProviderGlobal>
        <AppRoutes />
      </AuthProviderGlobal>
    </ThemeProviderGlobal>
  </StrictMode>,
);
