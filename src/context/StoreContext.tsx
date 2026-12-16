'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  qty: number;
  category?: string;
}

export interface SiteSettings {
  siteName: string;
  companyName: string;
  logoUrl: string;
  upiId: string;
  bankDetails: string;
  whatsapp: string;
}

const DEFAULT_SETTINGS: SiteSettings = {
  siteName: 'spestore.com',
  companyName: 'SP ENTERPRISES',
  logoUrl: '',
  upiId: 'spenterprises@upi',
  bankDetails: 'SP ENTERPRISES | HDFC Bank | A/C: 502000XXXX1234 | IFSC: HDFC0000123',
  whatsapp: '918290974829',
};

interface StoreContextType {
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, 'qty'>, qty?: number) => void;
  removeFromCart: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  checkoutItems: CartItem[];
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  startCheckoutFromCart: () => void;
  startDirectBuy: (item: Omit<CartItem, 'qty'>, qty?: number) => void;
  settings: SiteSettings;
  updateSettings: (updates: Partial<SiteSettings>) => void;
  isOwnerLoggedIn: boolean;
  loginOwner: (ownerIdOrEmail: string, password: string) => boolean;
  logoutOwner: () => void;
  isOwnerModalOpen: boolean;
  setIsOwnerModalOpen: (open: boolean) => void;
}

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutItems, setCheckoutItems] = useState<CartItem[]>([]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [isOwnerLoggedIn, setIsOwnerLoggedIn] = useState(false);
  const [isOwnerModalOpen, setIsOwnerModalOpen] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('spe_cart');
      if (savedCart) setCart(JSON.parse(savedCart));

      const savedSettings = localStorage.getItem('spe_settings');
      if (savedSettings) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(savedSettings) });

      const auth = localStorage.getItem('spe_owner_logged_in');
      if (auth === 'true') setIsOwnerLoggedIn(true);
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('spe_cart', JSON.stringify(cart));
    } catch {
      // Ignore
    }
  }, [cart]);

  const updateSettings = (updates: Partial<SiteSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...updates };
      try {
        localStorage.setItem('spe_settings', JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const addToCart = (item: Omit<CartItem, 'qty'>, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((p) => p.id === item.id);
      if (existing) {
        return prev.map((p) => (p.id === item.id ? { ...p, qty: p.qty + qty } : p));
      }
      return [...prev, { ...item, qty }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const updateQty = (id: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(id);
      return;
    }
    setCart((prev) => prev.map((item) => (item.id === id ? { ...item, qty } : item)));
  };

  const clearCart = () => setCart([]);

  // Cart se Buy -> Address -> Payment
  const startCheckoutFromCart = () => {
    if (cart.length === 0) return;
    setCheckoutItems(cart);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  // Direct Buy -> Seedha Address -> Payment
  const startDirectBuy = (item: Omit<CartItem, 'qty'>, qty = 1) => {
    setCheckoutItems([{ ...item, qty }]);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  // Aapki Owner ID se login check
  const loginOwner = (ownerIdOrEmail: string, password: string) => {
    const idClean = ownerIdOrEmail.trim().toLowerCase();
    const validId = idClean === 'admin@spestore.com' || idClean === 'spenterprises';
    const validPass = password === 'spestore@2026';
    if (validId && validPass) {
      setIsOwnerLoggedIn(true);
      try {
        localStorage.setItem('spe_owner_logged_in', 'true');
      } catch {
        // Ignore
      }
      return true;
    }
    return false;
  };

  const logoutOwner = () => {
    setIsOwnerLoggedIn(false);
    try {
      localStorage.removeItem('spe_owner_logged_in');
    } catch {
      // Ignore
    }
  };

  return (
    <StoreContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQty,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        checkoutItems,
        isCheckoutOpen,
        setIsCheckoutOpen,
        startCheckoutFromCart,
        startDirectBuy,
        settings,
        updateSettings,
        isOwnerLoggedIn,
        loginOwner,
        logoutOwner,
        isOwnerModalOpen,
        setIsOwnerModalOpen,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}