import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/utils/test/renderWithProviders';
import { TagGlobal } from '..';

describe('TagGlobal', () => {
  it('renders tag text', () => {
    renderWithProviders(<TagGlobal tone="gold">Mundo persistente</TagGlobal>);
    expect(screen.getByText('Mundo persistente')).toBeInTheDocument();
  });
});
