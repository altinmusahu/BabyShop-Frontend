import { useState } from 'react';
import { Badge, Button, Chip, Heart } from '@/shared/ui';
import { Demo, Section } from './Section';

const categories = ['Tout', 'Vêtements', 'Sommeil', 'Repas', 'Éveil'];

export function ActionsSection() {
  const [category, setCategory] = useState('Tout');

  return (
    <Section id="actions" title="Buttons, chips, badges">
      <Demo label="Button · md">
        <Button>Découvrir la boutique</Button>
        <Button variant="secondary">Créer ma liste</Button>
        <Button variant="ghost">Trouver une liste</Button>
        <Button variant="icon" aria-label="Ajouter au panier">
          <PlusIcon />
        </Button>
      </Demo>
      <Demo label="Button · lg">
        <Button size="lg">Passer commande</Button>
        <Button size="lg" variant="secondary">
          Recevoir mon code
        </Button>
      </Demo>
      <Demo label="Loading (keeps width) · disabled">
        <Button loading>Passer commande</Button>
        <Button variant="secondary" loading>
          Créer ma liste
        </Button>
        <Button disabled>Passer commande</Button>
        <Button variant="icon" aria-label="Ajouter au panier" loading>
          <PlusIcon />
        </Button>
      </Demo>
      <Demo label="Chip · selected and not">
        {categories.map((name) => (
          <Chip
            key={name}
            selected={category === name}
            onClick={() => {
              setCategory(name);
            }}
          >
            {name}
          </Chip>
        ))}
      </Demo>
      <Demo label="Badge · coeur, neutral, outline" className="rounded-card bg-tint-menthe p-4">
        <Badge>Coton bio</Badge>
        <Badge>
          <Heart className="text-white" /> Idée cadeau
        </Badge>
        <Badge tone="neutral">Actif</Badge>
        <Badge tone="outline">Expiré</Badge>
      </Demo>
    </Section>
  );
}

export function PlusIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      aria-hidden="true"
    >
      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
    </svg>
  );
}
