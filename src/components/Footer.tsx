import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 text-sm border-t border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="text-white font-bold text-lg mb-3">SP ENTERPRISES</h3>
          <p className="text-xs leading-relaxed">
            Next-generation hybrid B2C e-commerce & B2B global sourcing marketplace connecting manufacturers,
            wholesalers, and retail buyers across 140+ countries.
          </p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">B2B Sourcing</h4>
          <ul className="space-y-2 text-xs">
            <li><Link href="/rfq" className="hover:text-white">Post Request for Quotation (RFQ)</Link></li>
            <li><Link href="/suppliers" className="hover:text-white">Verified Suppliers Directory</Link></li>
            <li><Link href="/suppliers?type=Manufacturer" className="hover:text-white">Manufacturers Hub</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Seller & Partner Hub</h4>
          <ul className="space-y-2 text-xs">
            <li><Link href="/auth/login?role=SELLER" className="hover:text-white">Sell on SP Enterprises</Link></li>
            <li><Link href="/dashboard/seller" className="hover:text-white">Bulk CSV/Excel Catalog Upload</Link></li>
            <li><Link href="/dashboard/admin" className="hover:text-white">Platform Administration</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Trust & Security</h4>
          <ul className="space-y-2 text-xs">
            <li>Trade Assurance & Escrow Protection</li>
            <li>PCI-DSS Encrypted Payments</li>
            <li>Domestic & International Customs Logistics</li>
          </ul>
        </div>
      </div>
    </footer>
  );
}