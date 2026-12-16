import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CurrencyCode, LanguageCode } from '@/lib/currency-i18n';

export interface CartItem {
  productId: string;
  sku: string;
  title: string;
  image: string;
  unitPrice: number;
  quantity: number;
  isB2B: boolean;
  moq: number;
  sellerName: string;
}

interface MarketplaceState {
  mode: 'B2C' | 'B2B';
  currency: CurrencyCode;
  language: LanguageCode;
  cart: CartItem[];
  wishlist: string[];
  setMode: (mode: 'B2C' | 'B2B') => void;
  setCurrency: (currency: CurrencyCode) => void;
  setLanguage: (language: LanguageCode) => void;
  addToCart: (item: CartItem) => void;
  updateQty: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
}

export const useMarketplaceStore = create<MarketplaceState>()(
  persist(
    (set) => ({
      mode: 'B2C',
      currency: 'INR',
      language: 'en',
      cart: [],
      wishlist: [],
      setMode: (mode) => set({ mode }),
      setCurrency: (currency) => set({ currency }),
      setLanguage: (language) => set({ language }),
      addToCart: (item) =>
        set((state) => {
          const existing = state.cart.find((i) => i.productId === item.productId);
          if (existing) {
            return {
              cart: state.cart.map((i) =>
                i.productId === item.productId
                  ? { ...i, quantity: i.quantity + item.quantity, unitPrice: item.unitPrice }
                  : i
              ),
            };
          }
          return { cart: [...state.cart, item] };
        }),
      updateQty: (productId, quantity) =>
        set((state) => ({
          cart:
            quantity <= 0
              ? state.cart.filter((i) => i.productId !== productId)
              : state.cart.map((i) => (i.productId === productId ? { ...i, quantity } : i)),
        })),
      removeFromCart: (productId) =>
        set((state) => ({ cart: state.cart.filter((i) => i.productId !== productId) })),
      clearCart: () => set({ cart: [] }),
      toggleWishlist: (productId) =>
        set((state) => ({
          wishlist: state.wishlist.includes(productId)
            ? state.wishlist.filter((id) => id !== productId)
            : [...state.wishlist, productId],
        })),
    }),
    { name: 'sp-enterprises-store' }
  )
);