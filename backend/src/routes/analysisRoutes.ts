import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { AnalysisController } from '../controllers/analysis';

const router = Router();

// Request analysis for a conversation
router.post('/analyze/:roomId', authenticate, AnalysisController.requestAnalysis);

// Get analysis by room ID
router.get('/analysis/:roomId', authenticate, AnalysisController.getAnalysisByRoom);

// Get user's reports
router.get('/reports', authenticate, AnalysisController.getUserReports);

// Get user statistics
router.get('/stats', authenticate, AnalysisController.getUserStats);

// Get specific report
router.get('/report/:reportId', authenticate, AnalysisController.getReport);

// ✅ Health check for analysis service
router.get('/analysis-health', authenticate, AnalysisController.checkAnalysisHealth);

export default router;