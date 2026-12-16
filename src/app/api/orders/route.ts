import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const where =
    session.role === 'SUPER_ADMIN'
      ? {}
      : session.role === 'SELLER'
      ? { items: { some: { product: { sellerId: session.userId } } } }
      : { buyerId: session.userId };

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      buyer: { select: { name: true, email: true } },
      items: { include: { product: true } },
    },
  });

  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const { items, shippingAddress, paymentMethod, shippingType, currency, orderType } = body;

  const subtotal = items.reduce((sum: number, item: any) => sum + item.unitPrice * item.quantity, 0);
  const shippingCost = shippingType === 'INTERNATIONAL' ? 2499 : subtotal > 1000 ? 0 : 99;
  const taxAmount = Number((subtotal * 0.18).toFixed(2));
  const totalAmount = Number((subtotal + shippingCost + taxAmount).toFixed(2));
  const platformFee = Number((subtotal * 0.085).toFixed(2));

  const order = await prisma.$transaction(async (tx) => {
    for (const item of items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    return tx.order.create({
      data: {
        orderNumber: `SPE-${Date.now().toString().slice(-8)}`,
        buyerId: session.userId,
        orderType: orderType || 'B2C',
        currency: currency || 'INR',
        subtotal,
        shippingCost,
        taxAmount,
        totalAmount,
        platformFee,
        status: 'CONFIRMED',
        paymentMethod: paymentMethod || 'RAZORPAY',
        paymentStatus: 'PAID',
        shippingType: shippingType || 'DOMESTIC',
        shippingAddress,
        trackingNumber: `AWB${Math.floor(100000000 + Math.random() * 900000000)}`,
        carrier: shippingType === 'INTERNATIONAL' ? 'DHL Express Global' : 'BlueDart Air',
        items: {
          create: items.map((item: any) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.unitPrice * item.quantity,
          })),
        },
      },
      include: { items: true },
    });
  });

  return NextResponse.json({ order }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { orderId, status, returnReason, trackingNumber } = await req.json();

  const updated = await prisma.order.update({
    where: { id: orderId },
    data: {
      ...(status && { status }),
      ...(returnReason && { returnReason }),
      ...(trackingNumber && { trackingNumber }),
    },
  });

  return NextResponse.json({ order: updated });
}