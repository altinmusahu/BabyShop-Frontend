import { useTranslations } from 'use-intl';
import { Arch, Heart, Sun } from '@/shared/ui';
import { NewSeal } from './NewSeal';

/**
 * Product stickers on the brand shapes (sun, arch, sky, mint). Decorative: one label describes
 * the whole picture.
 */
export function HeroStage() {
  const t = useTranslations('home');

  return (
    <div
      role="img"
      aria-label={t('heroStageLabel')}
      className="relative aspect-square w-full max-w-[440px] justify-self-center md:max-w-[560px]"
    >
      <Sun className="absolute top-[6%] left-[18%] w-[70%]" />
      <span className="absolute top-[2%] right-[6%] aspect-square w-[24%] rounded-full bg-ciel" />
      <Arch className="absolute bottom-[4%] left-[4%] h-[62%] w-[56%] bg-peche" />
      <span className="absolute right-0 bottom-[10%] h-[42%] w-[46%] rounded-[58%_42%_50%_50%/52%_46%_54%_48%] bg-menthe" />
      <Heart className="absolute top-[6%] left-[2%] size-[17%] -rotate-[14deg]" />

      <img
        src="/illustrations/hero-onesie.svg"
        alt=""
        className="absolute top-[30%] left-[12%] w-[44%] -rotate-[8deg] sticker"
      />
      <img
        src="/illustrations/hero-bottle.svg"
        alt=""
        className="absolute top-[8%] left-[52%] w-[20%] rotate-[14deg] animate-bob sticker"
      />
      <img
        src="/illustrations/hero-bunny.svg"
        alt=""
        className="absolute top-[38%] right-[6%] w-[34%] rotate-[7deg] animate-bob sticker [animation-delay:0.8s]"
      />
      <NewSeal className="absolute right-[2%] bottom-0 w-[30%]" />
    </div>
  );
}
