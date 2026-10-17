import { screen } from '@testing-library/react';
import { renderWithProviders } from '@tests/render';
import { Price } from './Price';
import { ProductCard } from './ProductCard';

const product = {
  productId: 'p-1',
  href: '/fr/p/body-croise-coton-bio',
  name: 'Body croisé en coton bio',
  image: { src: '/body.png', alt: 'Body croisé blanc' },
  ages: '0–3 · 3–6 mois',
  amount: 24.9,
};

describe('ProductCard', () => {
  it('links the name to the product page and shows the price', () => {
    renderWithProviders(<ProductCard {...product} badge="Coton bio" />);

    expect(screen.getByRole('link', { name: product.name })).toHaveAttribute('href', product.href);
    expect(screen.getByRole('img', { name: 'Body croisé blanc' })).toBeInTheDocument();
    expect(screen.getByText('Coton bio')).toBeInTheDocument();
    expect(screen.getByText('CHF 24.90')).toBeInTheDocument();
  });

  it.each([
    [3, 'Plus que 3'],
    [0, 'Bientôt de retour'],
  ])('warns about stock when %d are left', (available, note) => {
    renderWithProviders(<ProductCard {...product} available={available} />);
    expect(screen.getByText(note)).toBeInTheDocument();
  });

  it('says nothing about stock when there is plenty', () => {
    renderWithProviders(<ProductCard {...product} available={4} />);
    expect(screen.queryByText(/Plus que|Bientôt/)).not.toBeInTheDocument();
  });
});

describe('Price', () => {
  it('reads the offer price before the usual one', () => {
    renderWithProviders(<Price amount={59} compareAtAmount={69} />);

    expect(screen.getByText('CHF 69.00').closest('s')).toBeInTheDocument();
    expect(screen.getByText('Prix actuel', { exact: false }).parentElement).toHaveTextContent(
      'Prix actuel CHF 59.00',
    );
  });

  it('ignores a compare-at price that is not higher', () => {
    renderWithProviders(<Price amount={59} compareAtAmount={59} />);
    expect(screen.queryByRole('deletion')).not.toBeInTheDocument();
  });
});
