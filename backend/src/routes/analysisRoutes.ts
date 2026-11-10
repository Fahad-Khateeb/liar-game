// backend/src/routes/analysisRoutes.ts

import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { analyzeConversation, getStats } from '../controllers/analysisController';

const router = Router();

router.post('/analyze', authenticate, analyzeConversation);
router.get('/stats', authenticate, getStats);

export default router;