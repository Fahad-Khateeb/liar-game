// backend/src/routes/exportRoutes.ts
import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import PendingExportRequest from '../models/PendingExportRequest';

const router = Router();

// GET /pending - Check pending export requests for current user
router.get('/pending', authenticate, async (req, res) => {
  try {
    const userId = req.userId;
    
    // Find all requests where user is involved (requestedBy OR receivedBy)
    const requests = await PendingExportRequest.find({
      $or: [
        { requestedBy: userId },
        { receivedBy: userId }
      ]
    });
    
    res.json({ requests });
  } catch (error) {
    console.error('❌ Failed to fetch export requests:', error);
    res.status(500).json({ error: 'Failed to fetch export requests' });
  }
});

// POST /update - Create or update an export request
router.post('/update', authenticate, async (req, res) => {
  try {
    const { roomId, consent } = req.body;
    const userId = req.userId;
    
    // Find existing request
    let request = await PendingExportRequest.findOne({ roomId });
    
    // --- CASE 1: No request exists → CREATE NEW ---
    if (!request) {
      // Need to know the receiver's userId (other participant)
      // This must be passed from frontend (from localStorage log)
      const { receiverId } = req.body;
      if (!receiverId) {
        return res.status(400).json({ error: 'receiverId is required' });
      }
      
      const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);
      request = new PendingExportRequest({
        roomId,
        requestedBy: userId,
        receivedBy: receiverId,
        status: 'pending',
        expiresAt
      });
      await request.save();
      
      // Emit socket notification to receiver
      const io = req.app.get('io');
      io.to(`user_${receiverId}`).emit('exportRequested', {
        roomId,
        requestedBy: userId
      });
      
      return res.json({ request, action: 'created' });
    }
    
    // --- CASE 2: Request exists → UPDATE ---
    
    // Check if current user is the receiver (only receiver can respond)
    if (request.receivedBy !== userId) {
      return res.status(403).json({ 
        error: 'Only the receiver can respond to this request' 
      });
    }
    
    // Check if already responded
    if (request.status !== 'pending') {
      return res.status(400).json({ 
        error: `Request already ${request.status}` 
      });
    }
    
    // Update status based on consent
    if (consent === false) {
      request.status = 'rejected';
    } else {
      request.status = 'approved';
    }
    
    await request.save();
    
    // Emit socket notification to requester
    const io = req.app.get('io');
    io.to(`user_${request.requestedBy}`).emit('exportResponse', {
      roomId,
      status: request.status
    });
    
    res.json({ request, action: 'updated' });
    
  } catch (error) {
    console.error('❌ Failed to update export request:', error);
    res.status(500).json({ error: 'Failed to update export request' });
  }
});

export default router;