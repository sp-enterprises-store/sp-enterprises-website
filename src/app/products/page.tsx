'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductCard from '@/components/ProductCard';
import { SlidersHorizontal } from 'lucide-react';

function ProductsCatalogContent() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('featured');
  const [b2bOnly, setB2bOnly] = useState(searchParams.get('b2b') === 'true');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [intlShip, setIntlShip] = useState(false);
  const [maxPrice, setMaxPrice] = useState(500000);

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({
      q,
      category,
      sort,
      b2b: String(b2bOnly),
      verified: String(verifiedOnly),
      intlShip: String(intlShip),
      maxPrice: String(maxPrice),
    });

    fetch(`/api/products?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        setProducts(data.products || []);
        setLoading(false);
      });
  }, [q, category, sort, b2bOnly, verifiedOnly, intlShip, maxPrice]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <aside className="lg:col-span-3 bg-white p-5 rounded-xl border border-slate-200 h-fit space-y-5">
        <div className="flex items-center gap-2 font-bold text-slate-900 border-b pb-3">
          <SlidersHorizontal className="w-4 h-4" /> Filters & Sourcing
        </div>

        <div className="space-y-2.5 text-sm">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={b2bOnly} onChange={(e) => setB2bOnly(e.target.checked)} />
            <span>B2B Wholesale & Bulk Tiers</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} />
            <span>Verified Suppliers Only</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={intlShip} onChange={(e) => setIntlShip(e.target.checked)} />
            <span>International Export Ready</span>
          </label>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold uppercase text-slate-500">Max Unit Price (INR): ₹{maxPrice}</label>
          <input
            type="range"
            min={500}
            max={500000}
            step={500}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-full"
          />
        </div>
      </aside>

      <div className="lg:col-span-9 space-y-5">
        <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm text-slate-600">
            Showing <span className="font-bold text-slate-900">{products.length}</span> products
            {q && (
              <>
                {' '}
                for <span className="font-semibold">&quot;{q}&quot;</span>
              </>
            )}
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Customer Rating</option>
          </select>
        </div>

        {loading ? (
          <div className="text-center py-20 text-slate-500">Loading catalog...</div>
        ) : products.length === 0 ? (
          <div className="bg-white p-12 rounded-xl border text-center space-y-2">
            <h3 className="font-bold text-lg">No matching products found</h3>
            <p className="text-sm text-slate-500">Try adjusting filters or post a custom B2B RFQ.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProductsCatalogPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading products...</div>}>
      <ProductsCatalogContent />
    </Suspense>
  );
}