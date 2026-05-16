import { Router } from 'express';
import express from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';
import { paymentLimiter } from '../middleware/rateLimiter.js';
import {
  initPayment, verifyPayment, listTransactions, webhook, initSchema,
} from '../controllers/paymentController.js';

const r = Router();

// Webhook MUST be raw + public
r.post('/webhook', express.raw({ type: '*/*' }), webhook);

r.use(requireAuth);
r.post('/init', paymentLimiter, validate(initSchema), initPayment);
r.get('/verify/:reference', paymentLimiter, verifyPayment);
r.get('/transactions', listTransactions);

export default r;
