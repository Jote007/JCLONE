import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

import vehicleRoutes from './routes/vehicles';
import paymentRoutes from './routes/payments';

const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json());

app.use('/api/vehicles', vehicleRoutes);
app.use('/api/payments', paymentRoutes);

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`API running on :${PORT}`));
