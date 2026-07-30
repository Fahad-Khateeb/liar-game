import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { AnalysisController } from '../controllers/analysisController';

const router = Router();

// Request analysis for a debate (authenticated)
router.post('/analyze/:roomId', authenticate, AnalysisController.requestAnalysis);

// Get analysis by roomId
router.get('/analysis/:roomId', authenticate, AnalysisController.getAnalysisByRoom);

// Get user's analysis reports (with pagination)
router.get('/reports', authenticate, AnalysisController.getUserReports);

// Get user statistics
router.get('/stats', authenticate, AnalysisController.getUserStats);

// Get a specific report by ID
router.get('/report/:reportId', authenticate, AnalysisController.getReport);

export default router;