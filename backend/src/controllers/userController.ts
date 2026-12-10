// backend/src/controllers/userController.ts
import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { User } from '../models/User';

// ============ STATS ============

export const getUserProfile = async (req: Request, res: Response) => {
  try {
    const userId = req.params.id || req.userId;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }

    const user = await User.findById(userId).select('username createdAt stats');
    if (!user) return res.status(404).json({ error: 'User not found' });

    return res.json({
      user: {
        _id: user._id,
        username: user.username,
        createdAt: user.createdAt,
      },
      stats: user.stats,
      isOwner: String(user._id) === req.userId,
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    return res.status(500).json({ error: 'Failed to get user profile' });
  }
};

export const updateClassicStats = (stats: any[], d: any): any[] => {
  stats[0] += 1;
  stats[2][0] += 1;
  stats[2][1].push(d.linguistic);
  stats[2][2][0].push(d.critical[0]);
  stats[2][2][1].push(d.critical[1]);
  d.social.forEach((v: number, i: number) => stats[2][3][i].push(v));
  return stats;
};

export const updateChallengeStats = (stats: any[], d: any): any[] => {
  stats[0] += 1;
  const c = stats[1];
  c[0] += 1;
  c[1].push(d.honesty);
  c[2].push(d.trust);
  c[3].push(d.intuition);
  c[4].push(d.deduction);
  c[5].push(d.doubt);
  c[6].push(d.pickPrediction);
  c[7].push(d.guessPrediction);
  c[8].push(d.consistency);
  d.originalPick === 'R' ? c[9][0]++ : c[9][1]++;
  d.finalPick === 'R' ? c[10][0]++ : c[10][1]++;
  c[11].push(d.linguistic);
  c[12][0].push(d.critical[0]);
  c[12][1].push(d.critical[1]);
  d.social.forEach((v: number, i: number) => c[13][i].push(v));
  return stats;
};

// ============ EXPORT REQUESTS ============
export const getExportRequests = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const now = Date.now();
    const twoDaysAgo = now - 48 * 60 * 60 * 1000;
    const weekAgo = now - 7 * 24 * 60 * 60 * 1000;

    // Auto-approve pending entries older than 48h
    await User.updateOne(
      { _id: userId },
      { $set: { 'exportRequests.$[e].4': 1 } },
      { arrayFilters: [{ 'e.4': 0, 'e.3': { $lt: twoDaysAgo } }] }
    );

    // Cleanup: remove any entry older than 7 days (any status)
    await User.updateOne(
      { _id: userId },
      { $pull: { exportRequests: { 3: { $lt: weekAgo } } } }
    );

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const requests = user.exportRequests || [];
    const formattedRequests = requests.map((r: any) => ({
      roomId: r[0],
      requestedBy: r[1],
      receivedBy: r[2],
      requestedAt: r[3],
      status: r[4],
    }));

    res.json({ requests: formattedRequests });
  } catch (error: any) {
    console.error('❌ Get export requests error:', error);
    res.status(500).json({ error: error.message });
  }
};

export const handleExportRequest = async (req: Request, res: Response) => {
  try {
    const { roomId, receiverId, consent } = req.body;
    const userId = (req as any).userId;

    console.log('📤 Export request received:', { roomId, receiverId, consent, userId });

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (consent !== undefined) {
      const user = await User.findById(userId);
      if (!user) return res.status(404).json({ error: 'User not found' });

      const idx = user.exportRequests.findIndex((r: any) => r[0] === roomId);
      if (idx === -1) return res.status(404).json({ error: 'Request not found' });

      const request = user.exportRequests[idx];
      const [, requestedBy, receivedBy] = request;

      if (receivedBy !== userId) {
        return res.status(403).json({ error: 'Only the receiver can respond' });
      }

      const newStatus = consent === true ? 1 : 2;
      const now = Date.now();

      await User.updateOne(
        { _id: userId },
        { $set: { [`exportRequests.${idx}.4`]: newStatus, updatedAt: now } }
      );

      const otherUser = await User.findById(requestedBy);
      if (otherUser) {
        const otherIdx = otherUser.exportRequests.findIndex((r: any) => r[0] === roomId);
        if (otherIdx !== -1) {
          await User.updateOne(
            { _id: requestedBy },
            { $set: { [`exportRequests.${otherIdx}.4`]: newStatus, updatedAt: now } }
          );
        }
      }

      const io = req.app.get('io');
      io.to(`user_${requestedBy}`).emit('exportResponse', { roomId, status: newStatus });
      io.to(`user_${receivedBy}`).emit('exportResponse', { roomId, status: newStatus });

      console.log(`✅ Export ${newStatus === 1 ? 'approved' : 'rejected'} for room:`, roomId);
      return res.json({ success: true, status: newStatus });
    }

    const requester = await User.findById(userId);
    if (!requester) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (!receiverId) {
      return res.status(400).json({ error: 'receiverId required' });
    }

    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({ error: 'Receiver not found' });
    }

    const existing = requester.exportRequests.find((r: any) => r[0] === roomId);
    if (existing) {
      const status = existing[4];
      if (status === 0) {
        return res.status(400).json({ error: 'Request already pending' });
      } else if (status === 1) {
        return res.status(400).json({ error: 'Request already approved' });
      } else if (status === 2) {
        return res.status(400).json({ error: 'Request was rejected' });
      }
    }

    const now = Date.now();
    const request = [roomId, userId, receiverId, now, 0];

    requester.exportRequests.push(request);
    requester.updatedAt = now;
    await requester.save();

    receiver.exportRequests.push(request);
    receiver.updatedAt = now;
    await receiver.save();

    const io = req.app.get('io');
    io.to(`user_${receiverId}`).emit('exportRequested', {
      roomId,
      requestedBy: userId
    });

    console.log('✅ Export request created successfully for room:', roomId);
    res.json({ success: true });
  } catch (error: any) {
    console.error('❌ Export error:', error);
    res.status(500).json({ error: error.message });
  }
};

// TEST — reset export requests for a room
export const resetExport = async (req: Request, res: Response) => {
  try {
    const { roomId } = req.body;
    const userId = (req as any).userId;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    user.exportRequests = user.exportRequests.filter((r: any) => r[0] !== roomId);
    user.updatedAt = Date.now();
    await user.save();

    res.json({ success: true, message: 'Export request reset' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};