/**
 * Cashier-panel modules controlled by the admin Staff Permissions matrix.
 * Events are intentionally absent from this catalog.
 */
export const CASHIER_MODULES = [
  { key: 'cashier.pos', label: 'POS', category: 'Cashier: Core', path: '/cashier/pos', description: 'Open the cashier POS and create or settle orders.' },
  { key: 'cashier.order_desk', label: 'Order Desk', category: 'Cashier: Core', path: '/cashier', exact: true, aliases: ['/cashier/orders'], description: 'View the cashier order desk and current service activity.' },
  { key: 'cashier.dashboard', label: 'Dashboard', category: 'Cashier: Core', path: '/cashier/dashboard', description: 'View restaurant operating and performance summaries.' },
  { key: 'cashier.reports', label: 'Reports', category: 'Cashier: Core', path: '/cashier/reports', description: 'View cashier sales and operating reports.' },
  { key: 'cashier.customers', label: 'Customers', category: 'Cashier: Core', path: '/cashier/customers', description: 'View and manage customer records.' },
  { key: 'cashier.customer_ledger', label: 'Customer Ledger', category: 'Cashier: Core', path: '/cashier/accounts-receivable', description: 'View and maintain customer receivables.' },
  { key: 'cashier.supplier_ledger', label: 'Supplier Ledger', category: 'Cashier: Core', path: '/cashier/accounts-payable', description: 'View and maintain supplier payables.' },

  { key: 'cashier.menu_items', label: 'Menu Items', category: 'Cashier: Menu', path: '/cashier/products', description: 'View and manage restaurant menu items.' },
  { key: 'cashier.categories', label: 'Categories', category: 'Cashier: Menu', path: '/cashier/categories', description: 'View and manage menu categories.' },
  { key: 'cashier.recipes', label: 'Recipes', category: 'Cashier: Menu', path: '/cashier/recipes', description: 'View and manage recipe definitions and costing.' },

  { key: 'cashier.waiter_calls', label: 'Waiter Calls', category: 'Cashier: Operations', path: '/cashier/waiter-requests', description: 'Receive and resolve waiter calls.' },
  { key: 'cashier.online_orders', label: 'Online Orders', category: 'Cashier: Operations', path: '/cashier/online-orders', description: 'View and process online orders.' },
  { key: 'cashier.reservations', label: 'Reservations', category: 'Cashier: Operations', path: '/cashier/reservations', description: 'View and manage reservations.' },
  { key: 'cashier.bills', label: 'Bills', category: 'Cashier: Operations', path: '/cashier/bills', aliases: ['/cashier/bill', '/cashier/billing'], description: 'View bills and complete billing work.' },
  { key: 'cashier.kot_history', label: 'KOT History', category: 'Cashier: Operations', path: '/cashier/kots', description: 'View kitchen order ticket history.' },
  { key: 'cashier.payments', label: 'Payments', category: 'Cashier: Operations', path: '/cashier/payment-history', description: 'View payment history.' },
  { key: 'cashier.delivery_executives', label: 'Delivery Executives', category: 'Cashier: Operations', path: '/cashier/delivery', description: 'View and manage delivery executives.' },

  { key: 'cashier.inventory_dashboard', label: 'Inventory Dashboard', category: 'Cashier: Inventory', path: '/cashier/inventory/dashboard', description: 'View inventory health and valuation summaries.' },
  { key: 'cashier.inventory', label: 'All Inventory', category: 'Cashier: Inventory', path: '/cashier/inventory', description: 'View and maintain inventory records.' },
  { key: 'cashier.inventory_categories', label: 'Inventory Categories', category: 'Cashier: Inventory', path: '/cashier/inventory-categories', description: 'View and manage inventory categories.' },
  { key: 'cashier.unit_conversion', label: 'Unit Conversion', category: 'Cashier: Inventory', path: '/cashier/unit-conversion', description: 'View and manage inventory unit conversions.' },
  { key: 'cashier.purchases', label: 'Purchases', category: 'Cashier: Inventory', path: '/cashier/purchases', description: 'Open the purchases module. Purchase actions retain their separate permissions.' },
  { key: 'cashier.suppliers', label: 'Suppliers', category: 'Cashier: Inventory', path: '/cashier/suppliers', description: 'Open suppliers. Editing retains its separate permission.' },
  { key: 'cashier.wastage', label: 'Wastage', category: 'Cashier: Inventory', path: '/cashier/wastage', description: 'View and record inventory wastage.' },

  { key: 'cashier.expenses', label: 'Expenses', category: 'Cashier: Cash & Credit', path: '/cashier/expenses', description: 'View and record expenses.' },
  { key: 'cashier.savings', label: 'Savings & Deposits', category: 'Cashier: Cash & Credit', path: '/cashier/savings', description: 'View and manage savings and deposit transfers.' },
  { key: 'cashier.cash_exchange', label: 'Cash Exchange', category: 'Cashier: Cash & Credit', path: '/cashier/cash-exchange', description: 'Record cash exchanges.' },
  { key: 'cashier.cash_drawer', label: 'Cash Drawer', category: 'Cashier: Cash & Credit', path: '/cashier/cash-drawer', description: 'View and operate the cash drawer.' },
  { key: 'cashier.business_days', label: 'Opening & Closing', category: 'Cashier: Cash & Credit', path: '/cashier/business-days', description: 'Open and close restaurant business days.' },
  { key: 'cashier.payroll', label: 'Salary & Advances', category: 'Cashier: Cash & Credit', path: '/cashier/payroll', description: 'Open salary and advances. Payment actions retain their separate permissions.' },

  { key: 'cashier.finance_dashboard', label: 'Finance Dashboard', category: 'Cashier: Accounting', path: '/cashier/finance-dashboard', description: 'View the finance overview and balances.' },
  { key: 'cashier.chart_of_accounts', label: 'Chart of Accounts', category: 'Cashier: Accounting', path: '/cashier/chart-of-accounts', description: 'View and manage the chart of accounts.' },
  { key: 'cashier.general_ledger', label: 'General Ledger', category: 'Cashier: Accounting', path: '/cashier/general-ledger', description: 'View journal entries and account movements.' },
  { key: 'cashier.cash_book', label: 'Cash Book', category: 'Cashier: Accounting', path: '/cashier/cash-book', description: 'View cash-account ledger movements.' },
  { key: 'cashier.bank_book', label: 'Bank Book', category: 'Cashier: Accounting', path: '/cashier/bank-book', description: 'View bank-account ledger movements.' },
  { key: 'cashier.bank_reconciliation', label: 'Bank Reconciliation', category: 'Cashier: Accounting', path: '/cashier/bank-reconciliation', description: 'Reconcile bank statements and ledger lines.' },
  { key: 'cashier.bank', label: 'Bank', category: 'Cashier: Accounting', path: '/cashier/bank', description: 'Manage bank accounts and bank transactions.' },
  { key: 'cashier.settlements', label: 'Settlements', category: 'Cashier: Accounting', path: '/cashier/settlements', description: 'View and post payment settlements.' },
  { key: 'cashier.financial_reports', label: 'Financial Reports', category: 'Cashier: Accounting', path: '/cashier/financial-reports', description: 'View financial statements and accounting reports.' },
  { key: 'cashier.corrections', label: 'Corrections', category: 'Cashier: Accounting', path: '/cashier/corrections', description: 'View and post auditable bill corrections.' },
];

export const CASHIER_MODULE_PERMISSION_KEYS = new Set(CASHIER_MODULES.map((module) => module.key));

export function cashierPermissionForPath(pathname) {
  const path = String(pathname || '').replace(/\/$/, '') || '/';
  const candidates = CASHIER_MODULES.flatMap((module) => [
    { ...module, matchPath: module.path },
    ...(module.aliases || []).map((alias) => ({ ...module, exact: false, matchPath: alias })),
  ]).sort((a, b) => b.matchPath.length - a.matchPath.length);
  const match = candidates.find((module) => module.exact
    ? path === module.matchPath
    : path === module.matchPath || path.startsWith(`${module.matchPath}/`));
  return match?.key || null;
}
