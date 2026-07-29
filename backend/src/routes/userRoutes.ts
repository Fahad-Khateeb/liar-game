// backend/src/routes/userRoutes.ts
import { Router } from 'express';
import User from '../models/User';
import { authenticate } from '../middleware/auth';

const router = Router();

// Get user by ID (public profile)
router.get('/:userId', authenticate, async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId).select('-password -__v');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

export default router;