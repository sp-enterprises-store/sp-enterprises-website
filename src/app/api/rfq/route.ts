import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET() {
  const rfqs = await prisma.rFQ.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      buyer: { select: { name: true, country: true } },
      quotes: { include: { seller: { include: { sellerProfile: true } } } },
    },
  });
  return NextResponse.json({ rfqs });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();

  if (body.action === 'quote') {
    const quote = await prisma.rFQQuote.create({
      data: {
        rfqId: body.rfqId,
        sellerId: session.userId,
        quotedPrice: Number(body.quotedPrice),
        moq: Number(body.moq),
        deliveryDays: Number(body.deliveryDays),
        notes: body.notes,
      },
    });
    await prisma.rFQ.update({ where: { id: body.rfqId }, data: { status: 'QUOTED' } });
    return NextResponse.json({ quote }, { status: 201 });
  }

  const rfq = await prisma.rFQ.create({
    data: {
      buyerId: session.userId,
      productName: body.productName,
      categoryName: body.categoryName || 'Industrial Goods',
      quantity: Number(body.quantity),
      unit: body.unit || 'Pieces',
      targetPrice: body.targetPrice ? Number(body.targetPrice) : null,
      currency: body.currency || 'INR',
      destination: body.destination || 'India',
      specifications: body.specifications,
    },
  });

  return NextResponse.json({ rfq }, { status: 201 });
}