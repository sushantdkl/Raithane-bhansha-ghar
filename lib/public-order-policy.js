export const PUBLIC_DELIVERY_MINIMUM = 500;

const roundMoney = (value) => Math.round(value * 100) / 100;

export function deliveryMinimumStatus(orderType, subtotal) {
  const amount = Math.max(0, Number(subtotal) || 0);
  const applies = String(orderType || '').toLowerCase() === 'delivery';
  const shortfall = applies ? roundMoney(Math.max(0, PUBLIC_DELIVERY_MINIMUM - amount)) : 0;
  return {
    applies,
    minimum: PUBLIC_DELIVERY_MINIMUM,
    shortfall,
    meetsMinimum: !applies || shortfall === 0,
  };
}

export function publicOrderingAvailabilityMessage(code) {
  if (['business_day_required', 'business_day_stale', 'store_session_required'].includes(code)) {
    return 'Online ordering is available during restaurant hours. Please try again when we\'re open.';
  }
  return null;
}
