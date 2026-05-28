import { Router, Request, Response } from 'express';
import prisma from '../lib/prisma';
import { registerIpn, submitOrder, getTransactionStatus } from '../lib/pesapal';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

router.post('/initiate', async (req: Request, res: Response) => {
  const { vehicleId, customerName, customerEmail, customerPhone } = req.body as {
    vehicleId: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
  };
  if (!vehicleId || !customerName || !customerEmail || !customerPhone) {
    res.status(400).json({ error: 'Missing required fields' });
    return;
  }
  try {
    const vehicle = await prisma.vehicle.findUnique({ where: { id: vehicleId } });
    if (!vehicle) {
      res.status(404).json({ error: 'Vehicle not found' });
      return;
    }

    const orderId = uuidv4();
    const ipnId = await registerIpn(process.env.PESAPAL_IPN_URL!);
    const [firstName, ...rest] = customerName.trim().split(' ');
    const lastName = rest.join(' ') || firstName;

    const pesapalData = await submitOrder({
      orderId,
      amount: vehicle.downPaymentKes,
      currency: 'KES',
      description: `Down payment for ${vehicle.model} (${vehicle.year})`,
      callbackUrl: `${process.env.FRONTEND_URL}/checkout/success?orderId=${orderId}`,
      ipnId,
      customerEmail,
      customerPhone,
      customerFirstName: firstName,
      customerLastName: lastName,
    });

    await prisma.order.create({
      data: {
        id: orderId,
        vehicleId,
        customerName,
        customerEmail,
        customerPhone,
        amountKes: vehicle.downPaymentKes,
        status: 'PENDING',
        pesapalOrderId: pesapalData.merchant_reference,
        pesapalTrackingId: pesapalData.order_tracking_id,
        ipnId,
      },
    });

    res.json({ redirectUrl: pesapalData.redirect_url, orderId });
  } catch (err: unknown) {
    const error = err as { response?: { data: unknown }; message: string };
    console.error(error?.response?.data || error.message);
    res.status(500).json({ error: 'Payment initiation failed' });
  }
});

// Pesapal IPN callback
router.post('/ipn', async (req: Request, res: Response) => {
  const { orderTrackingId } = req.body as { orderTrackingId: string };
  if (!orderTrackingId) {
    res.status(400).json({ error: 'Missing orderTrackingId' });
    return;
  }
  try {
    const status = await getTransactionStatus(orderTrackingId);
    const map: Record<string, 'PAID' | 'FAILED' | 'CANCELLED'> = {
      COMPLETED: 'PAID',
      FAILED: 'FAILED',
      VOIDED: 'CANCELLED',
      REVERSED: 'CANCELLED',
    };
    const newStatus = map[status.payment_status_description] || 'PENDING';
    await prisma.order.updateMany({
      where: { pesapalTrackingId: orderTrackingId },
      data: { status: newStatus as 'PAID' | 'FAILED' | 'CANCELLED' | 'PENDING' },
    });
    res.json({
      orderNotificationType: status.orderNotificationType,
      orderTrackingId,
      orderMerchantReference: status.merchantReference,
      status: '200',
    });
  } catch (_err) {
    res.status(500).json({ error: 'IPN processing failed' });
  }
});

router.get('/status/:orderId', async (req: Request, res: Response) => {
  const orderId = req.params.orderId as string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const order = await (prisma.order.findUnique as any)({
    where: { id: orderId },
    include: { vehicle: { include: { brand: true } } },
  });
  if (!order) {
    res.status(404).json({ error: 'Order not found' });
    return;
  }
  res.json(order);
});

export default router;
