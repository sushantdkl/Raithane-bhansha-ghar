export function correctionActionPermission(action) {
  if (action === 'refund') return 'bills.refund';
  if (action === 'void_bill') return 'bills.void';
  return null;
}

export function canPostCorrection(role, action, hasPermission) {
  if (!hasPermission(role, 'cashier.corrections')) return false;
  const actionPermission = correctionActionPermission(action);
  return !actionPermission || hasPermission(role, actionPermission);
}
