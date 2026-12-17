'use client';

import { INITIAL_SPE_PRODUCTS, SpeProduct } from '@/data/spe-catalog';

const STORAGE_KEY = 'spestore_catalog_v1';
const STORAGE_WARN_KEY = 'spestore_catalog_storage_warning_v1';

function mergeWithInitialProducts(savedItems: SpeProduct[]): SpeProduct[] {
  const byId = new Map<string, SpeProduct>();

  for (const item of savedItems) {
    if (item && item.id) {
      byId.set(item.id, item);
    }
  }

  for (const initialItem of INITIAL_SPE_PRODUCTS) {
    if (initialItem && initialItem.id && !byId.has(initialItem.id)) {
      byId.set(initialItem.id, initialItem);
    }
  }

  return Array.from(byId.values());
}

function compactProductsForQuota(items: SpeProduct[]): SpeProduct[] {
  return items.map((item) => {
    const anyItem = item as SpeProduct & {
      image?: string;
      images?: string[];
      gallery?: string[];
    };
    const nextItem = { ...anyItem };

    if (Array.isArray(nextItem.images)) {
      nextItem.images = nextItem.images.filter(
        (img) => typeof img === 'string' && !img.startsWith('data:image/')
      );
    }
    if (Array.isArray(nextItem.gallery)) {
      nextItem.gallery = nextItem.gallery.filter(
        (img) => typeof img === 'string' && !img.startsWith('data:image/')
      );
    }
    if (typeof nextItem.image === 'string' && nextItem.image.startsWith('data:image/')) {
      nextItem.image = '';
    }

    return nextItem;
  });
}

export function loadCatalogProducts(): SpeProduct[] {
  if (typeof window === 'undefined') return INITIAL_SPE_PRODUCTS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_SPE_PRODUCTS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return mergeWithInitialProducts(parsed as SpeProduct[]);
    }
    return INITIAL_SPE_PRODUCTS;
  } catch {
    return INITIAL_SPE_PRODUCTS;
  }
}

export function saveCatalogProducts(items: SpeProduct[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.localStorage.removeItem(STORAGE_WARN_KEY);
  } catch {
    try {
      const compacted = compactProductsForQuota(items);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(compacted));
      window.localStorage.setItem(
        STORAGE_WARN_KEY,
        'Browser storage (localStorage) bhar gaya tha, isliye heavy photos hata kar product/price save kiye gaye hain.'
      );
    } catch {
      // storage completely unavailable
    }
  }
}

export function resetCatalogProducts(): SpeProduct[] {
  saveCatalogProducts(INITIAL_SPE_PRODUCTS);
  return INITIAL_SPE_PRODUCTS;
}