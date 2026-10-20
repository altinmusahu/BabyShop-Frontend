import type { Child } from '../api/schemas';

const MONTH_MS = 30.44 * 86_400_000;

/** Whole months since birth (0 before birth or for an expected baby). */
export function ageInMonths(child: Child, now: Date = new Date()): number {
  if (!child.birthDate) return 0;
  return Math.max(0, Math.floor((now.getTime() - Date.parse(child.birthDate)) / MONTH_MS));
}

/** The clothing size to suggest now: newborn sizes before birth, then by age. */
export function suggestedSize(child: Child, now: Date = new Date()): string {
  const months = ageInMonths(child, now);
  if (!child.birthDate || months < 1) return '50/56';
  if (months < 3) return '62';
  if (months < 6) return '68';
  if (months < 9) return '74';
  if (months < 12) return '80';
  return '86/92';
}
