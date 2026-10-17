import { useId } from 'react';
import { useTranslations } from 'use-intl';

/** Round Cœur seal with the season's text turning around a Soleil heart. */
export function NewSeal({ className }: { className?: string }) {
  const t = useTranslations('home');
  const ringId = useId();

  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={className}>
      <circle cx="100" cy="100" r="96" fill="var(--color-coeur)" />
      <defs>
        <path id={ringId} d="M100,100 m-70,0 a70,70 0 1,1 140,0 a70,70 0 1,1 -140,0" />
      </defs>
      <g className="origin-center animate-spin-slow [transform-box:view-box]">
        <text
          fill="var(--color-white)"
          fontFamily="var(--font-text)"
          fontSize="19"
          fontWeight="800"
          letterSpacing="3.2"
        >
          <textPath href={`#${ringId}`}>{t('heroSeal')}</textPath>
        </text>
      </g>
      <path
        d="M100 82 C88 66 64 76 72 96 L100 124 L128 96 C136 76 112 66 100 82Z"
        fill="var(--color-soleil)"
      />
    </svg>
  );
}
