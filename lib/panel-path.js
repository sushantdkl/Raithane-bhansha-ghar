export function panelHref(pathname, adminHref) {
  if (!String(pathname || '').startsWith('/cashier')) return adminHref;
  if (String(adminHref).startsWith('/admin/orders/online')) {
    return String(adminHref).replace('/admin/orders/online', '/cashier/online-orders');
  }
  if (String(adminHref).startsWith('/admin/leads')) return '/cashier/dashboard';
  return String(adminHref).replace(/^\/admin/, '/cashier');
}
