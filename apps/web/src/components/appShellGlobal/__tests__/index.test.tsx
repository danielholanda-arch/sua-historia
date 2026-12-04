import { fireEvent, screen } from '@testing-library/react';
import { renderWithProviders } from '@/utils/test/renderWithProviders';
import { AppShellGlobal } from '..';

describe('AppShellGlobal', () => {
  it('renders only Histórias, Estúdio and Perfil navigation items', () => {
    renderWithProviders(
      <AppShellGlobal title="Histórias">
        <p>Conteúdo principal</p>
      </AppShellGlobal>,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Histórias' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Histórias/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Estúdio/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Perfil/ })).toBeInTheDocument();
    expect(screen.queryByText('Chat da história')).not.toBeInTheDocument();
  });

  it('toggles mobile navigation drawer', () => {
    renderWithProviders(
      <AppShellGlobal title="Teste">
        <span />
      </AppShellGlobal>,
    );

    const menuButton = screen.getByLabelText('Abrir navegação');
    fireEvent.click(menuButton);
    expect(menuButton).toBeInTheDocument();
  });

  it('hides sidebar and menu button when hideSidebar and onBack are provided', () => {
    const onBack = vi.fn();
    renderWithProviders(
      <AppShellGlobal title="Chat" hideSidebar onBack={onBack}>
        <p>Área de conversa</p>
      </AppShellGlobal>,
    );

    expect(screen.queryByLabelText('Abrir navegação')).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Menu principal' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '← Voltar' }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
