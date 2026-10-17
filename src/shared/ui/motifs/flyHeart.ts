const SIZE = 28;
const DURATION_MS = 300;

/**
 * Add-to-cart moment: a small Cœur heart pops from `from` and flies to the element marked
 * `data-cart-target` (the cart icon). Resolves immediately under reduced motion or when there
 * is no cart icon on screen.
 */
export async function flyHeart(from: Element): Promise<void> {
  const target = document.querySelector('[data-cart-target]');
  if (!target || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const start = center(from);
  const end = center(target);
  const heart = document.createElement('span');
  heart.setAttribute('aria-hidden', 'true');
  Object.assign(heart.style, {
    position: 'fixed',
    left: `${String(start.x - SIZE / 2)}px`,
    top: `${String(start.y - SIZE / 2)}px`,
    width: `${String(SIZE)}px`,
    height: `${String(SIZE)}px`,
    zIndex: '100',
    pointerEvents: 'none',
    background: 'var(--color-coeur)',
    mask: 'url(/brand/heart.png) center / contain no-repeat',
  });
  document.body.append(heart);

  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const animation = heart.animate(
    [
      { transform: 'translate(0, 0) scale(0.6)' },
      {
        transform: `translate(${String(dx / 2)}px, ${String(dy / 2 - 60)}px) scale(1.2)`,
        offset: 0.5,
      },
      { transform: `translate(${String(dx)}px, ${String(dy)}px) scale(0.5)`, opacity: 0.6 },
    ],
    { duration: DURATION_MS, easing: 'ease-out' },
  );

  try {
    await animation.finished;
  } finally {
    heart.remove();
  }
}

function center(element: Element) {
  const rect = element.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}
