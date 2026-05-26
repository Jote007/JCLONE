import { Router, Request, Response } from 'express';
import prisma from '../lib/prisma';

const router = Router();

function getString(val: string | string[] | undefined): string | undefined {
  if (Array.isArray(val)) return val[0];
  return val;
}

function getNumber(val: string | string[] | undefined): number | undefined {
  const s = getString(val);
  return s !== undefined ? Number(s) : undefined;
}

router.get('/', async (req: Request, res: Response) => {
  try {
    const brand = getString(req.query.brand as string | string[] | undefined);
    const minRange = getNumber(req.query.minRange as string | string[] | undefined);
    const maxRange = getNumber(req.query.maxRange as string | string[] | undefined);
    const year = getNumber(req.query.year as string | string[] | undefined);
    const minYear = getNumber(req.query.minYear as string | string[] | undefined);
    const maxYear = getNumber(req.query.maxYear as string | string[] | undefined);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = { available: true };
    if (brand) where.brand = { name: { contains: brand, mode: 'insensitive' } };
    if (minRange !== undefined || maxRange !== undefined) {
      where.rangeKm = {};
      if (minRange !== undefined) where.rangeKm.gte = minRange;
      if (maxRange !== undefined) where.rangeKm.lte = maxRange;
    }
    if (year !== undefined) {
      where.year = year;
    } else if (minYear !== undefined || maxYear !== undefined) {
      where.year = {};
      if (minYear !== undefined) where.year.gte = minYear;
      if (maxYear !== undefined) where.year.lte = maxYear;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const vehicles = await (prisma.vehicle.findMany as any)({ where, include: { brand: true }, orderBy: { createdAt: 'desc' } });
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
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [years, ranges] = await Promise.all([
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (prisma.vehicle.findMany as any)({ select: { year: true }, distinct: ['year'], orderBy: { year: 'desc' } }) as Promise<Array<{ year: number }>>,
    prisma.vehicle.aggregate({ _min: { rangeKm: true }, _max: { rangeKm: true } }),
  ]);
  res.json({ years: (years as Array<{ year: number }>).map((v) => v.year), rangeMin: ranges._min.rangeKm, rangeMax: ranges._max.rangeKm });
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const vehicleId = req.params.id;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const vehicle = await (prisma.vehicle.findUnique as any)({ where: { id: vehicleId }, include: { brand: true } });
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
