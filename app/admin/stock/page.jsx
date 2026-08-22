import { redirect } from 'next/navigation';

/**
 * There used to be a second, unlisted inventory CRUD screen here. It edited the
 * same `inventory_items` through the same /api/admin/inventory endpoints as
 * /admin/inventory, so the only thing it added was a second place to look —
 * with none of the newer inventory features (categories, unit conversion,
 * variance review, archive-aware delete).
 *
 * The URL is kept as a redirect so old bookmarks still land somewhere useful.
 * The bulk import that lives under /admin/stock/import is unaffected.
 */
export default function StockRedirectPage() {
  redirect('/admin/inventory');
}
