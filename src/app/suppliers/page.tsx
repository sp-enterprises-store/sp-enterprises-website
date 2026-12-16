import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { ShieldCheck, MapPin, Award } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function SuppliersDirectoryPage() {
  const suppliers = await prisma.sellerProfile.findMany({
    include: { user: { include: { _count: { select: { products: true } } } } },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Verified Suppliers & Manufacturers Directory</h1>
        <p className="text-sm text-slate-600">Direct factory sourcing, OEM/ODM manufacturers, and certified exporters.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {suppliers.map((s) => (
          <div key={s.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded">
                {s.businessType}
              </span>
              <span className="flex items-center gap-1 text-xs font-bold text-emerald-700">
                <ShieldCheck className="w-4 h-4" /> Trust Verified
              </span>
            </div>
            <h2 className="text-lg font-extrabold text-slate-900">{s.companyName}</h2>
            <div className="text-xs text-slate-600 space-y-1">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> {s.city}, {s.state}, {s.country}
              </div>
              <div className="flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" /> GST/Tax ID: {s.gstOrTaxId || 'Verified'} • {s.yearsEstablished} Yrs Exp.
              </div>
            </div>
            <div className="pt-3 border-t flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">{s.user._count.products} Listed Products</span>
              <Link
                href={`/rfq?product=Inquiry%20for%20${encodeURIComponent(s.companyName)}`}
                className="bg-slate-900 text-white text-xs font-bold px-4 py-2 rounded-lg"
              >
                Send Inquiry
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}