import { useState } from 'react';
import { Field, Input, QuantityStepper, Select } from '@/shared/ui';
import { Demo, Section } from './Section';

const deliveryOptions = [
  { value: 'post-priority', label: 'La Poste PostPac Priority · 1 jour' },
  { value: 'post-economy', label: 'La Poste PostPac Economy · 2 jours' },
  { value: 'pickup', label: 'Retrait à Lausanne' },
];

export function FormsSection() {
  const [quantity, setQuantity] = useState(1);
  const [delivery, setDelivery] = useState('post-priority');

  return (
    <Section id="forms" title="Forms">
      <Demo
        label="Field · default, hint, error, disabled"
        className="grid items-start gap-5 sm:grid-cols-2"
      >
        <Field label="Prénom">
          {(control) => <Input {...control} autoComplete="given-name" defaultValue="Léa" />}
        </Field>
        <Field label="Téléphone" hint="Pour le livreur, si besoin.">
          {(control) => (
            <Input {...control} type="tel" autoComplete="tel" placeholder="+41 79 123 45 67" />
          )}
        </Field>
        <Field label="E-mail" error="email">
          {(control) => <Input {...control} type="email" defaultValue="lea.muller@exemple" />}
        </Field>
        <Field label="NPA" error="postalCode">
          {(control) => <Input {...control} inputMode="numeric" defaultValue="800" />}
        </Field>
        <Field label="Pays" hint="Nous livrons en Suisse.">
          {(control) => <Input {...control} defaultValue="Suisse" disabled />}
        </Field>
        <Field label="Livraison">
          {(control) => (
            <Select
              options={deliveryOptions}
              value={delivery}
              onValueChange={setDelivery}
              triggerProps={control}
            />
          )}
        </Field>
      </Demo>

      <Demo label="QuantityStepper · 1 to 5">
        <QuantityStepper
          value={quantity}
          onChange={setQuantity}
          max={5}
          label="Body croisé en coton bio"
        />
        <QuantityStepper value={2} onChange={setQuantity} label="Désactivé" disabled />
      </Demo>
    </Section>
  );
}
