/** The API counts orders (`10248`); customers read and type them as `BB-10248`. */
export function formatOrderNumber(orderNumber: number | string): string {
  return `BB-${String(orderNumber)}`;
}

/** `BB-10248`, `bb10248` → `10248`. Null when there is no number in it. */
export function parseOrderNumber(value: string): string | null {
  const digits = value.replace(/^bb-?/i, '');
  return /^\d+$/.test(digits) ? digits : null;
}

/** First letter of the first name, for the round avatar ("S"). */
export function initial(firstName: string): string {
  return firstName.trim().charAt(0).toLocaleUpperCase();
}
