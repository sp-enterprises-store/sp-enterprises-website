'use client';

import React, { useEffect, useState } from 'react';
import { Upload, Plus, Trash2, PackageCheck } from 'lucide-react';

export default function SellerDashboard() {
  const [products, setProducts] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [bulkResult, setBulkResult] = useState<string | null>(null);
  const [newProd, setNewProd] = useState({
    title: '',
    sku: '',
    retailPrice: '',
    stock: '100',
    moq: '10',
    images: '',
    description: '',
    categoryId: '',
  });

  const loadProducts = () => {
    fetch('/api/products?limit=50')
      .then((r) => r.json())
      .then((d) => setProducts(d.products || []));
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleBulkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setBulkResult(null);

    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch('/api/products/bulk-upload', { method: 'POST', body: formData });
    const data = await res.json();
    setUploading(false);
    setBulkResult(data.message || data.error);
    loadProducts();
  };

  const createProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...newProd,
        images: newProd.images.split(',').map((s) => s.trim()).filter(Boolean),
      }),
    });
    if (res.ok) {
      setNewProd({ title: '', sku: '', retailPrice: '', stock: '100', moq: '10', images: '', description: '', categoryId: '' });
      loadProducts();
    }
  };

  const deleteProduct = async (id: string) => {
    await fetch(`/api/products?id=${id}`, { method: 'DELETE' });
    loadProducts();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <PackageCheck className="w-6 h-6 text-blue-600" /> Seller & Supplier Command Center
        </h1>

        <label className="cursor-pointer bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2.5 rounded-xl text-sm flex items-center gap-2">
          <Upload className="w-4 h-4" />
          {uploading ? 'Importing Batch...' : 'Bulk Import Excel/CSV (Up to 5,000 Products)'}
          <input type="file" accept=".csv,.xlsx,.xls" onChange={handleBulkUpload} className="hidden" />
        </label>
      </div>

      {bulkResult && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 p-4 rounded-xl text-sm font-semibold">
          {bulkResult}
        </div>
      )}

      <form onSubmit={createProduct} className="bg-white p-6 rounded-xl border space-y-4">
        <h2 className="font-bold text-lg flex items-center gap-2">
          <Plus className="w-5 h-5" /> Add Single Product (B2C + B2B Tiered)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-sm">
          <input
            required
            placeholder="Product Title"
            value={newProd.title}
            onChange={(e) => setNewProd({ ...newProd, title: e.target.value })}
            className="border rounded-lg px-3 py-2"
          />
          <input
            required
            placeholder="SKU Code"
            value={newProd.sku}
            onChange={(e) => setNewProd({ ...newProd, sku: e.target.value })}
            className="border rounded-lg px-3 py-2"
          />
          <input
            required
            type="number"
            placeholder="Retail Price (INR)"
            value={newProd.retailPrice}
            onChange={(e) => setNewProd({ ...newProd, retailPrice: e.target.value })}
            className="border rounded-lg px-3 py-2"
          />
          <input
            required
            type="number"
            placeholder="Stock Quantity"
            value={newProd.stock}
            onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })}
            className="border rounded-lg px-3 py-2"
          />
          <input
            required
            type="number"
            placeholder="B2B MOQ"
            value={newProd.moq}
            onChange={(e) => setNewProd({ ...newProd, moq: e.target.value })}
            className="border rounded-lg px-3 py-2"
          />
          <input
            placeholder="Category ID (Optional)"
            value={newProd.categoryId}
            onChange={(e) => setNewProd({ ...newProd, categoryId: e.target.value })}
            className="border rounded-lg px-3 py-2"
          />
          <input
            placeholder="Multiple Image URLs (comma-separated)"
            value={newProd.images}
            onChange={(e) => setNewProd({ ...newProd, images: e.target.value })}
            className="border rounded-lg px-3 py-2 md:col-span-2"
          />
        </div>
        <textarea
          required
          placeholder="Product Technical Description"
          value={newProd.description}
          onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
          className="w-full border rounded-lg px-3 py-2 text-sm"
        />
        <button type="submit" className="bg-slate-900 text-white font-bold px-6 py-2.5 rounded-lg text-sm">
          Publish Product
        </button>
      </form>

      <div className="bg-white rounded-xl border overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-xs uppercase text-slate-600">
            <tr>
              <th className="p-3">SKU</th>
              <th className="p-3">Product</th>
              <th className="p-3">Retail Price</th>
              <th className="p-3">MOQ</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="p-3 font-mono text-xs">{p.sku}</td>
                <td className="p-3 font-semibold">{p.title}</td>
                <td className="p-3">₹{p.retailPrice}</td>
                <td className="p-3">{p.moq}</td>
                <td className="p-3 font-bold">{p.stock}</td>
                <td className="p-3">
                  <button onClick={() => deleteProduct(p.id)} className="text-rose-600 hover:underline flex items-center gap-1">
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}