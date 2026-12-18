import { NextResponse } from 'next/server';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

const SECRET =
  process.env.JWT_SECRET ||
  process.env.ADMIN_PASSWORD ||
  'spestore-dev-secret';

function hashOtp(email: string, otp: string, exp: number) {
  return crypto
    .createHash('sha256')
    .update(`${email}:${otp}:${exp}`)
    .digest('hex');
}

function signOtpToken(email: string, otp: string) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const exp = Date.now() + 10 * 60 * 1000;
  const otpHash = hashOtp(cleanEmail, otp, exp);

  const payload = Buffer.from(
    JSON.stringify({
      email: cleanEmail,
      otpHash,
      exp,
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
        { error: 'Email is required.' },
        { status: 400 }
      );
    }

    if (!apiKey) {
      return NextResponse.json(
        { error: 'RESEND_API_KEY is missing.' },
        { status: 500 }
      );
    }

    const otp = String(crypto.randomInt(100000, 999999));
    const fromAddress =
      process.env.RESEND_FROM_EMAIL || 'spestore <onboarding@resend.dev>';

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [email],
        subject: 'Your spestore.com Login OTP',
        text: `Your spestore.com verification OTP is: ${otp}\nThis code expires in 10 minutes. Do not share it with anyone.`,
        html: `<p>Your <strong>spestore.com</strong> verification OTP is: <strong style="letter-spacing:3px;">${otp}</strong></p><p>This code expires in 10 minutes. Do not share it with anyone.</p>`,
      }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      return NextResponse.json(
        {
          error: data?.message || 'Email send failed.',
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
        error: err instanceof Error ? err.message : 'Failed to send OTP.',
      },
      { status: 500 }
    );
  }
}