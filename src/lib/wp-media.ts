import wpMediaData from '@/data/wpMediaMap.json';

interface MediaEntry {
  id: number;
  url: string;
  filename: string;
}

const mediaMap = wpMediaData as Record<string, MediaEntry>;

// The map is generated against whichever WordPress host was live at the time.
// Rewrite every hit onto the currently configured origin so that moving the
// backend (e.g. to a wp.* subdomain) needs only an env change, not a re-sync.
const WP_ORIGIN = (process.env.NEXT_PUBLIC_WP_BASE_URL || '').replace(/\/+$/, '');

// Pre-optimized local WebP assets (same-origin, 85-96% smaller than original PNG/JPG).
// Any newly uploaded WordPress image whose filename is not in this map passes through
// to WordPress untouched, keeping full CMS editability.
const LOCAL_WEBP_BY_FILENAME: Record<string, string> = {
  'worldwide-supply-28-sl-luxury-showcase-banner-desktop-04.png': '/banner-img/worldwide-supply-28-sl/desktop/worldwide-supply-28-sl-luxury-showcase-banner-desktop-04.webp',
  'worldwide-supply-28-sl-luxury-showcase-banner-mobile-04.png': '/banner-img/worldwide-supply-28-sl/mobile/worldwide-supply-28-sl-luxury-showcase-banner-mobile-04.webp',
  'world-wide-logo.png': '/world-wide-logo.webp',
  'worldwide-supply-28-logo-transparent.png': '/worldwide-supply-28-logo-transparent.webp',
  'why-choose.png': '/images/client-supplied/why-choose.webp',
  'hero-about.jpg': '/images/heroes/hero-about.webp',
  'hero-categories.jpg': '/images/heroes/hero-categories.webp',
  'hero-categories-banner-2.png': '/images/heroes/hero-categories-banner-2.webp',
  'hero-contact.jpg': '/images/heroes/hero-contact.webp',
  'hero-logistics.jpg': '/images/heroes/hero-logistics.webp',
  'hero-services.jpg': '/images/heroes/hero-services.webp',
  'hero-why-choose-us-banner-1.png': '/images/heroes/hero-why-choose-us-banner-1.webp',
  'accessories.jpg': '/images/categories/accessories.webp',
  'cosmetics-skincare.jpg': '/images/categories/cosmetics-skincare.webp',
  'cosmetics.jpg': '/images/categories/cosmetics.webp',
  'fashion-textiles.jpg': '/images/categories/fashion-textiles.webp',
  'jewelry-timepieces.jpg': '/images/categories/jewelry-timepieces.webp',
  'jewelry.jpg': '/images/categories/jewelry.webp',
  'niche-fragrances.jpg': '/images/categories/niche-fragrances.webp',
  'niche-fragrances.webp': '/images/categories/niche-fragrances.webp',
  'niche-perfumes.jpg': '/images/categories/niche-perfumes.webp',
  'perfumes-fragrances.jpg': '/images/categories/perfumes-fragrances.webp',
  'category-perfumes-fragrances.jpg': '/images/client-supplied/category-perfumes-fragrances.webp',
  'perfumes.jpg': '/images/categories/perfumes.webp',
  'travel-sets-airport-kit.png': '/images/categories/travel-sets-airport-kit.webp',
  'travel-sets.jpg': '/images/categories/travel-sets.webp',
  'wines-spirits.jpg': '/images/categories/wines-spirits.webp',
  'air-freight.jpg': '/images/logistics/air-freight.webp',
  'global-network.jpg': '/images/logistics/global-network.webp',
  'road-freight.jpg': '/images/logistics/road-freight.webp',
  'sea-freight.jpg': '/images/logistics/sea-freight.webp',
  'brand-entry.jpg': '/images/services/brand-entry.webp',
  'global-distribution.jpg': '/images/services/global-distribution.webp',
  'logistics-management.jpg': '/images/services/logistics-management.webp',
  'service-overview-5.jpg': '/images/services/service-overview-5.webp',
  'service-overview-6.jpg': '/images/services/service-overview-6.webp',
  'sourcing-development.jpg': '/images/services/sourcing-development.webp',
  'blog-brand-entry-strategy.jpg': '/images/blog/blog-brand-entry-strategy.webp',
  'blog-global-duty-free.jpg': '/images/blog/blog-global-duty-free.webp',
  'blog-niche-perfumery.jpg': '/images/blog/blog-niche-perfumery.webp',
  'about-intro-distribution.jpg': '/images/about/about-intro-distribution.webp',
  'about-intro-luxury.jpg': '/images/about/about-intro-luxury.webp',
  'about-intro-warehouse.jpg': '/images/about/about-intro-warehouse.webp',
  'sakina-idmouhine.jpg': '/images/team/sakina-idmouhine.webp',
  'siddharth-thakker.jpg': '/images/team/siddharth-thakker.webp',
};

function resolveLocalOptimized(pathOrUrl: string): string | null {
  const clean = pathOrUrl.split('?')[0].split('#')[0];
  const filename = clean.split('/').pop()?.toLowerCase();
  if (filename && LOCAL_WEBP_BY_FILENAME[filename]) {
    return LOCAL_WEBP_BY_FILENAME[filename];
  }
  return null;
}

function withCurrentOrigin(url: string): string {
  if (!WP_ORIGIN) return url;
  try {
    const parsed = new URL(url);
    return `${WP_ORIGIN}${parsed.pathname}${parsed.search}`;
  } catch {
    return url;
  }
}

/**
 * Resolves any local image path or WordPress URL to its pre-optimized local WebP
 * when available, otherwise falls back to WordPress Media Library or the given path.
 */
export function getWpMedia(path: string | undefined | null): string {
  if (!path) return '';

  const localOptimized = resolveLocalOptimized(path);
  if (localOptimized) return localOptimized;

  if (path.startsWith('http://') || path.startsWith('https://')) return path;

  // Normalize path (ensure leading slash, replace backslashes)
  const normalized = path.replace(/\\/g, '/');
  const key = normalized.startsWith('/') ? normalized : `/${normalized}`;

  const entry = mediaMap[key];
  if (entry && entry.url) {
    return withCurrentOrigin(entry.url);
  }

  // Also try matching by filename if exact key path differs slightly
  const filename = key.split('/').pop()?.toLowerCase();
  if (filename) {
    for (const [mapKey, mapVal] of Object.entries(mediaMap)) {
      if (mapKey.toLowerCase().endsWith('/' + filename) && mapVal?.url) {
        return withCurrentOrigin(mapVal.url);
      }
    }
  }

  return path;
}

export default getWpMedia;
