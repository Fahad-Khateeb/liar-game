// backend/src/routes/analysisRoutes.ts
import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { AnalysisController } from '../controllers/analysis';

const router = Router();

// Request analysis for a conversation
router.post('/analyze/:roomId', authenticate, AnalysisController.requestAnalysis);

// Get user statistics
router.get('/stats', authenticate, AnalysisController.getUserStatistics);

// ✅ Health check for analysis service
router.get('/analysis-health', authenticate, AnalysisController.checkAnalysisHealth);

export default router;