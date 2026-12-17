import { NextResponse } from 'next/server';
import crypto from 'crypto';

const SECRET =
  process.env.JWT_SECRET || process.env.RESEND_API_KEY || 'spestore-dev-secret';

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
    const { email } = await req.json();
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
      return NextResponse.json({ error: 'Email send failed' }, { status: 500 });
    }

    const otpToken = signOtpToken(email, otp);

    return NextResponse.json({ success: true, otpToken });
  } catch {
    return NextResponse.json({ error: 'Failed to send OTP' }, { status: 500 });
  }
}