import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminPass = await bcrypt.hash('Admin@123', 12);
  const sellerPass = await bcrypt.hash('Seller@123', 12);

  await prisma.user.upsert({
    where: { email: 'admin@spenterprises.com' },
    update: {},
    create: {
      name: 'SP Super Admin',
      email: 'admin@spenterprises.com',
      passwordHash: adminPass,
      role: 'SUPER_ADMIN',
      isVerified: true,
    },
  });

  const seller = await prisma.user.upsert({
    where: { email: 'factory@spenterprises.com' },
    update: {},
    create: {
      name: 'Rajesh Patel',
      email: 'factory@spenterprises.com',
      passwordHash: sellerPass,
      role: 'SELLER',
      isVerified: true,
      sellerProfile: {
        create: {
          companyName: 'SP Industrial & Agro Exports Pvt Ltd',
          businessType: 'Manufacturer & Exporter',
          gstOrTaxId: '24AABCS1234F1Z5',
          iecCode: '0812345678',
          city: 'Ahmedabad',
          state: 'Gujarat',
          country: 'India',
          yearsEstablished: 14,
          isVerifiedBadge: true,
          commissionRate: 7.5,
        },
      },
    },
  });

  const cat1 = await prisma.category.upsert({
    where: { slug: 'industrial-machinery' },
    update: {},
    create: { name: 'Industrial Machinery', slug: 'industrial-machinery' },
  });

  const cat2 = await prisma.category.upsert({
    where: { slug: 'electronics-hardware' },
    update: {},
    create: { name: 'Electronics & Hardware', slug: 'electronics-hardware' },
  });

  await prisma.product.upsert({
    where: { sku: 'SPE-CNC-900' },
    update: {},
    create: {
      sku: 'SPE-CNC-900',
      title: 'Heavy-Duty CNC Precision Milling & Lathe Unit',
      slug: 'heavy-duty-cnc-precision-milling-unit',
      description: 'Industrial-grade 3-axis CNC machining unit built for continuous factory production.',
      brand: 'SP Precision',
      images: ['https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800'],
      categoryId: cat1.id,
      sellerId: seller.id,
      retailPrice: 145000,
      compareAtPrice: 168000,
      stock: 45,
      isB2BEnabled: true,
      moq: 2,
      unitType: 'Unit',
      b2bTiers: [
        { minQty: 2, maxQty: 5, price: 132000 },
        { minQty: 6, maxQty: 50, price: 119000 },
      ],
      leadTimeDays: 10,
      originCountry: 'India',
      internationalShip: true,
    },
  });

  await prisma.product.upsert({
    where: { sku: 'SPE-SOLAR-550W' },
    update: {},
    create: {
      sku: 'SPE-SOLAR-550W',
      title: '550W Monocrystalline PERC Commercial Solar Panel',
      slug: '550w-monocrystalline-perc-solar-panel',
      description: 'High-efficiency tier-1 solar photovoltaic module for commercial rooftops and solar farms.',
      brand: 'SP SolarTech',
      images: ['https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800'],
      categoryId: cat2.id,
      sellerId: seller.id,
      retailPrice: 14500,
      compareAtPrice: 17000,
      stock: 2500,
      isB2BEnabled: true,
      moq: 20,
      unitType: 'Panel',
      b2bTiers: [
        { minQty: 20, maxQty: 99, price: 12200 },
        { minQty: 100, maxQty: 5000, price: 10800 },
      ],
      leadTimeDays: 4,
      originCountry: 'India',
      internationalShip: true,
    },
  });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());