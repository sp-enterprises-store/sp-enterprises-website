import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body?.email || '').trim().toLowerCase();
    const password = String(body?.password || '');

    const adminEmail = (process.env.ADMIN_EMAIL || 's.c.gudamalani1234@gmail.com')
      .trim()
      .toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || '';

    if (!email || !password) {
      return NextResponse.json(
        { ok: false, error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    // Dusri sabhi emails ko login se bahar rakho -> client side 2-step register mein bhejo
    if (email !== adminEmail) {
      return NextResponse.json(
        { ok: false, action: 'REGISTER', error: 'Please complete registration.' },
        { status: 403 }
      );
    }

    if (!adminPassword || password !== adminPassword) {
      return NextResponse.json(
        { ok: false, error: 'Invalid admin password.' },
        { status: 401 }
      );
    }

    return NextResponse.json({
      ok: true,
      role: 'SUPER_ADMIN',
      email: adminEmail,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Unable to verify credentials.' },
      { status: 500 }
    );
  }
}