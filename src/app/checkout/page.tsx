'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMarketplaceStore } from '@/store/useMarketplaceStore';
import { formatPrice } from '@/lib/currency-i18n';
import { Lock, CreditCard, Globe2 } from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, currency, clearCart } = useMarketplaceStore();
  const [shippingType, setShippingType] = useState<'DOMESTIC' | 'INTERNATIONAL'>('DOMESTIC');
  const [paymentMethod, setPaymentMethod] = useState('RAZORPAY');
  const [address, setAddress] = useState({ fullName: '', street: '', city: '', postalCode: '', country: 'India' });
  const [submitting, setSubmitting] = useState(false);

  const subtotal = cart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const shippingCost = shippingType === 'INTERNATIONAL' ? 2499 : subtotal > 1000 ? 0 : 99;
  const total = subtotal * 1.18 + shippingCost;

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: cart,
        shippingAddress: address,
        paymentMethod,
        shippingType,
        currency,
        orderType: cart.some((i) => i.isB2B) ? 'B2B' : 'B2C',
      }),
    });

    if (res.ok) {
      clearCart();
      router.push('/dashboard/customer');
    } else {
      alert('Please sign in first to complete checkout.');
      router.push('/auth/login');
    }
    setSubmitting(false);
  };

  return (
    <form onSubmit={placeOrder} className="max-w-5xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-7 bg-white p-6 rounded-xl border space-y-5">
        <h1 className="text-xl font-extrabold flex items-center gap-2">
          <Lock className="w-5 h-5 text-emerald-600" /> Secure Domestic & International Checkout
        </h1>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setShippingType('DOMESTIC')}
            className={`p-3 rounded-lg border text-left text-sm font-semibold ${
              shippingType === 'DOMESTIC' ? 'border-amber-500 bg-amber-50' : 'border-slate-200'
            }`}
          >
            Domestic Logistics (India)
          </button>
          <button
            type="button"
            onClick={() => setShippingType('INTERNATIONAL')}
            className={`p-3 rounded-lg border text-left text-sm font-semibold flex items-center gap-2 ${
              shippingType === 'INTERNATIONAL' ? 'border-blue-600 bg-blue-50' : 'border-slate-200'
            }`}
          >
            <Globe2 className="w-4 h-4 text-blue-600" /> International Air/Sea
          </button>
        </div>

        <div className="space-y-3">
          <input
            required
            placeholder="Recipient / Company Name"
            value={address.fullName}
            onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
            className="w-full border rounded-lg px-3 py-2 text-sm"
          />
          <input
            required
            placeholder="Street Address / Warehouse / Industrial Estate"
            value={address.street}
            onChange={(e) => setAddress({ ...address, street: e.target.value })}
            className="w-full border rounded-lg px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-3 gap-3">
            <input
              required
              placeholder="City"
              value={address.city}
              onChange={(e) => setAddress({ ...address, city: e.target.value })}
              className="border rounded-lg px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Postal / ZIP"
              value={address.postalCode}
              onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
              className="border rounded-lg px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Country"
              value={address.country}
              onChange={(e) => setAddress({ ...address, country: e.target.value })}
              className="border rounded-lg px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="space-y-2 pt-2">
          <label className="text-xs font-bold uppercase text-slate-500 flex items-center gap-1">
            <CreditCard className="w-4 h-4" /> Payment Gateway
          </label>
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            className="w-full border rounded-lg px-3 py-2.5 text-sm font-medium"
          >
            <option value="RAZORPAY">Razorpay (UPI, Cards, NetBanking - India)</option>
            <option value="STRIPE">Stripe Global (Visa, Mastercard, Amex - Multi-Currency)</option>
            <option value="ESCROW">SP Trade Assurance Escrow (B2B Wire / LC)</option>
          </select>
        </div>
      </div>

      <div className="lg:col-span-5 bg-white p-6 rounded-xl border h-fit space-y-4">
        <h2 className="font-extrabold text-lg border-b pb-3">Payable Amount</h2>
        <div className="flex justify-between text-sm">
          <span>Items Subtotal</span>
          <span>{formatPrice(subtotal, currency)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span>Shipping ({shippingType})</span>
          <span>{formatPrice(shippingCost, currency)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span>Tax (18% GST/VAT)</span>
          <span>{formatPrice(subtotal * 0.18, currency)}</span>
        </div>
        <div className="flex justify-between font-black text-lg border-t pt-3">
          <span>Grand Total</span>
          <span>{formatPrice(total, currency)}</span>
        </div>
        <button
          disabled={submitting || cart.length === 0}
          type="submit"
          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl transition"
        >
          {submitting ? 'Processing Payment...' : 'Pay & Confirm Order'}
        </button>
      </div>
    </form>
  );
}