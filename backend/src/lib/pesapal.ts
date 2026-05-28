import axios from 'axios';

const BASE = process.env.PESAPAL_API_URL!;
const KEY = process.env.PESAPAL_CONSUMER_KEY!;
const SECRET = process.env.PESAPAL_CONSUMER_SECRET!;

let cachedToken: { token: string; expiresAt: number } | null = null;

export async function getToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) return cachedToken.token;
  const res = await axios.post(`${BASE}/api/Auth/RequestToken`, { consumer_key: KEY, consumer_secret: SECRET });
  const { token, expiryDate } = res.data as { token: string; expiryDate: string };
  cachedToken = { token, expiresAt: new Date(expiryDate).getTime() - 60_000 };
  return token;
}

export async function registerIpn(ipnUrl: string): Promise<string> {
  const token = await getToken();
  const res = await axios.post(
    `${BASE}/api/URLSetup/RegisterIPN`,
    { url: ipnUrl, ipn_notification_type: 'POST' },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return (res.data as { ipn_id: string }).ipn_id;
}

export interface SubmitOrderParams {
  orderId: string;
  amount: number;
  currency: string;
  description: string;
  callbackUrl: string;
  ipnId: string;
  customerEmail: string;
  customerPhone: string;
  customerFirstName: string;
  customerLastName: string;
}

export async function submitOrder(params: SubmitOrderParams) {
  const token = await getToken();
  const payload = {
    id: params.orderId,
    currency: params.currency,
    amount: params.amount,
    description: params.description,
    callback_url: params.callbackUrl,
    notification_id: params.ipnId,
    billing_address: {
      email_address: params.customerEmail,
      phone_number: params.customerPhone,
      first_name: params.customerFirstName,
      last_name: params.customerLastName,
    },
  };
  const res = await axios.post(`${BASE}/api/Transactions/SubmitOrderRequest`, payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data as { order_tracking_id: string; merchant_reference: string; redirect_url: string };
}

export async function getTransactionStatus(orderTrackingId: string) {
  const token = await getToken();
  const res = await axios.get(`${BASE}/api/Transactions/GetTransactionStatus?orderTrackingId=${orderTrackingId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data as {
    payment_status_description: string;
    orderNotificationType: string;
    merchantReference: string;
  };
}
