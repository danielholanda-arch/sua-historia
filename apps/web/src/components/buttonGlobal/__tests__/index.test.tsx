import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@/utils/test/renderWithProviders';
import { ButtonGlobal } from '..';

describe('ButtonGlobal', () => {
  it('renders label', () => {
    renderWithProviders(<ButtonGlobal label="OK" onClick={() => {}} />);
    expect(screen.getByRole('button', { name: 'OK' })).toBeInTheDocument();
  });

  it('fires onClick', async () => {
    const fn = vi.fn();
    renderWithProviders(<ButtonGlobal label="OK" onClick={fn} />);
    await userEvent.click(screen.getByRole('button', { name: 'OK' }));
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('blocks click when disabled', async () => {
    const fn = vi.fn();
    renderWithProviders(<ButtonGlobal label="OK" onClick={fn} disabled />);
    await userEvent.click(screen.getByRole('button', { name: 'OK' }));
    expect(fn).not.toHaveBeenCalled();
  });
});
