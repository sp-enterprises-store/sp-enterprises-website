'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, ShieldCheck, ShoppingCart, MessageSquare, Star, Globe2 } from 'lucide-react';
import { useMarketplaceStore } from '@/store/useMarketplaceStore';
import { formatPrice, TRANSLATIONS } from '@/lib/currency-i18n';

export default function ProductCard({ product }: { product: any }) {
  const { mode, currency, language, addToCart, toggleWishlist, wishlist } = useMarketplaceStore();
  const t = TRANSLATIONS[language];
  const isWishlisted = wishlist.includes(product.id);

  const b2bLowestPrice =
    Array.isArray(product.b2bTiers) && product.b2bTiers.length > 0
      ? Math.min(...product.b2bTiers.map((tier: any) => tier.price))
      : product.retailPrice * 0.8;

  const handleAdd = () => {
    const isBulk = mode === 'B2B';
    addToCart({
      productId: product.id,
      sku: product.sku,
      title: product.title,
      image: product.images?.[0] || '',
      unitPrice: isBulk ? b2bLowestPrice : product.retailPrice,
      quantity: isBulk ? product.moq : 1,
      isB2B: isBulk,
      moq: product.moq,
      sellerName: product.seller?.sellerProfile?.companyName || 'SP Verified Seller',
    });
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-lg transition flex flex-col overflow-hidden group">
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
        <Link href={`/products/${product.slug}`}>
          <img
            src={product.images?.[0] || 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=600'}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          />
        </Link>
        <button
          onClick={() => toggleWishlist(product.id)}
          aria-label="Toggle Wishlist"
          className="absolute top-2.5 right-2.5 p-2 rounded-full bg-white/90 hover:bg-white shadow text-slate-700"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
        </button>
        {product.isB2BEnabled && (
          <span className="absolute top-2.5 left-2.5 bg-blue-900/90 text-white text-[10px] font-bold px-2 py-0.5 rounded">
            B2B WHOLESALE
          </span>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-mono">{product.sku}</span>
            <span className="flex items-center gap-0.5 text-amber-600 font-semibold">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {product.rating.toFixed(1)}
            </span>
          </div>

          <Link href={`/products/${product.slug}`} className="font-semibold text-slate-900 hover:text-blue-700 line-clamp-2 text-sm">
            {product.title}
          </Link>

          <div className="mt-2">
            {mode === 'B2C' ? (
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-extrabold text-slate-900">{formatPrice(product.retailPrice, currency)}</span>
                {product.compareAtPrice && (
                  <span className="text-xs text-slate-400 line-through">{formatPrice(product.compareAtPrice, currency)}</span>
                )}
              </div>
            ) : (
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-2">
                <div className="text-sm font-extrabold text-blue-900">
                  {formatPrice(b2bLowestPrice, currency)} – {formatPrice(product.retailPrice, currency)}{' '}
                  <span className="text-xs font-normal text-slate-600">/ {product.unitType}</span>
                </div>
                <div className="text-[11px] text-blue-700 font-medium">
                  {t.moq}: {product.moq} {product.unitType}s
                </div>
              </div>
            )}
          </div>

          <div className="mt-2.5 pt-2 border-t border-slate-100 text-xs text-slate-600 space-y-1">
            <div className="flex items-center gap-1 font-medium text-slate-800 truncate">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="truncate">{product.seller?.sellerProfile?.companyName || 'SP Certified Supplier'}</span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>{product.originCountry}</span>
              {product.internationalShip && (
                <span className="flex items-center gap-1 text-blue-600">
                  <Globe2 className="w-3 h-3" /> Global Export
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={handleAdd}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs py-2 px-2 rounded-lg flex items-center justify-center gap-1 transition"
          >
            <ShoppingCart className="w-3.5 h-3.5" /> {t.addToCart}
          </button>
          <Link
            href={`/rfq?product=${encodeURIComponent(product.title)}`}
            className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs py-2 px-2 rounded-lg flex items-center justify-center gap-1 transition"
          >
            <MessageSquare className="w-3.5 h-3.5" /> {t.sendInquiry}
          </Link>
        </div>
      </div>
    </div>
  );
}