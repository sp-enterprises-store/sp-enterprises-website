import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from './lib/auth';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('sp_session')?.value;
  const session = token ? await verifyToken(token) : null;

  if (pathname.startsWith('/dashboard/admin')) {
    if (!session || session.role !== 'SUPER_ADMIN') {
      return NextResponse.redirect(new URL('/auth/login?role=SUPER_ADMIN', request.url));
    }
  }

  if (pathname.startsWith('/dashboard/seller')) {
    if (!session || (session.role !== 'SELLER' && session.role !== 'SUPER_ADMIN')) {
      return NextResponse.redirect(new URL('/auth/login?role=SELLER', request.url));
    }
  }

  if (pathname.startsWith('/dashboard/customer') || pathname.startsWith('/checkout')) {
    if (!session) {
      return NextResponse.redirect(new URL('/auth/login', request.url));
    }
  }

  const response = NextResponse.next();
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  return response;
}

export const config = {
  matcher: ['/dashboard/:path*', '/checkout/:path*'],
};