import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';
import { getBalance, getStats, updateProfile, updateProfileSchema } from '../controllers/userController.js';

const r = Router();
r.use(requireAuth);
r.get('/balance', getBalance);
r.get('/stats', getStats);
r.patch('/profile', validate(updateProfileSchema), updateProfile);
export default r;
