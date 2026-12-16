import { NextRequest, NextResponse } from 'next/server';
import * as XLSX from 'xlsx';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || (session.role !== 'SELLER' && session.role !== 'SUPER_ADMIN')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    if (!file) {
      return NextResponse.json({ error: 'No CSV or Excel file uploaded' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(Buffer.from(arrayBuffer), { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const rows: any[] = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

    if (!rows.length) {
      return NextResponse.json({ error: 'Uploaded spreadsheet is empty' }, { status: 400 });
    }

    if (rows.length > 5000) {
      return NextResponse.json({ error: 'Maximum 5,000 products per batch file' }, { status: 400 });
    }

    const defaultCategory = await prisma.category.upsert({
      where: { slug: 'industrial-supplies' },
      update: {},
      create: { name: 'Industrial & Commercial Supplies', slug: 'industrial-supplies' },
    });

    const CHUNK_SIZE = 500;
    let totalInserted = 0;

    for (let i = 0; i < rows.length; i += CHUNK_SIZE) {
      const chunk = rows.slice(i, i + CHUNK_SIZE);
      const records = chunk.map((row, idx) => {
        const title = String(row.title || row.Title || row.ProductName || `Bulk Product #${i + idx + 1}`);
        const retailPrice = parseFloat(row.retailPrice || row.Price || row.price || '499') || 499;
        const wholesalePrice = parseFloat(row.wholesalePrice || row.B2BPrice || String(retailPrice * 0.8));
        const moq = parseInt(row.moq || row.MOQ || '10', 10) || 10;
        const stock = parseInt(row.stock || row.Stock || '250', 10) || 250;
        const sku = String(row.sku || row.SKU || `SP-BULK-${Date.now()}-${i + idx}`);
        const imageList = row.images
          ? String(row.images).split('|').map((s: string) => s.trim())
          : ['https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800'];

        return {
          sku,
          title,
          slug: `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${sku.toLowerCase()}`,
          description: String(row.description || row.Description || `High-grade commercial ${title} supplied by verified partner.`),
          brand: String(row.brand || row.Brand || 'SP Enterprises'),
          images: imageList,
          categoryId: defaultCategory.id,
          sellerId: session.userId,
          retailPrice,
          compareAtPrice: retailPrice * 1.2,
          stock,
          isB2BEnabled: true,
          moq,
          unitType: String(row.unit || row.Unit || 'Piece'),
          b2bTiers: [
            { minQty: moq, maxQty: moq * 10 - 1, price: wholesalePrice },
            { minQty: moq * 10, maxQty: 99999, price: Number((wholesalePrice * 0.88).toFixed(2)) },
          ],
          leadTimeDays: parseInt(row.leadTime || '7', 10) || 7,
          originCountry: String(row.originCountry || 'India'),
          internationalShip: true,
        };
      });

      const result = await prisma.product.createMany({
        data: records,
        skipDuplicates: true,
      });
      totalInserted += result.count;
    }

    return NextResponse.json({
      success: true,
      processedRows: rows.length,
      insertedCount: totalInserted,
      message: `Successfully imported ${totalInserted} products into catalog.`,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Bulk upload failed' }, { status: 500 });
  }
}