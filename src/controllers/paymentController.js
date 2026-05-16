import { z } from 'zod';
import crypto from 'crypto';
import { env } from '../config/env.js';
import { Transaction } from '../models/Transaction.js';
import { ApiError } from '../middleware/errorHandler.js';
import { initializeTransaction, verifyTransaction, verifyWebhookSignature } from '../services/paystackService.js';
import { creditCoins } from '../services/coinService.js';

export const initSchema = z.object({
  coins: z.number().int().min(10).max(1000000),
});

export const initPayment = async (req, res) => {
  const { coins } = req.body;
  const amountNGN = coins * env.PRICE_PER_COIN_NGN;
  const reference = `TB-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;

  await Transaction.create({
    userId: req.user._id,
    type: 'purchase',
    coins,
    amountNGN,
    paystackRef: reference,
    status: 'pending',
  });

  const callbackUrl = `${env.CLIENT_ORIGIN}/buy-coins?reference=${reference}`;
  const data = await initializeTransaction({
    email: req.user.email,
    amountNGN,
    reference,
    callbackUrl,
    metadata: { userId: req.user._id.toString(), coins },
  });

  res.json({ authorizationUrl: data.authorization_url, reference });
};

const creditOnce = async ({ reference, userId, coins, amountNGN }) => {
  const tx = await Transaction.findOne({ paystackRef: reference });
  if (!tx) throw new ApiError(404, 'Transaction not found');
  if (tx.status === 'success') return tx; // idempotent
  tx.status = 'success';
  await tx.save();
  await creditCoins({
    userId: userId || tx.userId,
    coins: coins || tx.coins,
    type: 'purchase',
    amountNGN: amountNGN || tx.amountNGN,
    paystackRef: `${reference}-credit`,
  });
  return tx;
};

export const verifyPayment = async (req, res) => {
  const { reference } = req.params;
  const data = await verifyTransaction(reference);
  if (data?.status !== 'success') {
    return res.status(400).json({ error: 'Payment not successful', status: data?.status });
  }
  await creditOnce({ reference });
  res.json({ ok: true });
};

// Webhook needs raw body — mounted with express.raw at the route level
export const webhook = async (req, res) => {
  const signature = req.headers['x-paystack-signature'];
  const raw = req.body; // Buffer
  if (!verifyWebhookSignature(raw, signature)) {
    return res.status(401).send('invalid signature');
  }
  const event = JSON.parse(raw.toString('utf8'));
  if (event.event === 'charge.success') {
    const reference = event.data.reference;
    try {
      await creditOnce({ reference });
    } catch (e) {
      // ignore unknown refs
    }
  }
  res.sendStatus(200);
};

export const listTransactions = async (req, res) => {
  const list = await Transaction.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();
  res.json({ transactions: list });
};
