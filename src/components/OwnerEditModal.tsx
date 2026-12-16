'use client';

import React, { useState } from 'react';
import { X, Upload, LogOut } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export default function OwnerEditModal() {
  const {
    isOwnerModalOpen,
    setIsOwnerModalOpen,
    isOwnerLoggedIn,
    loginOwner,
    logoutOwner,
    settings,
    updateSettings,
  } = useStore();

  const [ownerId, setOwnerId] = useState('admin@spestore.com');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [savedMsg, setSavedMsg] = useState(false);

  if (!isOwnerModalOpen) return null;

  const onLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginOwner(ownerId, password)) {
      setErrorMsg('');
      setPassword('');
    } else {
      setErrorMsg('Invalid Owner ID or Password.');
    }
  };

  const onLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateSettings({ logoUrl: reader.result });
        setSavedMsg(true);
        setTimeout(() => setSavedMsg(false), 2000);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-8">
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
          <h2 className="font-bold text-sm">
            {isOwnerLoggedIn ? 'Website Edit Panel (Owner)' : 'Owner Login'}
          </h2>
          <button
            type="button"
            onClick={() => setIsOwnerModalOpen(false)}
            className="p-1.5 rounded-lg hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!isOwnerLoggedIn ? (
          <form onSubmit={onLogin} className="p-5 space-y-3.5">
            {errorMsg && (
              <p className="p-2.5 rounded-lg bg-red-50 text-red-700 text-xs font-semibold">
                {errorMsg}
              </p>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Owner ID</label>
              <input
                type="text"
                value={ownerId}
                onChange={(e) => setOwnerId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold"
            >
              Login to Edit
            </button>
          </form>
        ) : (
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-700">Logged in as Owner</span>
              <button
                type="button"
                onClick={logoutOwner}
                className="text-xs font-bold text-red-600 inline-flex items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" /> Logout
              </button>
            </div>

            {savedMsg && (
              <p className="p-2 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold">
                Updated!
              </p>
            )}

            {/* Logo Change */}
            <div className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {settings.logoUrl ? (
                  <img
                    src={settings.logoUrl}
                    alt="Logo"
                    className="h-10 w-auto object-contain rounded border p-1"
                  />
                ) : (
                  <span className="text-xs font-bold text-slate-500">Default Logo</span>
                )}
                <span className="text-xs font-bold text-slate-800">Change Logo</span>
              </div>
              <label className="cursor-pointer px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" /> Upload
                <input type="file" accept="image/*" onChange={onLogoUpload} className="hidden" />
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Website / Store Name
              </label>
              <input
                type="text"
                value={settings.siteName}
                onChange={(e) => updateSettings({ siteName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">UPI ID</label>
              <input
                type="text"
                value={settings.upiId}
                onChange={(e) => updateSettings({ upiId: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Bank Details
              </label>
              <input
                type="text"
                value={settings.bankDetails}
                onChange={(e) => updateSettings({ bankDetails: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}