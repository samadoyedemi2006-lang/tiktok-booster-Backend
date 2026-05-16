import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';
import { createCampaign, myCampaigns, cancelCampaign, createCampaignSchema } from '../controllers/campaignController.js';

const r = Router();
r.use(requireAuth);
r.post('/', validate(createCampaignSchema), createCampaign);
r.get('/mine', myCampaigns);
r.post('/:id/cancel', cancelCampaign);
export default r;
