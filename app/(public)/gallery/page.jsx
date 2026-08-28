import { RESTAURANT } from '@/lib/restaurant-info';
import { getPublicGallery } from '@/lib/public-content';
import { Reveals } from '@/components/public/motion';

export const metadata = {
  title: 'Gallery',
  description: `Photos from ${RESTAURANT.name}: the food, the kitchen and the dining experience.`,
  alternates: { canonical: '/gallery' },
};

export const dynamic = 'force-dynamic';

export default async function GalleryPage() {
  const gallery = await getPublicGallery();
  return (
    <div className="rd-wrap rd-subpage">
      <Reveals />
      <header className="rd-gallery-page-header" data-rd-reveal>
        <h1 className="rd-display rd-subpage-title">{gallery.heading}</h1>
        <p className="rd-subpage-lead">{gallery.lead}</p>
      </header>

      <div className="rd-gallery-page-grid">
        {gallery.items.map((item, index) => (
          <figure key={`${item.url}-${index}`} className="rd-gallery-page-item" data-rd-image>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.url} alt={item.alt || item.title || RESTAURANT.name} loading={index < 2 ? 'eager' : 'lazy'} />
          </figure>
        ))}
      </div>

      <p className="rd-gallery-note">Photos provided by the restaurant. Menu availability may vary.</p>
    </div>
  );
}
