import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const minPrice = Number(searchParams.get('minPrice')) || 0;
  const maxPrice = Number(searchParams.get('maxPrice')) || 10000000;
  const b2bOnly = searchParams.get('b2b') === 'true';
  const verifiedOnly = searchParams.get('verified') === 'true';
  const intlShip = searchParams.get('intlShip') === 'true';
  const sort = searchParams.get('sort') || 'featured';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const limit = Math.min(50, Number(searchParams.get('limit')) || 24);

  const where: any = {
    isActive: true,
    retailPrice: { gte: minPrice, lte: maxPrice },
    ...(q && {
      OR: [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { sku: { contains: q, mode: 'insensitive' } },
        { brand: { contains: q, mode: 'insensitive' } },
      ],
    }),
    ...(category && { category: { slug: category } }),
    ...(b2bOnly && { isB2BEnabled: true }),
    ...(intlShip && { internationalShip: true }),
    ...(verifiedOnly && { seller: { sellerProfile: { isVerifiedBadge: true } } }),
  };

  const orderBy: any =
    sort === 'price_asc'
      ? { retailPrice: 'asc' }
      : sort === 'price_desc'
      ? { retailPrice: 'desc' }
      : sort === 'rating'
      ? { rating: 'desc' }
      : { createdAt: 'desc' };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      include: {
        category: true,
        seller: { include: { sellerProfile: true } },
      },
    }),
    prisma.product.count({ where }),
  ]);

  return NextResponse.json({
    products,
    pagination: { total, page, limit, pages: Math.ceil(total / limit) },
  });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || (session.role !== 'SELLER' && session.role !== 'SUPER_ADMIN')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const body = await req.json();
  const slug = `${body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;

  let categoryId = body.categoryId;
  if (!categoryId) {
    const fallbackCat = await prisma.category.upsert({
      where: { slug: 'industrial-machinery' },
      update: {},
      create: { name: 'Industrial Machinery', slug: 'industrial-machinery' },
    });
    categoryId = fallbackCat.id;
  }

  const product = await prisma.product.create({
    data: {
      sku: body.sku || `SP-${Math.floor(100000 + Math.random() * 900000)}`,
      title: body.title,
      slug,
      description: body.description,
      brand: body.brand || 'SP Verified',
      images: body.images?.length ? body.images : ['https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800'],
      categoryId,
      sellerId: session.userId,
      retailPrice: Number(body.retailPrice),
      compareAtPrice: body.compareAtPrice ? Number(body.compareAtPrice) : null,
      stock: Number(body.stock || 100),
      isB2BEnabled: Boolean(body.isB2BEnabled ?? true),
      moq: Number(body.moq || 10),
      unitType: body.unitType || 'Piece',
      b2bTiers: body.b2bTiers || [
        { minQty: 10, maxQty: 99, price: Number(body.retailPrice) * 0.85 },
        { minQty: 100, maxQty: 9999, price: Number(body.retailPrice) * 0.72 },
      ],
      leadTimeDays: Number(body.leadTimeDays || 5),
      originCountry: body.originCountry || 'India',
      internationalShip: Boolean(body.internationalShip ?? true),
    },
  });

  return NextResponse.json({ product }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const updated = await prisma.product.update({
    where: { id: body.id },
    data: {
      title: body.title,
      retailPrice: Number(body.retailPrice),
      stock: Number(body.stock),
      moq: Number(body.moq),
      isActive: body.isActive,
    },
  });

  return NextResponse.json({ product: updated });
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Product ID required' }, { status: 400 });

  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ success: true });
}