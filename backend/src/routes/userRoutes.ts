// backend/src/routes/userRoutes.ts
import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  getUserProfile,
  getExportRequests,
  handleExportRequest,
} from '../controllers/userController';

const router = Router();

router.get('/profile', authenticate, getUserProfile);
router.get('/:id', authenticate, getUserProfile);
router.get('/export/requests', authenticate, getExportRequests);
router.post('/export/request', authenticate, handleExportRequest);
export default router;