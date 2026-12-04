import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@/utils/test/renderWithProviders';
import { ModalGlobal } from '..';

describe('ModalGlobal', () => {
  it('renders dialog content when open and closes on click', async () => {
    const onClose = vi.fn();
    renderWithProviders(
      <ModalGlobal open title="Criar história" onClose={onClose}>
        <p>Corpo do modal</p>
      </ModalGlobal>,
    );

    expect(screen.getByRole('dialog', { name: 'Criar história' })).toBeInTheDocument();
    expect(screen.getByText('Corpo do modal')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not render when closed', () => {
    renderWithProviders(
      <ModalGlobal open={false} title="Oculto" onClose={() => {}}>
        <p>Invisível</p>
      </ModalGlobal>,
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
