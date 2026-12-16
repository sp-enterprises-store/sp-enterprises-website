'use client';

import { INITIAL_SPE_PRODUCTS, SpeProduct } from '@/data/spe-catalog';

const STORAGE_KEY = 'spestore_catalog_v1';

export function loadCatalogProducts(): SpeProduct[] {
  if (typeof window === 'undefined') return INITIAL_SPE_PRODUCTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_SPE_PRODUCTS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return INITIAL_SPE_PRODUCTS;
  } catch {
    return INITIAL_SPE_PRODUCTS;
  }
}

export function saveCatalogProducts(items: SpeProduct[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

export function resetCatalogProducts(): SpeProduct[] {
  saveCatalogProducts(INITIAL_SPE_PRODUCTS);
  return INITIAL_SPE_PRODUCTS;
}