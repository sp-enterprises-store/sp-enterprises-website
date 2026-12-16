'use client';

import React, { useEffect, useState } from 'react';
import { Package, Truck, RotateCcw } from 'lucide-react';

export default function CustomerDashboard() {
  const [orders, setOrders] = useState<any[]>([]);

  const loadOrders = () => {
    fetch('/api/orders')
      .then((r) => r.json())
      .then((d) => setOrders(d.orders || []));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const requestReturn = async (orderId: string) => {
    const reason = prompt('Enter reason for return / refund:');
    if (!reason) return;
    await fetch('/api/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, status: 'RETURN_REQUESTED', returnReason: reason }),
    });
    loadOrders();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-2xl font-extrabold flex items-center gap-2">
        <Package className="w-6 h-6 text-amber-500" /> Customer & B2B Buyer Dashboard
      </h1>

      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="bg-white p-5 rounded-xl border space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
              <div>
                <span className="font-mono font-bold text-sm">Order #{order.orderNumber}</span>
                <span className="ml-3 text-xs bg-slate-100 px-2 py-0.5 rounded font-semibold">{order.orderType}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded">
                  {order.status}
                </span>
                <span className="font-extrabold">₹{order.totalAmount.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between text-xs text-slate-600 gap-4">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-blue-600" />
                <span>
                  Carrier: <strong>{order.carrier}</strong> | Tracking AWB: <strong>{order.trackingNumber}</strong>
                </span>
              </div>
              {order.status !== 'RETURN_REQUESTED' && order.status !== 'REFUNDED' && (
                <button
                  onClick={() => requestReturn(order.id)}
                  className="text-rose-600 hover:underline font-semibold flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Request Return / Refund
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}