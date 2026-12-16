'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  ShoppingCart,
  Heart,
  Globe,
  ShoppingBag,
  Building2,
  FileSpreadsheet,
  UserCheck,
  Menu,
  X,
} from 'lucide-react';
import { useMarketplaceStore } from '@/store/useMarketplaceStore';
import { CURRENCY_RATES, CurrencyCode, LanguageCode, TRANSLATIONS } from '@/lib/currency-i18n';

export default function Navbar() {
  const router = useRouter();
  const { mode, setMode, currency, setCurrency, language, setLanguage, cart, wishlist } = useMarketplaceStore();
  const [query, setQuery] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);

  const t = TRANSLATIONS[language];
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/products?q=${encodeURIComponent(query)}&b2b=${mode === 'B2B'}`);
  };

  return (
    <header className="sticky top-0 z-50 shadow-md bg-slate-900 text-white">
      <div className="bg-slate-950 text-xs text-slate-300 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <span className="text-amber-400 font-semibold">SP ENTERPRISES GLOBAL</span>
            <span className="hidden sm:inline">Domestic & International Shipping to 140+ Countries</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex bg-slate-800 rounded-full p-0.5 border border-slate-700">
              <button
                onClick={() => setMode('B2C')}
                className={`px-2.5 py-0.5 rounded-full text-xs font-medium transition ${
                  mode === 'B2C' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                {t.b2cMode}
              </button>
              <button
                onClick={() => setMode('B2B')}
                className={`px-2.5 py-0.5 rounded-full text-xs font-medium transition ${
                  mode === 'B2B' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                {t.b2bMode}
              </button>
            </div>

            <select
              aria-label="Currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="bg-slate-800 text-white border border-slate-700 rounded px-2 py-0.5 text-xs"
            >
              {Object.entries(CURRENCY_RATES).map(([code, info]) => (
                <option key={code} value={code}>
                  {info.label}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1">
              <Globe className="w-3.5 h-3.5 text-slate-400" />
              <select
                aria-label="Language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="bg-slate-800 text-white border border-slate-700 rounded px-2 py-0.5 text-xs"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="es">Español</option>
                <option value="ar">العربية</option>
                <option value="de">Deutsch</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center font-black text-slate-950 text-xl">
            SP
          </div>
          <div>
            <span className="font-extrabold text-lg tracking-tight block leading-none">SP ENTERPRISES</span>
            <span className="text-[10px] text-amber-400 tracking-widest uppercase">Retail & B2B Hub</span>
          </div>
        </Link>

        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-2xl">
          <div className="flex w-full rounded-lg overflow-hidden border-2 border-amber-500 bg-white">
            <span className="bg-slate-100 text-slate-700 px-3 flex items-center text-xs font-semibold border-r">
              {mode === 'B2B' ? 'B2B Bulk' : 'All'}
            </span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="flex-1 px-3 py-2 text-sm text-slate-900 focus:outline-none"
            />
            <button
              type="submit"
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-5 flex items-center gap-1 transition"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
        </form>

        <div className="hidden lg:flex items-center gap-5 text-sm">
          <Link href="/auth/login" className="hover:text-amber-400 transition">
            <div className="text-[11px] text-slate-400">Account & Dashboards</div>
            <div className="font-semibold flex items-center gap-1">
              <UserCheck className="w-4 h-4 text-amber-400" /> Sign In / Register
            </div>
          </Link>

          <Link href="/cart" className="relative hover:text-amber-400 transition flex flex-col items-center">
            <Heart className="w-5 h-5" />
            <span className="text-[11px]">{t.wishlist} ({wishlist.length})</span>
          </Link>

          <Link href="/cart" className="relative hover:text-amber-400 transition flex flex-col items-center">
            <ShoppingCart className="w-5 h-5" />
            <span className="text-[11px]">{t.cart}</span>
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-amber-500 text-slate-950 text-[10px] font-bold w-5 h-4 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>
        </div>

        <button onClick={() => setMobileMenu(!mobileMenu)} className="lg:hidden p-2 text-slate-200">
          {mobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      <nav className="bg-slate-800 border-t border-slate-700 text-xs sm:text-sm">
        <div className="max-w-7xl mx-auto px-4 py-2 flex items-center gap-6 overflow-x-auto whitespace-nowrap">
          <Link href="/products" className="flex items-center gap-1.5 hover:text-amber-400 font-medium">
            <ShoppingBag className="w-4 h-4 text-amber-400" /> All Products
          </Link>
          <Link href="/suppliers" className="flex items-center gap-1.5 hover:text-amber-400 font-medium">
            <Building2 className="w-4 h-4 text-blue-400" /> {t.suppliers} & {t.manufacturers}
          </Link>
          <Link href="/rfq" className="flex items-center gap-1.5 text-amber-400 hover:text-amber-300 font-semibold">
            <FileSpreadsheet className="w-4 h-4" /> {t.postRFQ}
          </Link>
          <Link href="/dashboard/customer" className="hover:text-amber-400">
            Buyer Dashboard
          </Link>
          <Link href="/dashboard/seller" className="hover:text-amber-400">
            Seller Hub (Bulk CSV)
          </Link>
          <Link href="/dashboard/admin" className="hover:text-amber-400 text-emerald-400">
            Super Admin Panel
          </Link>
        </div>
      </nav>

      {mobileMenu && (
        <div className="lg:hidden bg-slate-900 border-t border-slate-800 px-4 py-4 space-y-3">
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="flex-1 px-3 py-2 rounded text-slate-900 text-sm"
            />
            <button type="submit" className="bg-amber-500 text-slate-950 px-4 rounded font-semibold">
              Go
            </button>
          </form>
          <div className="grid grid-cols-2 gap-2 text-sm pt-2">
            <Link href="/cart" className="bg-slate-800 p-2 rounded text-center">
              Cart ({cartCount})
            </Link>
            <Link href="/auth/login" className="bg-amber-500 text-slate-950 font-semibold p-2 rounded text-center">
              Sign In / Register
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}