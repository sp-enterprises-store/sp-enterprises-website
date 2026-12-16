import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'src', 'data', 'site-content.json');

export async function GET() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    return NextResponse.json(JSON.parse(raw));
  } catch {
    return NextResponse.json({
      logoSrc: '/logo.png',
      heroBadge: 'FLAGSHIP PRODUCT · SPESTORE.COM · XAVIER-NX-8GB',
      servicesHeading: 'SP ENTERPRISES Services',
      studioTitle: 'spestore.com Studio',
    });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(body, null, 2), 'utf8');
    return NextResponse.json({ ok: true, data: body });
  } catch (error) {
    console.error('Failed to save site content:', error);
    return NextResponse.json({ ok: false, error: 'Save failed' }, { status: 500 });
  }
}