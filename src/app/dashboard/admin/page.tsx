import { prisma } from '@/lib/prisma';
import { ShieldAlert, TrendingUp, Users, Percent } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function SuperAdminDashboard() {
  const [userCount, productCount, orders, sellers] = await Promise.all([
    prisma.user.count(),
    prisma.product.count(),
    prisma.order.findMany({ orderBy: { createdAt: 'desc' }, take: 10 }),
    prisma.sellerProfile.findMany({ include: { user: true } }),
  ]);

  const totalGMV = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalCommission = orders.reduce((sum, o) => sum + o.platformFee, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <h1 className="text-2xl font-extrabold flex items-center gap-2">
        <ShieldAlert className="w-6 h-6 text-emerald-600" /> SP ENTERPRISES — Super Admin Governance Panel
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-xl border">
          <div className="text-xs text-slate-500 flex items-center gap-1">
            <TrendingUp className="w-4 h-4 text-emerald-600" /> Gross Merchandise Value
          </div>
          <div className="text-2xl font-black mt-1">₹{totalGMV.toLocaleString()}</div>
        </div>
        <div className="bg-white p-5 rounded-xl border">
          <div className="text-xs text-slate-500 flex items-center gap-1">
            <Percent className="w-4 h-4 text-amber-600" /> Platform Commission Earned
          </div>
          <div className="text-2xl font-black mt-1">₹{totalCommission.toLocaleString()}</div>
        </div>
        <div className="bg-white p-5 rounded-xl border">
          <div className="text-xs text-slate-500 flex items-center gap-1">
            <Users className="w-4 h-4 text-blue-600" /> Registered Buyers & Sellers
          </div>
          <div className="text-2xl font-black mt-1">{userCount}</div>
        </div>
        <div className="bg-white p-5 rounded-xl border">
          <div className="text-xs text-slate-500">Active SKUs in Catalog</div>
          <div className="text-2xl font-black mt-1">{productCount}</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border overflow-x-auto">
        <div className="p-4 border-b font-bold">Seller Commission & Verification Control</div>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-xs uppercase text-slate-600">
            <tr>
              <th className="p-3">Company Name</th>
              <th className="p-3">Type</th>
              <th className="p-3">GST / Tax ID</th>
              <th className="p-3">Commission %</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {sellers.map((s) => (
              <tr key={s.id}>
                <td className="p-3 font-bold">{s.companyName}</td>
                <td className="p-3">{s.businessType}</td>
                <td className="p-3 font-mono text-xs">{s.gstOrTaxId || 'Pending'}</td>
                <td className="p-3 font-semibold text-blue-700">{s.commissionRate}%</td>
                <td className="p-3">
                  <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-0.5 rounded">
                    {s.isVerifiedBadge ? 'Verified' : 'Active'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}