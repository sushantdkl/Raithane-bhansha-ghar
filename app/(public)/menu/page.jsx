import MenuBrowser from '@/components/public/menu-browser';
import { getPublicDeliveryPricing, getPublicMenuCategories } from '@/lib/public-menu';
import { RESTAURANT } from '@/lib/restaurant-info';
import { getPublicContact } from '@/lib/public-content';
import { MenuSchema } from '@/components/public/structured-data';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Menu',
  description: 'Browse the live menu at Raithane Daure Chulo in Birendranagar, Surkhet. Order Nepali meals, khaja, breakfast, tea and coffee for pickup or delivery.',
  alternates: { canonical: '/menu' },
};

export default async function MenuPage() {
  let categories = [];
  let contact = { whatsappNumber: RESTAURANT.whatsappNumber };
  let deliveryPricing = { enabled: false, mode: 'fixed', fixedFee: 0, bands: [] };
  try {
    [categories, contact, deliveryPricing] = await Promise.all([
      getPublicMenuCategories(), getPublicContact(), getPublicDeliveryPricing(),
    ]);
  } catch {
    categories = [];
  }

  const itemCount = categories.reduce((total, category) => total + category.items.length, 0);

  return (
    <>
      <MenuSchema categories={categories} />
      <section className="rd-wrap rd-menu-header">
        <div className="rd-menu-header-grid">
          <h1 className="rd-display rd-subpage-title">Our menu</h1>
          <p>
            {itemCount > 0
              ? `${itemCount} dishes across ${categories.length} categories. Browse live prices, choose pickup or delivery, and order directly from your cart.`
              : 'Our menu is being updated. Please check back shortly or contact us for today’s dishes.'}
          </p>
        </div>
      </section>

      {categories.length > 0 ? (
        <MenuBrowser categories={categories} whatsappNumber={contact.whatsappNumber} deliveryPricing={deliveryPricing} />
      ) : (
        <div className="rd-wrap rd-page-empty">
          <p>
            Menu unavailable right now. Call{' '}
            <a href={`tel:${RESTAURANT.phoneE164}`} className="rd-text-link dsp-focus">{RESTAURANT.phoneDisplay}</a>.
          </p>
        </div>
      )}
    </>
  );
}
