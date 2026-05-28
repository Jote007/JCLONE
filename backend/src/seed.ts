import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import 'dotenv/config';

const connectionString = process.env.DATABASE_URL ?? 'postgresql://postgres:password@localhost:5432/ev_platform';
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Brands
  const brands = await Promise.all([
    prisma.brand.upsert({ where: { name: 'BYD' }, update: {}, create: { name: 'BYD', country: 'China' } }),
    prisma.brand.upsert({ where: { name: 'Nissan' }, update: {}, create: { name: 'Nissan', country: 'Japan' } }),
    prisma.brand.upsert({ where: { name: 'Tesla' }, update: {}, create: { name: 'Tesla', country: 'USA' } }),
    prisma.brand.upsert({ where: { name: 'Volkswagen' }, update: {}, create: { name: 'Volkswagen', country: 'Germany' } }),
    prisma.brand.upsert({ where: { name: 'Hyundai' }, update: {}, create: { name: 'Hyundai', country: 'South Korea' } }),
  ]);

  const [byd, nissan, tesla, vw, hyundai] = brands;

  const vehicles = [
    {
      brandId: byd.id,
      model: 'BYD Atto 3',
      year: 2024,
      rangeKm: 480,
      priceKes: 6_800_000,
      downPaymentKes: 680_000,
      fobPriceUsd: 24_000,
      batteryKwh: 60.5,
      topSpeedKmh: 160,
      chargingTimeH: 7.5,
      color: 'White',
      description: 'Compact SUV perfect for Nairobi commutes.',
      imageUrls: ['https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800'],
    },
    {
      brandId: byd.id,
      model: 'BYD Seal',
      year: 2024,
      rangeKm: 570,
      priceKes: 8_200_000,
      downPaymentKes: 820_000,
      fobPriceUsd: 30_000,
      batteryKwh: 82.5,
      topSpeedKmh: 180,
      chargingTimeH: 5.5,
      color: 'Blue',
      description: 'Premium sedan with long range for intercity travel.',
      imageUrls: ['https://images.unsplash.com/photo-1617788138017-80ad40651399?w=800'],
    },
    {
      brandId: nissan.id,
      model: 'Nissan Leaf',
      year: 2023,
      rangeKm: 385,
      priceKes: 4_500_000,
      downPaymentKes: 450_000,
      fobPriceUsd: 20_000,
      batteryKwh: 40,
      topSpeedKmh: 150,
      chargingTimeH: 8,
      color: 'Silver',
      description: 'Reliable city EV with wide service network.',
      imageUrls: ['https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800'],
    },
    {
      brandId: tesla.id,
      model: 'Tesla Model 3',
      year: 2024,
      rangeKm: 602,
      priceKes: 12_500_000,
      downPaymentKes: 1_250_000,
      fobPriceUsd: 40_000,
      batteryKwh: 75,
      topSpeedKmh: 225,
      chargingTimeH: 4,
      color: 'Red',
      description: 'Top-tier performance and tech for discerning buyers.',
      imageUrls: ['https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800'],
    },
    {
      brandId: vw.id,
      model: 'VW ID.4',
      year: 2023,
      rangeKm: 520,
      priceKes: 9_800_000,
      downPaymentKes: 980_000,
      fobPriceUsd: 43_000,
      batteryKwh: 77,
      topSpeedKmh: 160,
      chargingTimeH: 6,
      color: 'Grey',
      description: 'Family SUV with European build quality.',
      imageUrls: ['https://images.unsplash.com/photo-1617788138017-80ad40651399?w=800'],
    },
    {
      brandId: hyundai.id,
      model: 'Hyundai Ioniq 5',
      year: 2024,
      rangeKm: 507,
      priceKes: 11_200_000,
      downPaymentKes: 1_120_000,
      fobPriceUsd: 46_000,
      batteryKwh: 72.6,
      topSpeedKmh: 185,
      chargingTimeH: 4.5,
      color: 'Matte Black',
      description: 'Award-winning design with ultra-fast charging.',
      imageUrls: ['https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800'],
    },
  ];

  for (const v of vehicles) {
    await prisma.vehicle.upsert({
      where: { id: v.model.replace(/ /g, '-').toLowerCase() },
      update: { fobPriceUsd: v.fobPriceUsd },
      create: { id: v.model.replace(/ /g, '-').toLowerCase(), ...v },
    });
  }

  console.log('Seed complete');
}

main().catch(console.error).finally(() => prisma.$disconnect());
