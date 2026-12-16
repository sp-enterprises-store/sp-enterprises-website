'use client';

import React from 'react';
import Link from 'next/link';
import { useMarketplaceStore } from '@/store/useMarketplaceStore';
import { formatPrice } from '@/lib/currency-i18n';
import { Trash2, ArrowRight } from 'lucide-react';

export default function CartPage() {
  const { cart, currency, updateQty, removeFromCart } = useMarketplaceStore();
  const subtotal = cart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-extrabold mb-6">Shopping & Wholesale Cart ({cart.length} items)</h1>

      {cart.length === 0 ? (
        <div className="bg-white p-12 rounded-xl border text-center space-y-3">
          <p className="text-slate-600">Your cart is empty.</p>
          <Link href="/products" className="inline-block bg-amber-500 text-slate-950 font-bold px-6 py-2.5 rounded-lg">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item) => (
              <div key={item.productId} className="bg-white p-4 rounded-xl border flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <img src={item.image} alt={item.title} className="w-20 h-20 object-cover rounded-lg border" />
                  <div>
                    <h3 className="font-bold text-slate-900">{item.title}</h3>
                    <div className="text-xs text-slate-500">
                      Sold by {item.sellerName} • {item.isB2B ? 'B2B Wholesale Rate' : 'Retail Rate'}
                    </div>
                    <div className="font-bold text-sm mt-1">{formatPrice(item.unitPrice, currency)} / unit</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) => updateQty(item.productId, Number(e.target.value))}
                    className="w-20 border rounded-lg px-2 py-1 text-center font-bold"
                  />
                  <button onClick={() => removeFromCart(item.productId)} className="text-rose-500 p-2">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 bg-white p-6 rounded-xl border h-fit space-y-4">
            <h2 className="font-extrabold text-lg border-b pb-3">Order Summary</h2>
            <div className="flex justify-between text-sm">
              <span>Subtotal</span>
              <span className="font-bold">{formatPrice(subtotal, currency)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Estimated GST / VAT (18%)</span>
              <span className="font-bold">{formatPrice(subtotal * 0.18, currency)}</span>
            </div>
            <div className="flex justify-between text-base font-black border-t pt-3">
              <span>Total</span>
              <span>{formatPrice(subtotal * 1.18, currency)}</span>
            </div>
            <Link
              href="/checkout"
              className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-3 rounded-xl flex items-center justify-center gap-2"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}