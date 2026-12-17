import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const record = await prisma.catalogStore.findUnique({
      where: { id: 'default' },
    });
    return NextResponse.json({ products: Array.isArray(record?.data) ? record.data : [] });
  } catch (error) {
    console.error('GET catalog-sync error:', error);
    return NextResponse.json({ products: [] }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const products = Array.isArray(body?.products) ? body.products : [];

    await prisma.catalogStore.upsert({
      where: { id: 'default' },
      update: { data: products },
      create: { id: 'default', data: products },
    });

    return NextResponse.json({ ok: true, count: products.length });
  } catch (error) {
    console.error('POST catalog-sync error:', error);
    return NextResponse.json({ ok: false, error: 'Failed to sync catalog' }, { status: 500 });
  }
}