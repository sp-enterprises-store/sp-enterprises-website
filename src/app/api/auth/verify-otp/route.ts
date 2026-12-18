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

function verifyOtpToken(token: string) {
  const parts = String(token || '').split('.');
  if (parts.length !== 2) return null;

  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SECRET)
    .update(payload)
    .digest('base64url');

  if (sig.length !== expectedSig.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
    return null;
  }

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data?.exp || Date.now() > Number(data.exp)) return null;
    if (!data?.email || !data?.otpHash) return null;
    return data as { email: string; otpHash: string; exp: number };
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const { email, otp, otpToken } = await req.json();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanOtp = String(otp || '').trim();

    if (!cleanEmail || !cleanOtp || !otpToken) {
      return NextResponse.json(
        { verified: false, message: 'Email, OTP, and token are required.' },
        { status: 400 }
      );
    }

    const decoded = verifyOtpToken(otpToken);

    if (!decoded) {
      return NextResponse.json(
        { verified: false, message: 'OTP expired or invalid. Please request a new OTP.' },
        { status: 400 }
      );
    }

    const emailMatches = cleanEmail === decoded.email;
    const expectedHash = hashOtp(cleanEmail, cleanOtp, Number(decoded.exp));
    const otpMatches =
      expectedHash.length === decoded.otpHash.length &&
      crypto.timingSafeEqual(
        Buffer.from(expectedHash),
        Buffer.from(decoded.otpHash)
      );

    if (!emailMatches || !otpMatches) {
      return NextResponse.json(
        { verified: false, message: 'Incorrect OTP. Please check your email and try again.' },
        { status: 400 }
      );
    }

    return NextResponse.json({ verified: true });
  } catch {
    return NextResponse.json(
      { verified: false, message: 'Could not verify OTP.' },
      { status: 500 }
    );
  }
}