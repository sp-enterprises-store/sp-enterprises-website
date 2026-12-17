import { NextResponse } from 'next/server';
import crypto from 'crypto';

const SECRET =
  process.env.JWT_SECRET ||
  process.env.RESEND_API_KEY ||
  'spestore-dev-secret';

function signOtpToken(email: string, otp: string) {
  const payload = Buffer.from(
    JSON.stringify({
      email: String(email || '').trim().toLowerCase(),
      otp,
      exp: Date.now() + 10 * 60 * 1000, // 10 minutes
    })
  ).toString('base64url');

  const sig = crypto
    .createHmac('sha256', SECRET)
    .update(payload)
    .digest('base64url');

  return `${payload}.${sig}`;
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = String(body?.email || '').trim().toLowerCase();

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    if (!process.env.RESEND_API_KEY) {
      return NextResponse.json(
        { error: 'RESEND_API_KEY is missing in environment' },
        { status: 500 }
      );
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'spestore <onboarding@resend.dev>',
        to: [email],
        subject: 'Your spestore.com Login OTP',
        text: `Your spestore.com verification OTP is: ${otp}\nDo not share this code with anyone.`,
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      console.error('Resend error:', res.status, errData);
      return NextResponse.json(
        {
          error: errData?.message || 'Email send failed',
          status: res.status,
        },
        { status: 500 }
      );
    }

    const otpToken = signOtpToken(email, otp);

    return NextResponse.json({ success: true, otpToken });
  } catch (err) {
    console.error('send-otp unexpected error:', err);
    return NextResponse.json(
      { error: 'Failed to send OTP' },
      { status: 500 }
    );
  }
}