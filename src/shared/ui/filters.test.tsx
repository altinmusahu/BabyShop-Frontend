import { screen } from '@testing-library/react';
import { renderWithProviders } from '@tests/render';
import { AgeCard } from './AgeCard';
import { Chip } from './Chip';

describe('Chip', () => {
  it('exposes its selected state to assistive technology', () => {
    renderWithProviders(
      <>
        <Chip selected>Sommeil</Chip>
        <Chip selected={false}>Repas</Chip>
      </>,
    );

    expect(screen.getByRole('button', { name: 'Sommeil', pressed: true })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Repas', pressed: false })).toBeInTheDocument();
  });
});

describe('AgeCard', () => {
  it('shows age and size together and toggles as a filter', async () => {
    const onClick = vi.fn();
    const { user } = renderWithProviders(
      <AgeCard
        ageLabel="0–3 mois"
        sizeLabel="50/56 · 62"
        tone="soleil"
        selected={false}
        onClick={onClick}
      />,
    );

    const card = screen.getByRole('button', { name: '0–3 mois 50/56 · 62', pressed: false });
    await user.click(card);
    expect(onClick).toHaveBeenCalledOnce();
  });
});
