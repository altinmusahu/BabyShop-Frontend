import { Arch, Heart, Logo, Sun } from '@/shared/ui';
import { Demo, Section } from './Section';

const colours = [
  ['papier', 'bg-papier ring-2 ring-line ring-inset', 'Page background'],
  ['encre', 'bg-encre', 'All text'],
  ['pervenche', 'bg-pervenche', 'Logo; text at 44px+'],
  ['deep', 'bg-deep', 'Primary button, links, focus'],
  ['coeur', 'bg-coeur', 'Heart, offers, badges'],
  ['soleil', 'bg-soleil', 'Secondary button, bands'],
  ['menthe', 'bg-menthe', 'Motifs'],
  ['peche', 'bg-peche', 'Motifs, arch'],
  ['ciel', 'bg-ciel', 'Motifs'],
  ['tint-soleil', 'bg-tint-soleil', 'Panels, 0–3'],
  ['tint-menthe', 'bg-tint-menthe', 'Panels, 3–6'],
  ['tint-peche', 'bg-tint-peche', 'Image ground, 6–12'],
  ['tint-ciel', 'bg-tint-ciel', 'Panels, 12–24'],
  ['tint-coeur', 'bg-tint-coeur', 'Love moments'],
  ['line', 'bg-line', 'Hairlines, borders'],
] as const;

export function FoundationsSection() {
  return (
    <Section id="foundations" title="Foundations">
      <Demo label="Colour tokens" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {colours.map(([name, swatch, use]) => (
          <div key={name} className="flex flex-col gap-1.5">
            <span className={`h-16 rounded-card ${swatch}`} />
            <span className="text-ui font-bold">{name}</span>
            <span className="text-small">{use}</span>
          </div>
        ))}
      </Demo>

      <Demo label="Type scale · Fredoka 600 / Nunito" className="flex-col items-start gap-3">
        <p className="font-display text-hero font-semibold">Tout le doux</p>
        <p className="font-display text-title font-semibold">Nos petits essentiels</p>
        <p className="font-display text-heading font-medium">Body croisé en coton bio</p>
        <p className="text-body">Tout doux, même après 50 lavages. Body 17 / 1.55.</p>
        <p className="text-ui font-bold">Small UI text 15 — buttons, chips, labels</p>
        <p className="eyebrow text-coeur">Eyebrow 13 · un petit cadeau</p>
        <p className="text-body font-extrabold tabular-nums">CHF 24.90 · CHF 1'249.00</p>
      </Demo>

      <Demo label="Logo (min. 110px) · motifs">
        <Logo width={110} />
        <Logo width={200} />
        <Heart className="text-[2.5rem]" />
        <Heart className="text-[2.5rem] text-peche" />
        <Sun className="w-20" />
        <Arch className="grid h-36 w-28 place-items-end justify-center bg-tint-menthe pb-4">
          <Heart className="text-[2rem]" />
        </Arch>
      </Demo>
    </Section>
  );
}
