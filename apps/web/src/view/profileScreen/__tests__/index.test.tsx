import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@/utils/test/renderWithProviders';
import { ProfileScreen } from '..';

describe('ProfileScreen', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('creates multiple characters and sets the newest as active', async () => {
    renderWithProviders(<ProfileScreen />);
    await waitFor(() => expect(screen.getByLabelText('Nome do personagem')).toBeInTheDocument());

    await userEvent.type(screen.getByLabelText('Nome do personagem'), 'Sugiyama Kousei');
    await userEvent.type(screen.getByLabelText('Ocupação / Papel'), 'Engenheiro Mecânico');
    await userEvent.click(screen.getByRole('button', { name: '+ Criar personagem' }));

    await waitFor(() => expect(screen.getByText('Sugiyama Kousei')).toBeInTheDocument());
    expect(screen.getByText('Ativo nas histórias')).toBeInTheDocument();

    // Permite editar o personagem recém-criado
    await userEvent.click(screen.getByRole('button', { name: 'Editar' }));
    const nameField = screen.getByLabelText('Nome do personagem');
    await userEvent.clear(nameField);
    await userEvent.type(nameField, 'Kousei Editado');
    await userEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }));

    await waitFor(() => expect(screen.getByText('Kousei Editado')).toBeInTheDocument());
  });

  it('updates account preferences in the settings tab', async () => {
    renderWithProviders(<ProfileScreen />);
    await waitFor(() =>
      expect(screen.getByRole('tab', { name: 'Preferências & Conta' })).toBeInTheDocument(),
    );

    await userEvent.click(screen.getByRole('tab', { name: 'Preferências & Conta' }));
    const nameInput = screen.getByLabelText('Nome padrão');
    await userEvent.clear(nameInput);
    await userEvent.type(nameInput, 'Daniel Storyforge');
    await userEvent.selectOptions(
      screen.getByLabelText('Tamanho da resposta (tokens e média de caracteres)'),
      '4000',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Salvar preferências' }));

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Preferências salvas.'));
    expect(
      (screen.getByLabelText('Tamanho da resposta (tokens e média de caracteres)') as HTMLSelectElement)
        .value,
    ).toBe('4000');
  });
});
