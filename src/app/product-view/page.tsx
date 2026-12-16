'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Phone,
  MessageCircle,
  ShoppingCart,
  ShieldCheck,
  PlayCircle,
  CheckCircle2,
  Star,
} from 'lucide-react';
import { formatPrice } from '@/lib/currency-i18n';
import { loadCatalogProducts, saveCatalogProducts } from '@/lib/spe-store';
import { ProductReview, SpeProduct } from '@/data/spe-catalog';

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
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(url.trim());
}

function ProductDetailContent() {
  const searchParams = useSearchParams();
  const productId = searchParams.get('id') || '';

  const [allProducts, setAllProducts] = useState<SpeProduct[]>([]);
  const [product, setProduct] = useState<SpeProduct | null>(null);
  const [activeMedia, setActiveMedia] = useState<{ type: 'image' | 'video'; url: string }>({
    type: 'image',
    url: '',
  });
  const [activeTab, setActiveTab] = useState<'description' | 'reviews' | 'shipping'>('description');
  const [addedNotice, setAddedNotice] = useState(false);

  // Review Form State
  const [reviewerName, setReviewerName] = useState('');
  const [reviewerRating, setReviewerRating] = useState<number>(5);
  const [reviewerComment, setReviewerComment] = useState('');

  useEffect(() => {
    const list = loadCatalogProducts();
    setAllProducts(list);
    const found =
      list.find((p) => p.id === productId) ||
      list.find((p) => p.sku.toLowerCase() === productId.toLowerCase()) ||
      list[0] ||
      null;
    setProduct(found);
    if (found) {
      setActiveMedia({ type: 'image', url: found.image });
    }
  }, [productId]);

  const handleAddToCart = (item: SpeProduct) => {
    try {
      const raw = localStorage.getItem('spe_cart_v1');
      const existing: Array<{ product: SpeProduct; qty: number }> = raw ? JSON.parse(raw) : [];
      const idx = existing.findIndex((c) => c.product.id === item.id);
      if (idx >= 0) {
        existing[idx].qty += 1;
      } else {
        existing.push({ product: item, qty: 1 });
      }
      localStorage.setItem('spe_cart_v1', JSON.stringify(existing));
      setAddedNotice(true);
      setTimeout(() => setAddedNotice(false), 2200);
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
  const videoList = (product.videos || []).filter((v) => v && v.trim().length > 0);
  const relatedList = allProducts.filter((p) => p.id !== product.id).slice(0, 3);

  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hello spestore.com (SP ENTERPRISES),\nI want details / order for India delivery:\nProduct: ${product.title}\nModel: ${product.model}\nPrice: ${formatPrice(
      product.priceINR,
      'INR'
    )} (Inc. All Taxes & With GST Input Credit)`
  )}`;

  return (
    <div className="min-h-screen bg-white text-[#1E293B]">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="text-2xl sm:text-3xl font-black tracking-tight text-[#0099FF]">
              spestore.com
            </span>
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
              href="/"
              className="inline-flex items-center gap-1.5 bg-[#0099FF] text-white px-3 py-1.5 rounded-sm"
            >
              <ShoppingCart className="w-4 h-4" /> Home &amp; Cart
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-gray-200">
          {/* Left Photo + Video Gallery */}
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
                  key={`${imgUrl}-${idx}`}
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
                  key={`${vidUrl}-${vIdx}`}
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

          {/* Right Product Info, Price & Actions */}
          <div className="lg:col-span-6 space-y-4">
            <div className="text-xs font-bold text-[#0099FF] uppercase tracking-wider">
              {product.category} • Model: {product.model}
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
              </div>
              <p className="text-xs text-gray-500 mt-1">
                (Inc. All Taxes And With GST Input Credit) • Delivery Across India Only
              </p>
            </div>

            <p className="text-sm text-gray-700 leading-relaxed">
              {product.description}
            </p>

            <ul className="space-y-1.5 text-xs sm:text-sm text-gray-700">
              {product.features.map((feat) => (
                <li key={feat} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0099FF] shrink-0" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => handleAddToCart(product)}
                className="bg-[#0099FF] hover:bg-[#007ACC] text-white text-xs sm:text-sm font-extrabold uppercase px-6 py-3 rounded-sm transition"
              >
                {addedNotice ? 'Added to Cart! Check Home Cart' : 'Add to Cart'}
              </button>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#25D366] hover:bg-[#1EBE5D] text-[#0B1626] text-xs sm:text-sm font-extrabold px-5 py-3 rounded-sm inline-flex items-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp ({PHONE_DISPLAY})
              </a>

              <a
                href={PHONE_TEL}
                className="bg-gray-900 hover:bg-gray-800 text-white text-xs sm:text-sm font-bold px-4 py-3 rounded-sm inline-flex items-center gap-1.5"
              >
                <Phone className="w-4 h-4 text-[#FFB800]" /> {PHONE_DISPLAY}
              </a>
            </div>
          </div>
        </div>

        {/* Tabs: DESCRIPTION | REVIEWS | SHIPPING & DELIVERY */}
        <div className="mt-8">
          <div className="flex justify-center gap-8 border-b border-gray-200 text-xs sm:text-sm font-extrabold uppercase tracking-wider">
            <button
              type="button"
              onClick={() => setActiveTab('description')}
              className={`pb-3 border-b-2 transition ${
                activeTab === 'description'
                  ? 'border-[#0099FF] text-[#0F172A]'
                  : 'border-transparent text-gray-500 hover:text-[#0F172A]'
              }`}
            >
              DESCRIPTION
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reviews')}
              className={`pb-3 border-b-2 transition ${
                activeTab === 'reviews'
                  ? 'border-[#0099FF] text-[#0F172A]'
                  : 'border-transparent text-gray-500 hover:text-[#0F172A]'
              }`}
            >
              REVIEWS ({reviewsList.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('shipping')}
              className={`pb-3 border-b-2 transition ${
                activeTab === 'shipping'
                  ? 'border-[#0099FF] text-[#0F172A]'
                  : 'border-transparent text-gray-500 hover:text-[#0F172A]'
              }`}
            >
              SHIPPING &amp; DELIVERY
            </button>
          </div>

          {activeTab === 'description' && (
            <div className="py-8 space-y-8">
              <div className="max-w-4xl space-y-2">
                <h2 className="text-lg font-extrabold text-[#0F172A]">
                  {product.title} — Overview
                </h2>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {product.description}
                </p>
              </div>

              {videoList.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-base font-extrabold text-[#0F172A]">
                    Product Videos
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {videoList.map((vid, idx) => (
                      <div
                        key={`${vid}-${idx}`}
                        className="aspect-video border border-gray-200 rounded-sm overflow-hidden bg-black"
                      >
                        {isDirectVideoFile(vid) ? (
                          <video src={vid} controls className="w-full h-full object-contain" />
                        ) : (
                          <iframe
                            src={toEmbedVideoUrl(vid)}
                            title={`${product.title} video ${idx + 1}`}
                            className="w-full h-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="border-t border-gray-200 divide-y divide-gray-200 text-xs sm:text-sm">
                {Object.entries(product.specs).map(([sectionName, sectionValue]) => (
                  <div
                    key={sectionName}
                    className="grid grid-cols-1 md:grid-cols-12 py-5 gap-3"
                  >
                    <div className="md:col-span-4 font-bold text-[#0F172A]">
                      {sectionName}
                    </div>
                    <div className="md:col-span-8 text-gray-700 whitespace-pre-line leading-relaxed">
                      {sectionValue}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-6 space-y-4">
                <h3 className="text-base font-extrabold text-[#0F172A]">
                  Customer Reviews ({reviewsList.length})
                </h3>

                {reviewsList.length === 0 ? (
                  <p className="text-sm text-gray-600">
                    No reviews yet for <strong>{product.title}</strong>. Write the first review on the right.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {reviewsList.map((rev) => (
                      <div
                        key={rev.id}
                        className="border border-gray-200 rounded-sm p-4 bg-[#F8FAFC] space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm text-[#0F172A]">{rev.author}</span>
                          <span className="text-xs text-gray-500">{rev.date}</span>
                        </div>
                        <div className="flex items-center gap-1 text-[#FFB800]">
                          {Array.from({ length: rev.rating }).map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-[#FFB800]" />
                          ))}
                        </div>
                        <p className="text-sm text-gray-700 leading-relaxed">{rev.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <form
                onSubmit={handleAddReview}
                className="lg:col-span-6 bg-[#F8FAFC] border border-gray-200 rounded-sm p-5 space-y-3 h-fit"
              >
                <h3 className="text-base font-extrabold text-[#0F172A]">
                  Write a Review
                </h3>

                <div>
                  <label className="block text-xs font-bold mb-1">Your Name *</label>
                  <input
                    type="text"
                    required
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-sm bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">Rating (1 to 5 Stars)</label>
                  <select
                    value={reviewerRating}
                    onChange={(e) => setReviewerRating(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-sm bg-white"
                  >
                    <option value={5}>5 Stars — Excellent</option>
                    <option value={4}>4 Stars — Very Good</option>
                    <option value={3}>3 Stars — Good</option>
                    <option value={2}>2 Stars — Fair</option>
                    <option value={1}>1 Star — Poor</option>
                  </select>
                </div>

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
                Delivery Across India Only • {product.moq}
              </p>
              <p>
                Dispatched across India with proper GST tax invoice &amp; input credit support from
                spestore.com (SP ENTERPRISES).
              </p>
            </div>
          )}
        </div>

        {/* Related Products */}
        <section className="mt-12 pt-8 border-t border-gray-200">
          <div className="text-center mb-6">
            <p className="text-xs text-gray-500">Products</p>
            <h2 className="text-2xl font-extrabold text-[#0F172A] relative inline-block pb-2">
              Related Products
              <span className="block w-10 h-1 bg-[#0099FF] mx-auto mt-1" />
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {relatedList.map((rel) => (
              <div
                key={rel.id}
                className="bg-white border border-gray-200 rounded-sm p-4 flex flex-col justify-between"
              >
                <div>
                  <a
                    href={`/product-view?id=${encodeURIComponent(rel.id)}`}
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
                    href={`/product-view?id=${encodeURIComponent(rel.id)}`}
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
                  <p className="text-[10px] text-gray-500 mt-0.5">
                    (Inc. All Taxes And With GST Input Credit)
                  </p>
                </div>

                <a
                  href={`/product-view?id=${encodeURIComponent(rel.id)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 block text-center bg-gray-100 hover:bg-[#0099FF] hover:text-white text-gray-800 text-xs font-extrabold uppercase py-2.5 rounded-sm transition"
                >
                  VIEW PRODUCT
                </a>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default function ProductViewPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white p-8 text-center">
          <p className="text-sm font-bold">Loading...</p>
        </div>
      }
    >
      <ProductDetailContent />
    </Suspense>
  );
}