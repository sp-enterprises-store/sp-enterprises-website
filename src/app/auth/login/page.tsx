'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AuthPage() {
  const router = useRouter();
  const [isRegister, setIsRegister] = useState(false);
  const [role, setRole] = useState<'CUSTOMER' | 'SELLER'>('CUSTOMER');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    companyName: '',
    businessType: 'Manufacturer',
    gstOrTaxId: '',
    city: 'Ahmedabad',
    state: 'Gujarat',
    country: 'India',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: isRegister ? 'register' : 'login', role, ...form }),
    });
    const data = await res.json();
    if (!res.ok) return alert(data.error);

    if (data.user.role === 'SUPER_ADMIN') router.push('/dashboard/admin');
    else if (data.user.role === 'SELLER') router.push('/dashboard/seller');
    else router.push('/dashboard/customer');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg space-y-5">
        <h1 className="text-2xl font-black text-center">
          {isRegister ? 'Create SP Enterprises Account' : 'Sign In to SP Enterprises'}
        </h1>

        {isRegister && (
          <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-lg text-xs font-bold">
            <button
              type="button"
              onClick={() => setRole('CUSTOMER')}
              className={`py-2 rounded-md ${role === 'CUSTOMER' ? 'bg-white shadow' : ''}`}
            >
              Buyer / Customer
            </button>
            <button
              type="button"
              onClick={() => setRole('SELLER')}
              className={`py-2 rounded-md ${role === 'SELLER' ? 'bg-white shadow' : ''}`}
            >
              Seller / Manufacturer
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-sm">
          {isRegister && (
            <input
              required
              placeholder="Full Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border rounded-lg px-3 py-2"
            />
          )}
          <input
            required
            type="email"
            placeholder="Email Address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full border rounded-lg px-3 py-2"
          />
          <input
            required
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full border rounded-lg px-3 py-2"
          />

          {isRegister && role === 'SELLER' && (
            <>
              <input
                required
                placeholder="Company / Factory Name"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                className="w-full border rounded-lg px-3 py-2"
              />
              <select
                value={form.businessType}
                onChange={(e) => setForm({ ...form, businessType: e.target.value })}
                className="w-full border rounded-lg px-3 py-2"
              >
                <option>Manufacturer</option>
                <option>Wholesaler</option>
                <option>Exporter</option>
                <option>Distributor</option>
              </select>
              <input
                placeholder="GSTIN / Tax Registration ID"
                value={form.gstOrTaxId}
                onChange={(e) => setForm({ ...form, gstOrTaxId: e.target.value })}
                className="w-full border rounded-lg px-3 py-2"
              />
            </>
          )}

          <button type="submit" className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2.5 rounded-lg">
            {isRegister ? 'Register Account' : 'Sign In'}
          </button>
        </form>

        <button
          onClick={() => setIsRegister(!isRegister)}
          className="w-full text-center text-xs text-blue-700 font-semibold hover:underline"
        >
          {isRegister ? 'Already have an account? Sign In' : 'New to SP Enterprises? Create Account'}
        </button>
      </div>
    </div>
  );
}