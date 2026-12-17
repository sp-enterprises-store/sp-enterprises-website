'use client';

import { INITIAL_SPE_PRODUCTS, SpeProduct } from '@/data/spe-catalog';

const STORAGE_KEY = 'spestore_catalog_v1';
const DB_NAME = 'spestore_catalog_db_v1';
const STORE_NAME = 'catalog_store';
const RECORD_KEY = 'products_list';

let memoryFallbackProducts: SpeProduct[] | null = null;

function openCatalogDB(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      resolve(null);
      return;
    }

    try {
      const request = window.indexedDB.open(DB_NAME, 1);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        resolve(null);
      };
    } catch {
      resolve(null);
    }
  });
}

async function writeToIndexedDB(items: SpeProduct[]): Promise<void> {
  const db = await openCatalogDB();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(items, RECORD_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function readCatalogFromIndexedDB(): Promise<SpeProduct[] | null> {
  const db = await openCatalogDB();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(RECORD_KEY);

      req.onsuccess = () => {
        const val = req.result;
        db.close();
        if (Array.isArray(val) && val.length > 0) {
          resolve(val as SpeProduct[]);
        } else {
          resolve(null);
        }
      };

      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export function loadCatalogProducts(): SpeProduct[] {
  if (typeof window === 'undefined') return INITIAL_SPE_PRODUCTS;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        memoryFallbackProducts = parsed as SpeProduct[];
        return parsed as SpeProduct[];
      }
    }
  } catch {
    // ignore localStorage read errors
  }

  if (memoryFallbackProducts && memoryFallbackProducts.length > 0) {
    return memoryFallbackProducts;
  }

  return INITIAL_SPE_PRODUCTS;
}

export function saveCatalogProducts(items: SpeProduct[]): void {
  if (typeof window === 'undefined') return;

  memoryFallbackProducts = items;

  // 1. Primary big storage: IndexedDB (handles large photos + edits reliably)
  void writeToIndexedDB(items);

  // 2. Fast sync mirror: localStorage (best-effort if within size quota)
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // If localStorage quota is full due to photos, IndexedDB still holds full data
  }
}

export function resetCatalogProducts(): SpeProduct[] {
  memoryFallbackProducts = INITIAL_SPE_PRODUCTS;
  saveCatalogProducts(INITIAL_SPE_PRODUCTS);
  return INITIAL_SPE_PRODUCTS;
}