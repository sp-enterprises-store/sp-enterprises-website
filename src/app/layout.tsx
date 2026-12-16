import type { Metadata } from 'next';
import './globals.css';

const SP_FAVICON_SVG = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <rect width="120" height="120" rx="22" fill="#071426"/>
    <text x="60" y="77" text-anchor="middle" fill="#E5C16C" font-family="Georgia, serif" font-weight="bold" font-size="56">SP</text>
  </svg>`
);

export const metadata: Metadata = {
  metadataBase: new URL('https://spestore.com'),
  title: 'spestore.com | SP ENTERPRISES — India Tech, AR/VR, LiDAR & Industrial Store',
  description:
    'spestore.com (SP ENTERPRISES) — Delivery Across India Only with GST Invoice & Input Credit.',
  icons: {
    icon: `data:image/svg+xml,${SP_FAVICON_SVG}`,
    shortcut: `data:image/svg+xml,${SP_FAVICON_SVG}`,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}