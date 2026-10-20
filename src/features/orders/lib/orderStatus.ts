import type { StatusTone, StepState } from '@/shared/ui';
import type { OrderListItem, TrackingStep } from '../api/schemas';

export type OrderState =
  | { kind: 'preparing' }
  | { kind: 'onItsWay'; expected: string | null }
  | { kind: 'delivered'; at: string | null }
  | { kind: 'refunded'; at: string | null }
  | { kind: 'cancelled' };

type StatusFields = Pick<
  OrderListItem,
  | 'status'
  | 'paymentStatus'
  | 'fulfillmentStatus'
  | 'deliveredAt'
  | 'refundedAt'
  | 'estimatedDelivery'
>;

/** What a customer wants to know about an order, from the API's three statuses. */
export function orderState(order: StatusFields): OrderState {
  if (order.status === 'Cancelled') return { kind: 'cancelled' };
  if (order.paymentStatus === 'Refunded' || order.fulfillmentStatus === 'Returned') {
    return { kind: 'refunded', at: order.refundedAt };
  }
  if (order.fulfillmentStatus === 'Delivered') return { kind: 'delivered', at: order.deliveredAt };
  if (order.fulfillmentStatus === 'Shipped' || order.fulfillmentStatus === 'PartiallyShipped') {
    return { kind: 'onItsWay', expected: order.estimatedDelivery?.date ?? null };
  }
  return { kind: 'preparing' };
}

export const stateTone: Record<OrderState['kind'], StatusTone> = {
  preparing: 'soleil',
  onItsWay: 'soleil',
  delivered: 'menthe',
  refunded: 'ciel',
  cancelled: 'peche',
};

/** Done steps, the one in progress, and those still to come. Delivered closes everything. */
export function stepStates(steps: readonly TrackingStep[]): StepState[] {
  const firstOpen = steps.findIndex((step) => step.at === null);
  return steps.map((step, index) => {
    if (step.at !== null) return 'done';
    if (index === firstOpen && index < steps.length - 1) return 'current';
    return 'todo';
  });
}

/** How many tracking steps are done, for the segmented progress bar. */
export const doneCount = (steps: readonly TrackingStep[]) =>
  steps.filter((step) => step.at !== null).length;

/** Compares `2026-10-21` with today in Zurich: 0 today, 1 tomorrow, … */
export function daysUntil(isoDay: string, now: Date = new Date()): number {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich' }).format(now);
  return Math.round((Date.parse(isoDay) - Date.parse(today)) / 86_400_000);
}
