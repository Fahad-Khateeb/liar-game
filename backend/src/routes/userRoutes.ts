// backend/src/routes/userRoutes.ts
import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  getStats,
  updateStats,
  getExportRequests,
  handleExportRequest,
  resetExport,
} from '../controllers/userController';

const router = Router();

router.get('/stats', authenticate, getStats);
router.put('/stats', authenticate, updateStats);
router.get('/export/requests', authenticate, getExportRequests);
router.post('/export/request', authenticate, handleExportRequest);
router.post('/export/reset', authenticate, resetExport);
export default router;