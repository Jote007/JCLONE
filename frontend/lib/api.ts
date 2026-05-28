import axios from 'axios';

const api = axios.create({ baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api' });

export interface Brand {
  id: string;
  name: string;
  logoUrl?: string;
  country: string;
}

export interface Vehicle {
  id: string;
  model: string;
  year: number;
  rangeKm: number;
  priceKes: number;
  downPaymentKes: number;
  fobPriceUsd: number;
  batteryKwh: number;
  topSpeedKmh: number;
  chargingTimeH: number;
  color?: string;
  imageUrls: string[];
  description?: string;
  available: boolean;
  brand: Brand;
}

export interface Order {
  id: string;
  vehicleId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  amountKes: number;
  status: 'PENDING' | 'PAID' | 'FAILED' | 'CANCELLED';
  vehicle: Vehicle & { brand: Brand };
}

export const fetchVehicles = (params?: Record<string, string>) =>
  api.get<Vehicle[]>('/vehicles', { params }).then((r) => r.data);

export const fetchVehicle = (id: string) =>
  api.get<Vehicle>(`/vehicles/${id}`).then((r) => r.data);

export const fetchBrands = () =>
  api.get<Brand[]>('/vehicles/brands').then((r) => r.data);

export const fetchFilterMeta = () =>
  api
    .get<{ years: number[]; rangeMin: number; rangeMax: number }>('/vehicles/filters/meta')
    .then((r) => r.data);

export const initiatePayment = (data: {
  vehicleId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
}) =>
  api
    .post<{ redirectUrl: string; orderId: string }>('/payments/initiate', data)
    .then((r) => r.data);

export const fetchOrderStatus = (orderId: string) =>
  api.get<Order>(`/payments/status/${orderId}`).then((r) => r.data);
