import { screen } from '@testing-library/react';
import { renderWithProviders } from '@tests/render';
import { Button } from './Button';

describe('Button', () => {
  it('is a plain button by default so it never submits a form by accident', () => {
    renderWithProviders(<Button>Passer commande</Button>);
    expect(screen.getByRole('button', { name: 'Passer commande' })).toHaveAttribute(
      'type',
      'button',
    );
  });

  it('keeps its label in the layout while loading, so the width does not jump', () => {
    renderWithProviders(<Button loading>Passer commande</Button>);
    const button = screen.getByRole('button');

    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('Passer commande')).toHaveClass('invisible');
    expect(screen.getByText('Un instant…')).toHaveClass('sr-only');
  });

  it('does not react to clicks while loading', async () => {
    const onClick = vi.fn();
    const { user } = renderWithProviders(
      <Button loading onClick={onClick}>
        Passer commande
      </Button>,
    );

    await user.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
  });
});
