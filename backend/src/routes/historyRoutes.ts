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

// Request to export debate log
router.post('/:roomId/export-request', authenticate, async (req, res) => {
  try {
    const { roomId } = req.params;
    const userId = req.userId;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    const debate = await DebateHistory.findOne({ roomId });
    if (!debate) {
      return res.status(404).json({ error: 'Debate not found' });
    }
    
    // Check if user is a participant
    const isParticipant = debate.participants.some(p => p.userId === userId);
    if (!isParticipant) {
      return res.status(403).json({ error: 'Only participants can export' });
    }
    
    // Check if already exported
    if (debate.exportedBy) {
      return res.status(400).json({ error: 'Already exported' });
    }
    
    // Check if there's already a pending request
    const currentStatus = debate.exportRequested?.status || 'none';
    if (currentStatus === 'pending') {
      return res.status(400).json({ 
        error: 'Export already requested and pending',
        expiresAt: debate.exportRequested?.requestedAt 
          ? new Date(new Date(debate.exportRequested.requestedAt).getTime() + 48 * 60 * 60 * 1000)
          : null
      });
    }
    
    // Create the request
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 48 * 60 * 60 * 1000); // 48 hours
    
    debate.exportRequested = {
      requestedBy: userId,
      requestedAt: now,
      status: 'pending'
    };
    
    // Requester auto-consents, others start with false
    debate.exportConsent = debate.participants.map(p => ({
      userId: p.userId,
      consented: p.userId === userId,
      respondedAt: p.userId === userId ? now : null
    }));
    
    await debate.save();

    const io = req.app.get('io');
    const requestingUser = debate.participants.find(p => p.userId === userId);
    const otherParticipants = debate.participants.filter(p => p.userId !== userId);

    // Notify ONLY the other participants
    if (io) {
      otherParticipants.forEach(participant => {
        const userRoom = `user_${participant.userId}`;
        io.to(userRoom).emit('exportRequested', {
          roomId,
          requestedBy: requestingUser?.username || 'A participant',
          requestedAt: now,
          expiresAt: expiresAt,
          isInDebate: false
        });
        console.log(`🔔 Export request notification sent to ${participant.username}`);
      });
    }
    
    console.log('✅ Export request created:', {
      roomId,
      requestedBy: userId,
      expiresAt: expiresAt,
      consent: debate.exportConsent
    });
    
    res.json({ 
      message: 'Export request sent', 
      status: 'pending',
      expiresAt: expiresAt
    });
  } catch (error) {
    console.error('Export request error:', error);
    res.status(500).json({ error: 'Failed to request export' });
  }
});

// Respond to export request
router.post('/:roomId/export-respond', authenticate, async (req, res) => {
  try {
    const { roomId } = req.params;
    const { consent } = req.body;
    const userId = req.userId;
    
    console.log('📝 Export respond request:', { roomId, userId, consent });
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    const debate = await DebateHistory.findOne({ roomId });
    if (!debate) {
      return res.status(404).json({ error: 'Debate not found' });
    }
    
    console.log('🔍 Current debate state:', {
      roomId: debate.roomId,
      exportStatus: debate.exportRequested?.status,
      requestedBy: debate.exportRequested?.requestedBy,
      consent: debate.exportConsent
    });
    
    // Check if user is a participant
    const isParticipant = debate.participants.some(p => p.userId === userId);
    if (!isParticipant) {
      console.log('❌ User is not a participant:', userId);
      return res.status(403).json({ error: 'Not a participant' });
    }
    
    // Check if request exists and is pending
    if (!debate.exportRequested || debate.exportRequested.status !== 'pending') {
      console.log('❌ No pending export request. Status:', debate.exportRequested?.status);
      return res.status(400).json({ error: 'No pending export request' });
    }
    
    // Check if this user has already responded
    const existingConsent = debate.exportConsent?.find(c => c.userId === userId);
    if (existingConsent && existingConsent.respondedAt !== null) {
      // If it's the requester, they auto-consented
      if (userId === debate.exportRequested.requestedBy) {
        console.log('ℹ️ Requester already auto-consented');
        return res.json({ 
          status: 'pending',
          message: 'You already auto-consented to this request',
          alreadyResponded: true,
          consented: true
        });
      }
      console.log('❌ User already responded:', { userId, consented: existingConsent.consented, respondedAt: existingConsent.respondedAt });
      return res.status(400).json({ error: 'You have already responded to this request' });
    }
    
    // Check expiration (48-hour window)
    const requestedAt = debate.exportRequested.requestedAt;
    if (!requestedAt) {
      return res.status(400).json({ error: 'Invalid request date' });
    }
    const expiresAt = new Date(new Date(requestedAt).getTime() + 48 * 60 * 60 * 1000);
    if (new Date() > expiresAt) {
      console.log('⏰ Export request expired, auto-approving...');
      // Auto-approve on expiry
      debate.exportRequested.status = 'approved';
      
      debate.exportConsent.forEach(c => {
        if (c.respondedAt === null) {
          c.consented = true;
          c.respondedAt = new Date();
        }
      });
      
      await debate.save();
      
      const io = req.app.get('io');
      if (io) {
        debate.participants.forEach(p => {
          io.to(`user_${p.userId}`).emit('exportResponse', {
            roomId,
            status: 'approved',
            message: 'Export auto-approved (48-hour window passed)'
          });
        });
      }
      
      return res.json({ 
        status: 'approved', 
        message: 'Auto-approved (48-hour window passed)' 
      });
    }
    
    // Update consent for the responding user
    console.log('✅ Updating consent for user:', userId, 'consent:', consent);
    
    if (!debate.exportConsent) {
      debate.exportConsent = [];
    }
    
    const consentEntry = debate.exportConsent.find(c => c.userId === userId);
    if (consentEntry) {
      consentEntry.consented = consent;
      consentEntry.respondedAt = new Date();
      console.log('✅ Updated existing consent entry:', consentEntry);
    } else {
      debate.exportConsent.push({
        userId,
        consented: consent,
        respondedAt: new Date()
      });
      console.log('✅ Created new consent entry');
    }
    
    await debate.save();
    console.log('✅ Debate saved successfully');
    
    // Check if ALL participants have responded (including auto-consented requester)
    const allResponded = debate.participants.every(p => {
      const consent = debate.exportConsent.find(c => c.userId === p.userId);
      return consent?.respondedAt !== null;
    });
    
    console.log('📊 Response status:', {
      allResponded,
      participants: debate.participants.length,
      responded: debate.exportConsent.filter(c => c.respondedAt !== null).length
    });
    
    let newStatus: 'pending' | 'approved' | 'rejected' = debate.exportRequested.status;
    let message = '';
    
    if (allResponded) {
      const allConsented = debate.exportConsent.every(c => c.consented === true);
      console.log('📊 All responded, all consented:', allConsented);
      if (allConsented) {
        newStatus = 'approved';
        message = 'Export approved! You can now publish.';
      } else {
        newStatus = 'rejected';
        message = 'Export rejected.';
      }
    } else {
      message = 'Waiting for other participants.';
    }
    
    if (debate.exportRequested.status !== newStatus) {
      debate.exportRequested.status = newStatus;
      await debate.save();
      console.log('✅ Status updated to:', newStatus);
    }
    
    // Notify all participants
    const io = req.app.get('io');
    if (io) {
      debate.participants.forEach(p => {
        io.to(`user_${p.userId}`).emit('exportResponse', {
          roomId,
          status: newStatus,
          message: message,
          approvedBy: userId
        });
      });
      console.log(`🔔 Export response notification sent to all participants`);
    }
    
    res.json({ status: newStatus, message });
  } catch (error) {
    console.error('❌ Export respond error:', error);
    res.status(500).json({ error: 'Failed to respond to export request' });
  }
});

// Get export status
router.get('/:roomId/export-status', authenticate, async (req, res) => {
  try {
    const { roomId } = req.params;
    const userId = req.userId;
    
    const debate = await DebateHistory.findOne({ roomId });
    if (!debate) {
      return res.status(404).json({ error: 'Debate not found' });
    }
    
    const isParticipant = debate.participants.some(p => p.userId === userId);
    if (!isParticipant) {
      return res.status(403).json({ error: 'Not a participant' });
    }
    
    let status = 'none';
    let requestedBy = null;
    let requestedAt = null;
    let isRequester = false;
    let myConsent = null;
    let hasResponded = false;
    
    if (debate.exportRequested) {
      status = debate.exportRequested.status || 'none';
      requestedBy = debate.exportRequested.requestedBy || null;
      requestedAt = debate.exportRequested.requestedAt || null;
      
      if (status === 'pending' && requestedBy === userId) {
        isRequester = true;
      }
      
      if (debate.exportConsent) {
        const consentEntry = debate.exportConsent.find(c => c.userId === userId);
        if (consentEntry) {
          myConsent = consentEntry.consented;
          hasResponded = consentEntry.respondedAt !== null;
        }
      }
    }
    
    // If no request exists
    if (!debate.exportRequested || status === 'none') {
      return res.json({
        canExport: !debate.exportedBy,
        exportStatus: 'none',
        isRequester: false,
        requestedBy: null,
        requestedAt: null,
        myConsent: null,
        hasResponded: false,
        expiresAt: null
      });
    }
    
    // ✅ Check expiration for pending (48 hours)
    if (status === 'pending' && requestedAt) {
      const expiresAt = new Date(new Date(requestedAt).getTime() + 48 * 60 * 60 * 1000);
      if (new Date() > expiresAt) {
        // ✅ Auto-approve on expiry
        debate.exportRequested.status = 'approved';
        
        // ✅ Auto-consent for all participants who haven't responded
        if (debate.exportConsent) {
          debate.exportConsent.forEach(c => {
            if (c.respondedAt === null) {
              c.consented = true;
              c.respondedAt = new Date();
            }
          });
        }
        
        await debate.save();
        status = 'approved';
        
        // ✅ Notify participants of auto-approval
        const io = req.app.get('io');
        if (io) {
          debate.participants.forEach(p => {
            io.to(`user_${p.userId}`).emit('exportResponse', {
              roomId,
              status: 'approved',
              message: 'Export auto-approved (48-hour window passed)'
            });
          });
        }
      }
    }
    
    // Get requester username
    let requestedByUsername = null;
    if (requestedBy) {
      const user = debate.participants.find(p => p.userId === requestedBy);
      requestedByUsername = user?.username || null;
    }
    
    // Calculate expiresAt safely (48 hours)
    let expiresAtValue = null;
    if (requestedAt) {
      expiresAtValue = new Date(new Date(requestedAt).getTime() + 48 * 60 * 60 * 1000);
    }
    
    res.json({
      canExport: !debate.exportedBy,
      exportStatus: status,
      isRequester: isRequester,
      requestedBy: requestedByUsername,
      requestedAt: requestedAt,
      myConsent: myConsent,
      hasResponded: hasResponded,
      expiresAt: expiresAtValue
    });
  } catch (error) {
    console.error('Export status error:', error);
    res.status(500).json({ error: 'Failed to get export status' });
  }
});

// Publish the log to forum (after approval)
router.post('/:roomId/publish', authenticate, async (req, res) => {
  try {
    const { roomId } = req.params;
    const userId = req.userId;
    
    const debate = await DebateHistory.findOne({ roomId });
    if (!debate) {
      return res.status(404).json({ error: 'Debate not found' });
    }
    
    // Check if already published
    if (debate.exportedBy) {
      return res.status(400).json({ error: 'Already published' });
    }
    
    // Check if approved
    if (debate.exportRequested.status !== 'approved') {
      return res.status(400).json({ error: 'Not approved yet' });
    }
    
    // Check if user is participant
    const isParticipant = debate.participants.some(p => p.userId === userId);
    if (!isParticipant) {
      return res.status(403).json({ error: 'Not a participant' });
    }
    
    // Mark as exported
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    debate.exportedBy = userId;
    debate.exportedAt = new Date();
    await debate.save();
    
    // Format the log for forum post
    const formattedLog = formatDebateLog(debate);
    
    res.json({
      message: 'Ready to publish',
      roomId,
      log: formattedLog,
      participants: debate.participants,
      topic: debate.topic
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to publish' });
  }
});

// Delete a debate log (only for the user's own copy)
router.delete('/:roomId', authenticate, async (req, res) => {
  try {
    const { roomId } = req.params;
    const userId = req.userId;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    const debate = await DebateHistory.findOne({ roomId });
    if (!debate) {
      return res.status(404).json({ error: 'Debate not found' });
    }
    
    // Check if user is a participant
    const isParticipant = debate.participants.some(p => p.userId === userId);
    if (!isParticipant) {
      return res.status(403).json({ error: 'Not a participant' });
    }
    
    // ✅ If there's a pending export request, auto-consent
    if (debate.exportRequested?.status === 'pending') {
      const requesterId = debate.exportRequested.requestedBy;
      if (requesterId && requesterId !== userId) {
        // User is deleting their copy, auto-consent to export
        const consentEntry = debate.exportConsent?.find(c => c.userId === userId);
        if (consentEntry) {
          consentEntry.consented = true;
          consentEntry.respondedAt = new Date();
          await debate.save();
          
          // Check if all consented now
          const respondedEntries = debate.exportConsent?.filter(c => c.respondedAt !== null) || [];
          const allConsented = respondedEntries.every(c => c.consented === true);
          if (allConsented && respondedEntries.length === debate.participants.length) {
            debate.exportRequested.status = 'approved';
            await debate.save();
            
            // Notify participants
            const io = req.app.get('io');
            if (io) {
              io.to(debate.participants.map(p => p.userId)).emit('exportResponse', {
                roomId,
                status: 'approved',
                message: 'Export approved! You can now publish.'
              });
            }
          }
        }
      }
    }
    
    // ✅ Remove the user's data (anonymize their messages)
    debate.participants = debate.participants.filter(p => p.userId !== userId);
    debate.messages = debate.messages.map(m => ({
      ...m,
      username: m.userId === userId ? '[Deleted User]' : m.username,
      text: m.userId === userId ? '[Message deleted]' : m.text
    }));
    
    // If no participants left, delete the entire debate
    if (debate.participants.length === 0) {
      await DebateHistory.deleteOne({ roomId });
      return res.json({ message: 'Debate deleted' });
    }
    
    await debate.save();
    res.json({ message: 'Debate removed from your history' });
  } catch (error) {
    console.error('Delete debate error:', error);
    res.status(500).json({ error: 'Failed to delete debate' });
  }
});

// Helper to format debate log
function formatDebateLog(debate: any) {
  const header = `📜 Debate Log\nTopic: ${debate.topic.title}\nDate: ${new Date(debate.endedAt).toLocaleString()}\nDuration: ${debate.duration}s\n\n`;
  
  const messages = debate.messages.map((m: any) => {
    const time = new Date(m.timestamp).toLocaleTimeString();
    return `[${time}] ${m.username}: ${m.text}`;
  }).join('\n');
  
  return header + messages;
}

export default router;