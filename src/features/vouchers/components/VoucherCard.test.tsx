import { screen } from '@testing-library/react';
import { renderWithProviders } from '@tests/render';
import { VoucherCard } from './VoucherCard';

describe('VoucherCard', () => {
  it('shows what is left of a CHF 200 voucher after a CHF 50 order', () => {
    renderWithProviders(
      <VoucherCard
        code="BABY-7KQ2-M9XD"
        balance={150}
        initialAmount={200}
        status="Active"
        expiresAt="2027-10-16T21:59:59Z"
      />,
    );

    expect(screen.getByText('CHF 150.00 restants sur CHF 200.00')).toBeInTheDocument();
    expect(screen.getByText('Valable jusqu’au 16.10.2027')).toBeInTheDocument();
    expect(screen.getByText('Actif')).toBeInTheDocument();
  });

  it('handles a voucher without expiry', () => {
    renderWithProviders(
      <VoucherCard
        code="BIENVENUE-3HT8"
        balance={0}
        initialAmount={50}
        status="Depleted"
        expiresAt={null}
      />,
    );

    expect(screen.getByText('Sans date limite')).toBeInTheDocument();
    expect(screen.getByText('Utilisé')).toBeInTheDocument();
  });
});
