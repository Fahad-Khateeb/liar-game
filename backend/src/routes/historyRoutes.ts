import { Router } from 'express';
import DebateHistory from '../models/DebateHistory';
import { authenticate } from '../middleware/auth';

const router = Router();

// Get all debates for a user
router.get('/', authenticate, async (req, res) => {
  try {
    const userId = req.userId;
    const debates = await DebateHistory.find({
      'participants.userId': userId,
      status: 'completed'
    })
    .sort({ endedAt: -1 })
    .select('roomId topic participants duration endedAt');
    
    res.json(debates);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch debate history' });
  }
});

// Get a specific debate by roomId
router.get('/:roomId', authenticate, async (req, res) => {
  try {
    const { roomId } = req.params;
    const userId = req.userId;
    
    const debate = await DebateHistory.findOne({ 
      roomId,
      'participants.userId': userId
    });
    
    if (!debate) {
      return res.status(404).json({ error: 'Debate not found' });
    }
    
    res.json(debate);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch debate' });
  }
});

export default router;