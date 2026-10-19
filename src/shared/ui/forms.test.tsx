import { screen } from '@testing-library/react';
import { useState } from 'react';
import { renderWithProviders } from '@tests/render';
import { Field } from './Field';
import { Input } from './Input';
import { QuantityStepper } from './QuantityStepper';

describe('Field', () => {
  it('ties the label, hint and translated error to the control', () => {
    renderWithProviders(
      <Field label="NPA" hint="4 chiffres" error="postalCode">
        {(control) => <Input {...control} />}
      </Field>,
    );

    const input = screen.getByRole('textbox', { name: 'NPA' });
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription('4 chiffres Un code postal suisse a 4 chiffres.');
  });

  it('shows a customer sentence from the API as is', () => {
    renderWithProviders(
      <Field label="Code" error="Ce bon a déjà été utilisé.">
        {(control) => <Input {...control} />}
      </Field>,
    );
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Ce bon a déjà été utilisé.');
  });

  it('leaves a valid control without description', () => {
    renderWithProviders(<Field label="Prénom">{(control) => <Input {...control} />}</Field>);
    expect(screen.getByRole('textbox', { name: 'Prénom' })).toBeValid();
  });
});

function Stepper() {
  const [value, setValue] = useState(1);
  return <QuantityStepper value={value} onChange={setValue} max={2} label="Body croisé" />;
}

describe('QuantityStepper', () => {
  it('stays between min and max', async () => {
    const { user } = renderWithProviders(<Stepper />);
    const less = screen.getByRole('button', { name: 'Retirer un' });
    const more = screen.getByRole('button', { name: 'Ajouter un' });

    expect(less).toBeDisabled();
    await user.click(more);
    expect(screen.getByRole('status')).toHaveTextContent('2');
    expect(more).toBeDisabled();
    expect(less).toBeEnabled();
  });
});
