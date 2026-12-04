import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { authService } from '@/services/authService';
import { renderWithProviders } from '@/utils/test/renderWithProviders';
import { LoginScreen } from '..';

describe('LoginScreen', () => {
  it('authenticates user and navigates to home', async () => {
    const loginSpy = vi.spyOn(authService, 'login').mockResolvedValueOnce({
      token: 'fake-token',
      user: { id: 'user-local-2', login: 'jogador2', displayName: 'Jogador 2' },
    });

    renderWithProviders(
      <Routes>
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/" element={<div>Catálogo de Histórias</div>} />
      </Routes>,
      { initialEntries: ['/login'], initialUser: null },
    );

    await userEvent.type(screen.getByLabelText('Usuário'), 'jogador2');
    await userEvent.type(screen.getByLabelText('Senha'), '123456');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    await waitFor(() =>
      expect(screen.getByText('Catálogo de Histórias')).toBeInTheDocument(),
    );
    expect(loginSpy).toHaveBeenCalledWith({ login: 'jogador2', password: '123456' });
    loginSpy.mockRestore();
  });

  it('shows error message when credentials are invalid', async () => {
    const loginSpy = vi
      .spyOn(authService, 'login')
      .mockRejectedValueOnce(new Error('Usuário ou senha inválidos.'));

    renderWithProviders(<LoginScreen />, { initialUser: null });

    await userEvent.type(screen.getByLabelText('Usuário'), 'errado');
    await userEvent.type(screen.getByLabelText('Senha'), 'errada');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent('Usuário ou senha inválidos.'),
    );
    loginSpy.mockRestore();
  });
});
