import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { signToken } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, email, password, name, role, companyName, businessType, gstOrTaxId, city, state, country } = body;

    if (action === 'register') {
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const userRole = role === 'SELLER' ? 'SELLER' : 'CUSTOMER';

      const user = await prisma.user.create({
        data: {
          name,
          email,
          passwordHash,
          role: userRole,
          country: country || 'India',
          ...(userRole === 'SELLER' && {
            sellerProfile: {
              create: {
                companyName: companyName || `${name} Enterprises`,
                businessType: businessType || 'Manufacturer & Wholesaler',
                gstOrTaxId: gstOrTaxId || '',
                city: city || 'Ahmedabad',
                state: state || 'Gujarat',
                country: country || 'India',
              },
            },
          }),
        },
      });

      const token = await signToken({
        userId: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      });

      const res = NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
      res.cookies.set('sp_session', token, { httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 7 });
      return res;
    }

    if (action === 'login') {
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
      }

      const token = await signToken({
        userId: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      });

      const res = NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
      res.cookies.set('sp_session', token, { httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 7 });
      return res;
    }

    if (action === 'logout') {
      const res = NextResponse.json({ success: true });
      res.cookies.delete('sp_session');
      return res;
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}