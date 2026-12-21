'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Phone,
  MessageCircle,
  ShoppingCart,
  ShieldCheck,
  PlayCircle,
  CheckCircle2,
  Star,
  FileText,
} from 'lucide-react';
import { formatPrice } from '@/lib/currency-i18n';
import { loadCatalogProducts, saveCatalogProducts } from '@/lib/spe-store';
import { ProductReview, SpeProduct, toProductSlug } from '@/data/spe-catalog';
import { SpBrandHeaderLogo } from '@/components/SpBrandLogo';

const PHONE_DISPLAY = '+91 8290974829';
const PHONE_TEL = 'tel:+918290974829';
const WHATSAPP_NUMBER = '918290974829';

function toEmbedVideoUrl(url: string): string {
  const clean = url.trim();
  const ytMatch = clean.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/
  );
  if (ytMatch && ytMatch[1]) {
    return `https://www.youtube.com/embed/${ytMatch[1]}`;
  }
  return clean;
}

function isDirectVideoFile(url: string): boolean {
  const clean = url.trim();
  return clean.startsWith('data:video/') || /\.(mp4|webm|ogg)(\?.*)?$/i.test(clean);
}

export default function ProductDetailClient({ slugOrId }: { slugOrId: string }) {
  const cleanParam = decodeURIComponent(slugOrId || '').trim().toLowerCase();

  const [allProducts, setAllProducts] = useState<SpeProduct[]>([]);
 const [product, setProduct] = useState<
  (SpeProduct & {
    descriptionBlocks?: Array<{ id: string; type: 'text' | 'image'; content: string; caption?: string }>;
variants?: Array<{ name: string; price: number; mrp?: number }>;
  }) 
  | null
>(null);
  const [activeMedia, setActiveMedia] = useState<{ type: 'image' | 'video'; url: string }>({
    type: 'image',
    url: '',
  });
  const [activeTab, setActiveTab] = useState<'description' | 'reviews' | 'shipping'>('description');
  const [addedNotice, setAddedNotice] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<string>('');
  const [reviewerName, setReviewerName] = useState('');
  const [reviewerRating, setReviewerRating] = useState<number>(5);
  const [reviewerComment, setReviewerComment] = useState('');

  useEffect(() => {
    const syncCartCount = () => {
      try {
        const raw = localStorage.getItem('spe_cart_v1');
        const list: Array<{ product: SpeProduct; qty: number }> = raw ? JSON.parse(raw) : [];
        setCartCount(list.reduce((s, i) => s + i.qty, 0));
      } catch {
        // ignore
      }
    };

    const list = loadCatalogProducts();
    setAllProducts(list);

    const found =
      list.find((p) => (p.slug || toProductSlug(p.title)).toLowerCase() === cleanParam) ||
      list.find((p) => p.id.toLowerCase() === cleanParam) ||
      list.find((p) => toProductSlug(p.title) === cleanParam) ||
      list[0] ||
      null;

    setProduct(found);
    if (found) {
      setActiveMedia({ type: 'image', url: found.image });
    }
    syncCartCount();

    window.addEventListener('storage', syncCartCount);
    window.addEventListener('focus', syncCartCount);
    return () => {
      window.removeEventListener('storage', syncCartCount);
      window.removeEventListener('focus', syncCartCount);
    };
  }, [cleanParam]);

  const handleAddToCart = (item: SpeProduct) => {
    try {
      const extItem = item as SpeProduct & { variants?: Array<{ name: string; price: number; mrp?: number }>; variantLabel?: string };
      const activeVar = selectedVariant ? extItem.variants?.find((v) => v.name === selectedVariant) : undefined;
      const cartProduct = item;
      const raw = localStorage.getItem('spe_cart_v1');
      const existing: Array<{ product: SpeProduct & { variantName?: string }; qty: number }> = raw ? JSON.parse(raw) : [];
      const itemVarKey = (cartProduct as { variantName?: string }).variantName || '';
      const idx = existing.findIndex((c) => c.product.id === item.id && (c.product.variantName || '') === itemVarKey);
      if (idx >= 0) { existing[idx].qty += 1; } else { existing.push({ product: cartProduct, qty: 1 }); }
      localStorage.setItem('spe_cart_v1', JSON.stringify(existing));
      setCartCount(existing.reduce((s, i) => s + i.qty, 0));
      setAddedNotice(true);
      setTimeout(() => setAddedNotice(false), 2400);
    } catch {
      // ignore
    }
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !reviewerName.trim() || !reviewerComment.trim()) return;

    const newReview: ProductReview = {
      id: `rev-${Date.now()}`,
      author: reviewerName.trim(),
      rating: reviewerRating,
      comment: reviewerComment.trim(),
      date: new Date().toLocaleDateString('en-IN'),
    };

    const updatedProduct: SpeProduct = {
      ...product,
      reviews: [newReview, ...(product.reviews || [])],
    };

    const updatedList = allProducts.map((p) =>
      p.id === updatedProduct.id ? updatedProduct : p
    );

    setProduct(updatedProduct);
    setAllProducts(updatedList);
    saveCatalogProducts(updatedList);
    setReviewerName('');
    setReviewerRating(5);
    setReviewerComment('');
  };

  if (!product) {
    return (
      <div className="min-h-screen bg-white p-10 text-center">
        <p className="text-sm font-bold">Loading product on spestore.com...</p>
      </div>
    );
  }

  const reviewsList = product.reviews || [];
  const galleryList =
    product.gallery && product.gallery.length > 0 ? product.gallery : [product.image];
  const showcaseList =
    product.showcaseImages && product.showcaseImages.length > 0
      ? product.showcaseImages
      : galleryList;
  const videoList = (product.videos || []).filter((v) => v && v.trim().length > 0);
  const relatedList = allProducts.filter((p) => p.id !== product.id).slice(0, 3);
  const ext = product as SpeProduct & {
    unit?: string;
    warranty?: string;
    productionCapacity?: string;
    deliveryTime?: string;
    brochureName?: string;
  };

  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hello spestore.com (SP ENTERPRISES),\nI want Best Quote / Order for India delivery:\nProduct: ${product.title}\nCode/Model: ${product.model}\nMOQ:${product.moq}\nPrice: ${formatPrice( product.priceINR, 'INR' )} per${ext.unit || 'Piece'} (Inc. All Taxes & With GST Input Credit)`
  )}`;

  return (
    <div className="min-h-screen bg-white text-[#1E293B]">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          <Link href="/">
            <SpBrandHeaderLogo darkText compact />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-bold tracking-wider text-[#1E293B] uppercase">
            <Link href="/" className="hover:text-[#0099FF]">HOME</Link>
            <Link href="/#about" className="hover:text-[#0099FF]">ABOUT US</Link>
            <Link href="/#about" className="hover:text-[#0099FF]">WHY US</Link>
            <Link href="/#about" className="hover:text-[#0099FF]">FAQS</Link>
            <Link href="/" className="text-[#0099FF]">SHOP</Link>
            <Link href="/#contact" className="hover:text-[#0099FF]">CONTACT US</Link>
          </nav>

          <div className="flex items-center gap-4 text-xs font-bold">
            <Link href="/" className="hover:text-[#0099FF] uppercase">
              LOGIN / REGISTER
            </Link>
            <Link
              href="/?openCart=1"
              className="relative inline-flex items-center gap-1.5 bg-[#071426] text-[#E5C16C] px-3.5 py-2 rounded-sm font-extrabold"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Cart</span>
              <span className="bg-[#0099FF] text-white text-[11px] font-black px-1.5 py-0.2 rounded-full">
                {cartCount}
              </span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-gray-200">
          <div className="lg:col-span-6 space-y-3">
            <div className="relative aspect-[4/3] bg-[#F8FAFC] border border-gray-200 rounded-sm overflow-hidden flex items-center justify-center">
              <span className="absolute top-3 left-3 z-10 bg-[#0099FF] text-white text-xs font-extrabold px-2.5 py-1 rounded-full">
                -{product.discountPercent}%
              </span>

              {activeMedia.type === 'video' ? (
                isDirectVideoFile(activeMedia.url) ? (
                  <video
                    src={activeMedia.url}
                    controls
                    className="w-full h-full object-contain bg-black"
                  />
                ) : (
                  <iframe
                    src={toEmbedVideoUrl(activeMedia.url)}
                    title={product.title}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                )
              ) : (
                <img
                  src={activeMedia.url || product.image}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {galleryList.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl.slice(0, 25)}-${idx}`}
                  type="button"
                  onClick={() => setActiveMedia({ type: 'image', url: imgUrl })}
                  className={`w-16 h-16 rounded-sm overflow-hidden border ${
                    activeMedia.type === 'image' && activeMedia.url === imgUrl
                      ? 'border-[#0099FF] ring-2 ring-[#0099FF]/30'
                      : 'border-gray-200'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${product.title} ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}

              {videoList.map((vidUrl, vIdx) => (
                <button
                  key={`${vidUrl.slice(0, 25)}-${vIdx}`}
                  type="button"
                  onClick={() => setActiveMedia({ type: 'video', url: vidUrl })}
                  className={`px-3 h-16 rounded-sm border flex items-center gap-1.5 text-xs font-bold ${
                    activeMedia.type === 'video' && activeMedia.url === vidUrl
                      ? 'border-[#0099FF] bg-blue-50 text-[#0099FF]'
                      : 'border-gray-200 bg-gray-50 text-gray-700'
                  }`}
                >
                  <PlayCircle className="w-4 h-4 shrink-0" />
                  <span>Video {vIdx + 1}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="text-xs font-bold text-[#0099FF] uppercase tracking-wider">
              {product.category} • Code / Model: {product.model}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] leading-snug">
              {product.title}
            </h1>

            <div className="pt-1">
              <div className="flex items-baseline gap-3">
                <span className="text-sm text-gray-400 line-through">
                  {formatPrice(product.originalPriceINR, 'INR')}
                </span>
                <span className="text-2xl sm:text-3xl font-black text-[#0099FF]">
                  {formatPrice(product.priceINR, 'INR')}
                </span>
                <span className="text-xs font-bold text-gray-600">
                  / {ext.unit || 'Piece'}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                (Inc. All Taxes And With GST Input Credit) • {ext.deliveryTime || product.importDays} • MOQ: {product.moq}
              </p>
            </div>
          {Array.isArray(product.variants) && product.variants.length > 0 && (
  <div className="space-y-2 my-4">
    <div className="flex items-center gap-3">
      <label className="text-sm font-semibold text-gray-800 whitespace-nowrap">
        {product.variantLabel || 'Option'}:
      </label>
      <select
        value={selectedVariant}
        onChange={(e) => setSelectedVariant(e.target.value)}
        className="flex-1 max-w-xs border border-gray-300 rounded-full px-4 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-black"
      >
        <option value="">Choose an option</option>
<div>
                  <label className="block text-xs font-bold mb-1">Your Review *</label>
                  <textarea
                    rows={3}
                    required
                    value={reviewerComment}
                    onChange={(e) => setReviewerComment(e.target.value)}
                    placeholder="Share your experience with this product..."
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-sm bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="bg-[#0099FF] hover:bg-[#007ACC] text-white text-xs sm:text-sm font-extrabold px-5 py-2.5 rounded-sm"
                >
                  Submit Review
                </button>
              </form>
            </div>
          )}

          {activeTab === 'shipping' && (
            <div className="py-8 space-y-2 text-sm text-gray-700">
              <p className="font-bold text-[#0F172A] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#0099FF]" />
                Delivery Across India Only • {ext.deliveryTime || product.importDays} • MOQ: {product.moq}
              </p>
              <p>
                Dispatched across India with proper GST tax invoice &amp; input credit support from
                spestore.com (SP ENTERPRISES).
              </p>
            </div>
          )}
        </div>

        <section className="mt-12 pt-8 border-t border-gray-200">
          <div className="text-center mb-6">
            <p className="text-xs text-gray-500">Products</p>
            <h2 className="text-2xl font-extrabold text-[#0F172A] relative inline-block pb-2">
              Related Products
              <span className="block w-10 h-1 bg-[#0099FF] mx-auto mt-1" />
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {relatedList.map((rel) => {
              const relSlug = rel.slug || toProductSlug(rel.title);
              return (
                <div
                  key={rel.id}
                  className="bg-white border border-gray-200 rounded-sm p-4 flex flex-col justify-between"
                >
                  <div>
                    <a
                      href={`/products/${encodeURIComponent(relSlug)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative aspect-[4/3] bg-[#F8FAFC] rounded-sm overflow-hidden mb-3 block"
                    >
                      <span className="absolute top-2.5 left-2.5 bg-[#0099FF] text-white text-[11px] font-extrabold px-2.5 py-0.5 rounded-full">
                        -{rel.discountPercent}%
                      </span>
                      <img
                        src={rel.image}
                        alt={rel.title}
                        className="w-full h-full object-cover"
                      />
                    </a>
                    <a
                      href={`/products/${encodeURIComponent(relSlug)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-sm text-[#0F172A] hover:text-[#0099FF] line-clamp-2"
                    >
                      {rel.title}
                    </a>
                    <p className="text-[11px] text-gray-400 mt-1">{rel.category}</p>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-xs text-gray-400 line-through">
                        {formatPrice(rel.originalPriceINR, 'INR')}
                      </span>
                      <span className="text-sm font-extrabold text-[#0099FF]">
                        {formatPrice(rel.priceINR, 'INR')}
                      </span>
                    </div>
                  </div>

                  <a
                    href={`/products/${encodeURIComponent(relSlug)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 block text-center bg-gray-100 hover:bg-[#0099FF] hover:text-white text-gray-800 text-xs font-extrabold uppercase py-2.5 rounded-sm transition"
                  >
                    VIEW PRODUCT
                  </a>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}