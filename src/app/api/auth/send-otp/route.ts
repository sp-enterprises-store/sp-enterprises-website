import { NextResponse } from 'next/server';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

const SECRET =
  process.env.JWT_SECRET ||
  process.env.RESEND_API_KEY ||
  'spestore-dev-secret';

function signOtpToken(email: string, otp: string) {
  const payload = Buffer.from(
    JSON.stringify({
      email: String(email || '').trim().toLowerCase(),
      otp,
      exp: Date.now() + 10 * 60 * 1000,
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
    const apiKey = String(process.env.RESEND_API_KEY || '').trim();

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    if (!apiKey) {
      return NextResponse.json(
        { error: 'RESEND_API_KEY is missing' },
        { status: 500 }
      );
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'spestore <onboarding@resend.dev>',
        to: [email],
        subject: 'Your spestore.com Login OTP',
        text: `Your spestore.com verification OTP is: ${otp}\nDo not share this code with anyone.`,
        html: `<p>Your <strong>spestore.com</strong> verification OTP is: <strong>${otp}</strong></p><p>Do not share this code with anyone.</p>`,
      }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      return NextResponse.json(
        {
          error: data?.message || 'Email send failed',
          status: res.status,
          details: data,
        },
        { status: 500 }
      );
    }

    const otpToken = signOtpToken(email, otp);

    return NextResponse.json({
      success: true,
      otpToken,
      emailId: data?.id || null,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : 'Failed to send OTP',
      },
      { status: 500 }
    );
  }
}