import { Router, Request, Response } from 'express';
import prisma from '../lib/prisma';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const { brand, minRange, maxRange, year, minYear, maxYear } = req.query;
    const where: Record<string, unknown> = { available: true };
    if (brand) where['brand'] = { name: { contains: brand as string, mode: 'insensitive' } };
    if (minRange || maxRange) {
      where['rangeKm'] = {} as Record<string, number>;
      if (minRange) (where['rangeKm'] as Record<string, number>).gte = Number(minRange);
      if (maxRange) (where['rangeKm'] as Record<string, number>).lte = Number(maxRange);
    }
    if (year) {
      where['year'] = Number(year);
    } else if (minYear || maxYear) {
      where['year'] = {} as Record<string, number>;
      if (minYear) (where['year'] as Record<string, number>).gte = Number(minYear);
      if (maxYear) (where['year'] as Record<string, number>).lte = Number(maxYear);
    }
    const vehicles = await prisma.vehicle.findMany({ where: where as Parameters<typeof prisma.vehicle.findMany>[0]['where'], include: { brand: true }, orderBy: { createdAt: 'desc' } });
    res.json(vehicles);
  } catch (_err) {
    res.status(500).json({ error: 'Failed to fetch vehicles' });
  }
});

router.get('/brands', async (_req: Request, res: Response) => {
  const brands = await prisma.brand.findMany({ orderBy: { name: 'asc' } });
  res.json(brands);
});

router.get('/filters/meta', async (_req: Request, res: Response) => {
  const [years, ranges] = await Promise.all([
    prisma.vehicle.findMany({ select: { year: true }, distinct: ['year'], orderBy: { year: 'desc' } }),
    prisma.vehicle.aggregate({ _min: { rangeKm: true }, _max: { rangeKm: true } }),
  ]);
  res.json({ years: years.map((v) => v.year), rangeMin: ranges._min.rangeKm, rangeMax: ranges._max.rangeKm });
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const vehicle = await prisma.vehicle.findUnique({ where: { id: req.params.id }, include: { brand: true } });
    if (!vehicle) {
      res.status(404).json({ error: 'Vehicle not found' });
      return;
    }
    res.json(vehicle);
  } catch (_err) {
    res.status(500).json({ error: 'Failed to fetch vehicle' });
  }
});

export default router;
