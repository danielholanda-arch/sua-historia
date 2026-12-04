import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/utils/test/renderWithProviders';
import { NotFoundScreen } from '..';

describe('NotFoundScreen', () => {
  it('renders a link back home', () => {
    renderWithProviders(<NotFoundScreen />, { initialEntries: ['/nao-existe'] });
    expect(screen.getByRole('link', { name: 'Voltar ao início' })).toHaveAttribute('href', '/');
  });
});
