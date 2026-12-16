'use client';

import { useParams } from 'next/navigation';
import ProductDetailClient from '@/components/ProductDetailClient';

export default function ProductRoutePage() {
  const params = useParams<{ slug?: string; id?: string }>();
  const value = params?.slug || params?.id || '';
  return <ProductDetailClient slugOrId={value} />;
}