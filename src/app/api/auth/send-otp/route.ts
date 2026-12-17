import { NextResponse } from 'next/server';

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

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to send OTP' }, { status: 500 });
  }
}