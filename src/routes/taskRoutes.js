import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { nextTask, markComplete } from '../controllers/taskController.js';

const r = Router();
r.use(requireAuth);
r.get('/next', nextTask);
r.post('/:campaignId/complete', markComplete);
export default r;
