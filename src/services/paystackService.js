import axios from 'axios';
import crypto from 'crypto';
import { env } from '../config/env.js';

const api = axios.create({
  baseURL: 'https://api.paystack.co',
  headers: { Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}` },
});

export const initializeTransaction = async ({ email, amountNGN, reference, callbackUrl, metadata }) => {
  const { data } = await api.post('/transaction/initialize', {
    email,
    amount: Math.round(amountNGN * 100), // kobo
    reference,
    callback_url: callbackUrl,
    metadata,
  });
  return data.data; // { authorization_url, access_code, reference }
};

export const verifyTransaction = async (reference) => {
  const { data } = await api.get(`/transaction/verify/${encodeURIComponent(reference)}`);
  return data.data;
};

export const verifyWebhookSignature = (rawBody, signature) => {
  const hash = crypto
    .createHmac('sha512', env.PAYSTACK_SECRET_KEY)
    .update(rawBody)
    .digest('hex');
  return hash === signature;
};
