// backend/src/routes/analysisRoutes.ts

import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { analyzeConversation } from '../controllers/analysisController';

const router = Router();

router.post('/analyze', authenticate, analyzeConversation);

export default router;