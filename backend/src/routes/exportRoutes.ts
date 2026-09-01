// backend/src/routes/exportRoutes.ts
import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import PendingExportRequest from '../models/PendingExportRequest';

const router = Router();

router.get('/pending', authenticate, async (req, res) => {
  try {
    const userId = req.userId;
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

router.post('/update', authenticate, async (req, res) => {
  try {
    const { roomId, consent } = req.body;
    const userId = req.userId;
    
    let request = await PendingExportRequest.findOne({ roomId });
    
    if (!request) {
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
      console.log(`📤 Export request: userId=${userId}, receiverId=${receiverId}`);
      
      const io = req.app.get('io');

      const room = io.sockets.adapter.rooms.get(`user_${receiverId}`);
      console.log(`📤 user_${receiverId} room has ${room?.size || 0} sockets`);
      
      // Emit to both private room and conversation room
      io.to(`user_${receiverId}`).emit('exportRequested', {
        roomId,
        requestedBy: userId,
        requestedByUsername: req.username || 'A participant'
      });
      
      // Also emit to the conversation room as fallback
      io.to(roomId).emit('exportRequested', {
        roomId,
        requestedBy: userId,
        requestedByUsername: req.username || 'A participant'
      });
      
      console.log(`📤 exportRequested sent to user_${receiverId} and room ${roomId}`);
      
      return res.json({ request, action: 'created' });
    }
    
    if (request.receivedBy === userId) {
      request.status = 'approved';
      await request.save();
      
      const io = req.app.get('io');
      io.to(`user_${request.requestedBy}`).emit('exportResponse', {
        roomId,
        status: 'approved'
      });
      io.to(`user_${userId}`).emit('exportResponse', {
        roomId,
        status: 'approved'
      });
      
      return res.json({ request, action: 'auto-approved' });
    }

    if (request.receivedBy !== userId) {
      return res.status(403).json({ error: 'Only the receiver can respond' });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({ error: `Request already ${request.status}` });
    }

    if (consent === false) {
      request.status = 'rejected';
    } else {
      request.status = 'approved';
    }
    await request.save();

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