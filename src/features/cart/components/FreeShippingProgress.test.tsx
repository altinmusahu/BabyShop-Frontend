import { screen } from '@testing-library/react';
import { renderWithProviders } from '@tests/render';
import { FreeShippingProgress } from './FreeShippingProgress';

describe('FreeShippingProgress', () => {
  it('says how much is left in friendly words', () => {
    renderWithProviders(<FreeShippingProgress subtotal={68} threshold={80} />);

    expect(screen.getByText('Plus que CHF 12.00 pour la livraison offerte')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '85');
  });

  it('celebrates once delivery is free', () => {
    renderWithProviders(<FreeShippingProgress subtotal={80} threshold={80} />);
    expect(screen.getByText('Bravo, la livraison est offerte !')).toBeInTheDocument();
  });
});
