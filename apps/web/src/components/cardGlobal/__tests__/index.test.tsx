import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/utils/test/renderWithProviders';
import { CardGlobal } from '..';

describe('CardGlobal', () => {
  it('renders children content', () => {
    renderWithProviders(
      <CardGlobal>
        <p>Conteúdo do card</p>
      </CardGlobal>,
    );
    expect(screen.getByText('Conteúdo do card')).toBeInTheDocument();
  });
});
