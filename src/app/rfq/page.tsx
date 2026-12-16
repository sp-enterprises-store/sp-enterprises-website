'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Send, FileText } from 'lucide-react';

function RFQMarketplaceContent() {
  const searchParams = useSearchParams();
  const [rfqs, setRfqs] = useState<any[]>([]);
  const [form, setForm] = useState({
    productName: searchParams.get('product') || '',
    quantity: searchParams.get('qty') || '100',
    unit: searchParams.get('unit') || 'Pieces',
    targetPrice: '',
    destination: 'Ahmedabad, India',
    specifications: '',
  });

  const loadRFQs = () => {
    fetch('/api/rfq')
      .then((r) => r.json())
      .then((d) => setRfqs(d.rfqs || []));
  };

  useEffect(() => {
    loadRFQs();
  }, []);

  const submitRFQ = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/rfq', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({ ...form, productName: '', specifications: '' });
      loadRFQs();
      alert('RFQ Broadcasted to Verified Suppliers!');
    } else {
      alert('Please log in to submit an RFQ.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-5 bg-white p-6 rounded-xl border h-fit space-y-4">
        <h1 className="text-xl font-extrabold flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-600" /> Request for Quotation (RFQ)
        </h1>
        <form onSubmit={submitRFQ} className="space-y-3 text-sm">
          <input
            required
            placeholder="Product / Material Required"
            value={form.productName}
            onChange={(e) => setForm({ ...form, productName: e.target.value })}
            className="w-full border rounded-lg px-3 py-2"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              type="number"
              placeholder="Quantity"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              className="border rounded-lg px-3 py-2"
            />
            <input
              required
              placeholder="Unit (Pieces, Kg, Tons)"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              className="border rounded-lg px-3 py-2"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              placeholder="Target Price / Unit (INR)"
              value={form.targetPrice}
              onChange={(e) => setForm({ ...form, targetPrice: e.target.value })}
              className="border rounded-lg px-3 py-2"
            />
            <input
              required
              placeholder="Delivery Destination"
              value={form.destination}
              onChange={(e) => setForm({ ...form, destination: e.target.value })}
              className="border rounded-lg px-3 py-2"
            />
          </div>
          <textarea
            required
            rows={4}
            placeholder="Technical specifications, grade, packaging, certifications required..."
            value={form.specifications}
            onChange={(e) => setForm({ ...form, specifications: e.target.value })}
            className="w-full border rounded-lg px-3 py-2"
          />
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 rounded-lg flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" /> Broadcast RFQ to Suppliers
          </button>
        </form>
      </div>

      <div className="lg:col-span-7 space-y-4">
        <h2 className="text-xl font-extrabold">Live B2B Buying Leads & Supplier Quotes</h2>
        {rfqs.map((rfq) => (
          <div key={rfq.id} className="bg-white p-5 rounded-xl border space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900">{rfq.productName}</h3>
              <span className="text-xs font-bold bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full">
                {rfq.quantity} {rfq.unit}
              </span>
            </div>
            <p className="text-sm text-slate-600">{rfq.specifications}</p>
            <div className="text-xs text-slate-500 flex justify-between">
              <span>Destination: {rfq.destination}</span>
              <span>Quotes Received: {rfq.quotes?.length || 0}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function RFQMarketplacePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading RFQ marketplace...</div>}>
      <RFQMarketplaceContent />
    </Suspense>
  );
}