'use client';

import React, { useState } from 'react';
import {
  X,
  MapPin,
  CreditCard,
  Smartphone,
  Landmark,
  Truck,
  FileText,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';

type PaymentType = 'UPI' | 'CARD' | 'BANK' | 'COD' | 'INVOICE';

export default function AddressAndPaymentModal() {
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    checkoutItems,
    clearCart,
    settings,
  } = useStore();

  const [step, setStep] = useState<'ADDRESS' | 'PAYMENT' | 'DONE'>('ADDRESS');
  const [orderRef, setOrderRef] = useState('');

  const [address, setAddress] = useState({
    name: '',
    phone: '',
    line1: '',
    city: '',
    state: '',
    pincode: '',
  });

  const [paymentType, setPaymentType] = useState<PaymentType>('UPI');
  const [upiInput, setUpiInput] = useState('');
  const [cardInput, setCardInput] = useState({ number: '', expiry: '', cvv: '' });
  const [bankName, setBankName] = useState('HDFC Bank');

  if (!isCheckoutOpen) return null;

  const total = checkoutItems.reduce((sum, item) => sum + item.price * item.qty, 0);

  const goToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('PAYMENT');
  };

  const confirmOrder = () => {
    setOrderRef(`ORD-${Math.floor(100000 + Math.random() * 900000)}`);
    clearCart();
    setStep('DONE');
  };

  const closeModal = () => {
    setStep('ADDRESS');
    setIsCheckoutOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-8">
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div>
            <h2 className="font-bold text-base">
              {step === 'ADDRESS' && '1. Delivery Address'}
              {step === 'PAYMENT' && '2. Payment Option'}
              {step === 'DONE' && 'Order Placed'}
            </h2>
            <p className="text-xs text-slate-300">
              {checkoutItems.length} item(s) • Total: ₹{total.toLocaleString('en-IN')}
            </p>
          </div>
          <button type="button" onClick={closeModal} className="p-1.5 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {step === 'ADDRESS' && (
          <form onSubmit={goToPayment} className="p-5 space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={address.name}
                  onChange={(e) => setAddress({ ...address, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={address.phone}
                  onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Complete Address *
              </label>
              <textarea
                rows={2}
                required
                value={address.line1}
                onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">State *</label>
                <input
                  type="text"
                  required
                  value={address.state}
                  onChange={(e) => setAddress({ ...address, state: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Pincode *</label>
                <input
                  type="text"
                  required
                  value={address.pincode}
                  onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold inline-flex items-center gap-1.5"
              >
                <MapPin className="w-4 h-4" />
                <span>Next: Payment</span>
              </button>
            </div>
          </form>
        )}

        {step === 'PAYMENT' && (
          <div className="p-5 space-y-4">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-center justify-between gap-2">
              <span>
                <strong>Address:</strong> {address.name}, {address.line1}, {address.city} -{' '}
                {address.pincode}
              </span>
              <button
                type="button"
                onClick={() => setStep('ADDRESS')}
                className="text-blue-600 font-bold shrink-0"
              >
                Edit
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                { id: 'UPI', label: 'UPI', icon: Smartphone },
                { id: 'CARD', label: 'Card', icon: CreditCard },
                { id: 'BANK', label: 'Bank', icon: Landmark },
                { id: 'COD', label: 'COD', icon: Truck },
                { id: 'INVOICE', label: 'Invoice', icon: FileText },
              ].map((m) => {
                const Icon = m.icon;
                const active = paymentType === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentType(m.id as PaymentType)}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 ${
                      active
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 space-y-2.5">
              {paymentType === 'UPI' && (
                <>
                  <input
                    type="text"
                    value={upiInput}
                    onChange={(e) => setUpiInput(e.target.value)}
                    placeholder="Enter UPI ID (e.g. name@upi)"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <p className="text-xs text-slate-500">Pay to UPI: {settings.upiId}</p>
                </>
              )}

              {paymentType === 'CARD' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Card Number"
                    value={cardInput.number}
                    onChange={(e) => setCardInput({ ...cardInput, number: e.target.value })}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="MM/YY"
                    value={cardInput.expiry}
                    onChange={(e) => setCardInput({ ...cardInput, expiry: e.target.value })}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <input
                    type="password"
                    placeholder="CVV"
                    maxLength={4}
                    value={cardInput.cvv}
                    onChange={(e) => setCardInput({ ...cardInput, cvv: e.target.value })}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              )}

              {paymentType === 'BANK' && (
                <div className="space-y-2">
                  <select
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  >
                    <option>HDFC Bank</option>
                    <option>ICICI Bank</option>
                    <option>State Bank of India</option>
                    <option>Axis Bank</option>
                    <option>NEFT / RTGS Transfer</option>
                  </select>
                  <p className="text-xs text-slate-600">{settings.bankDetails}</p>
                </div>
              )}

              {paymentType === 'COD' && (
                <p className="text-xs text-slate-700">Cash / UPI on Delivery selected.</p>
              )}

              {paymentType === 'INVOICE' && (
                <p className="text-xs text-slate-700">Proforma / GST Invoice selected.</p>
              )}
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => setStep('ADDRESS')}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 inline-flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
              <button
                type="button"
                onClick={confirmOrder}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold"
              >
                Pay ₹{total.toLocaleString('en-IN')} &amp; Place Order
              </button>
            </div>
          </div>
        )}

        {step === 'DONE' && (
          <div className="p-6 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h3 className="font-bold text-lg text-slate-900">Order Confirmed ({orderRef})</h3>
            <p className="text-xs text-slate-600">
              Payment Mode: <strong>{paymentType}</strong> • Address: {address.city} ({address.pincode})
            </p>
            <button
              type="button"
              onClick={closeModal}
              className="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}