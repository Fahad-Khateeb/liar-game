import { Router } from 'express';
import ConversationHistory from '../models/ConversationHistory';
import { authenticate } from '../middleware/auth';

const router = Router();

// Get all conversations for a user
router.get('/', authenticate, async (req, res) => {
  try {
    const userId = req.userId;
    const conversations = await ConversationHistory.find({
      'participants.userId': userId,
      status: 'completed'
    })
    .sort({ endedAt: -1 })
    .select('roomId topic participants duration endedAt');
    
    res.json(conversations);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch conversation history' });
  }
});

// Get a specific conversation by roomId
router.get('/:roomId', authenticate, async (req, res) => {
  try {
    const { roomId } = req.params;
    const userId = req.userId;
    
    const conversation = await ConversationHistory.findOne({ 
      roomId,
      'participants.userId': userId
    });
    
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    
    res.json(conversation);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch conversation' });
  }
});

// Request to export conversation log
router.post('/:roomId/export-request', authenticate, async (req, res) => {
  try {
    const { roomId } = req.params;
    const userId = req.userId;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    const conversation = await ConversationHistory.findOne({ roomId });
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    
    // Check if user is a participant
    const isParticipant = conversation.participants.some(p => p.userId === userId);
    if (!isParticipant) {
      return res.status(403).json({ error: 'Only participants can export' });
    }
    
    // Check if already exported
    if (conversation.exportedBy) {
      return res.status(400).json({ error: 'Already exported' });
    }
    
    // Check if there's already a pending request
    const currentStatus = conversation.exportRequested?.status || 'none';
    if (currentStatus === 'pending') {
      return res.status(400).json({ 
        error: 'Export already requested and pending',
        expiresAt: conversation.exportRequested?.requestedAt 
          ? new Date(new Date(conversation.exportRequested.requestedAt).getTime() + 48 * 60 * 60 * 1000)
          : null
      });
    }
    
    // Create the request
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 48 * 60 * 60 * 1000); // 48 hours
    
    conversation.exportRequested = {
      requestedBy: userId,
      requestedAt: now,
      status: 'pending'
    };
    
    // Requester auto-consents, others start with false
    conversation.exportConsent = conversation.participants.map(p => ({
      userId: p.userId,
      consented: p.userId === userId,
      respondedAt: p.userId === userId ? now : null
    }));
    
    await conversation.save();

    const io = req.app.get('io');
    const requestingUser = conversation.participants.find(p => p.userId === userId);
    const otherParticipants = conversation.participants.filter(p => p.userId !== userId);

    // Notify ONLY the other participants
    if (io) {
      otherParticipants.forEach(participant => {
        const userRoom = `user_${participant.userId}`;
        io.to(userRoom).emit('exportRequested', {
          roomId,
          requestedBy: requestingUser?.username || 'A participant',
          requestedAt: now,
          expiresAt: expiresAt,
          isInConversation: false
        });
        console.log(`🔔 Export request notification sent to ${participant.username}`);
      });
    }
    
    console.log('✅ Export request created:', {
      roomId,
      requestedBy: userId,
      expiresAt: expiresAt,
      consent: conversation.exportConsent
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
    
    const conversation = await ConversationHistory.findOne({ roomId });
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    
    console.log('🔍 Current conversation state:', {
      roomId: conversation.roomId,
      exportStatus: conversation.exportRequested?.status,
      requestedBy: conversation.exportRequested?.requestedBy,
      consent: conversation.exportConsent
    });
    
    // Check if user is a participant
    const isParticipant = conversation.participants.some(p => p.userId === userId);
    if (!isParticipant) {
      console.log('❌ User is not a participant:', userId);
      return res.status(403).json({ error: 'Not a participant' });
    }
    
    // Check if request exists and is pending
    if (!conversation.exportRequested || conversation.exportRequested.status !== 'pending') {
      console.log('❌ No pending export request. Status:', conversation.exportRequested?.status);
      return res.status(400).json({ error: 'No pending export request' });
    }
    
    // Check if this user has already responded
    const existingConsent = conversation.exportConsent?.find(c => c.userId === userId);
    if (existingConsent && existingConsent.respondedAt !== null) {
      // If it's the requester, they auto-consented
      if (userId === conversation.exportRequested.requestedBy) {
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
    const requestedAt = conversation.exportRequested.requestedAt;
    if (!requestedAt) {
      return res.status(400).json({ error: 'Invalid request date' });
    }
    const expiresAt = new Date(new Date(requestedAt).getTime() + 48 * 60 * 60 * 1000);
    if (new Date() > expiresAt) {
      console.log('⏰ Export request expired, auto-approving...');
      // Auto-approve on expiry
      conversation.exportRequested.status = 'approved';
      
      conversation.exportConsent.forEach(c => {
        if (c.respondedAt === null) {
          c.consented = true;
          c.respondedAt = new Date();
        }
      });
      
      await conversation.save();
      
      const io = req.app.get('io');
      if (io) {
        conversation.participants.forEach(p => {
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
    
    if (!conversation.exportConsent) {
      conversation.exportConsent = [];
    }
    
    const consentEntry = conversation.exportConsent.find(c => c.userId === userId);
    if (consentEntry) {
      consentEntry.consented = consent;
      consentEntry.respondedAt = new Date();
      console.log('✅ Updated existing consent entry:', consentEntry);
    } else {
      conversation.exportConsent.push({
        userId,
        consented: consent,
        respondedAt: new Date()
      });
      console.log('✅ Created new consent entry');
    }
    
    await conversation.save();
    console.log('✅ Conversation saved successfully');
    
    // Check if ALL participants have responded (including auto-consented requester)
    const allResponded = conversation.participants.every(p => {
      const consent = conversation.exportConsent.find(c => c.userId === p.userId);
      return consent?.respondedAt !== null;
    });
    
    console.log('📊 Response status:', {
      allResponded,
      participants: conversation.participants.length,
      responded: conversation.exportConsent.filter(c => c.respondedAt !== null).length
    });
    
    let newStatus: 'pending' | 'approved' | 'rejected' = conversation.exportRequested.status;
    let message = '';
    
    if (allResponded) {
      const allConsented = conversation.exportConsent.every(c => c.consented === true);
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
    
    if (conversation.exportRequested.status !== newStatus) {
      conversation.exportRequested.status = newStatus;
      await conversation.save();
      console.log('✅ Status updated to:', newStatus);
    }
    
    // Notify all participants
    const io = req.app.get('io');
    if (io) {
      conversation.participants.forEach(p => {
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
    
    const conversation = await ConversationHistory.findOne({ roomId });
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    
    const isParticipant = conversation.participants.some(p => p.userId === userId);
    if (!isParticipant) {
      return res.status(403).json({ error: 'Not a participant' });
    }
    
    let status = 'none';
    let requestedBy = null;
    let requestedAt = null;
    let isRequester = false;
    let myConsent = null;
    let hasResponded = false;
    
    if (conversation.exportRequested) {
      status = conversation.exportRequested.status || 'none';
      requestedBy = conversation.exportRequested.requestedBy || null;
      requestedAt = conversation.exportRequested.requestedAt || null;
      
      if (status === 'pending' && requestedBy === userId) {
        isRequester = true;
      }
      
      if (conversation.exportConsent) {
        const consentEntry = conversation.exportConsent.find(c => c.userId === userId);
        if (consentEntry) {
          myConsent = consentEntry.consented;
          hasResponded = consentEntry.respondedAt !== null;
        }
      }
    }
    
    // If no request exists
    if (!conversation.exportRequested || status === 'none') {
      return res.json({
        canExport: !conversation.exportedBy,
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
        conversation.exportRequested.status = 'approved';
        
        // ✅ Auto-consent for all participants who haven't responded
        if (conversation.exportConsent) {
          conversation.exportConsent.forEach(c => {
            if (c.respondedAt === null) {
              c.consented = true;
              c.respondedAt = new Date();
            }
          });
        }
        
        await conversation.save();
        status = 'approved';
        
        // ✅ Notify participants of auto-approval
        const io = req.app.get('io');
        if (io) {
          conversation.participants.forEach(p => {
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
      const user = conversation.participants.find(p => p.userId === requestedBy);
      requestedByUsername = user?.username || null;
    }
    
    // Calculate expiresAt safely (48 hours)
    let expiresAtValue = null;
    if (requestedAt) {
      expiresAtValue = new Date(new Date(requestedAt).getTime() + 48 * 60 * 60 * 1000);
    }
    
    res.json({
      canExport: !conversation.exportedBy,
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
    
    const conversation = await ConversationHistory.findOne({ roomId });
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    
    // Check if already published
    if (conversation.exportedBy) {
      return res.status(400).json({ error: 'Already published' });
    }
    
    // Check if approved
    if (conversation.exportRequested.status !== 'approved') {
      return res.status(400).json({ error: 'Not approved yet' });
    }
    
    // Check if user is participant
    const isParticipant = conversation.participants.some(p => p.userId === userId);
    if (!isParticipant) {
      return res.status(403).json({ error: 'Not a participant' });
    }
    
    // Mark as exported
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    conversation.exportedBy = userId;
    conversation.exportedAt = new Date();
    await conversation.save();
    
    // Format the log for forum post
    const formattedLog = formatConversationLog(conversation);
    
    res.json({
      message: 'Ready to publish',
      roomId,
      log: formattedLog,
      participants: conversation.participants,
      topic: conversation.topic
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to publish' });
  }
});

// Delete a conversation log (only for the user's own copy)
router.delete('/:roomId', authenticate, async (req, res) => {
  try {
    const { roomId } = req.params;
    const userId = req.userId;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    const conversation = await ConversationHistory.findOne({ roomId });
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    
    // Check if user is a participant
    const isParticipant = conversation.participants.some(p => p.userId === userId);
    if (!isParticipant) {
      return res.status(403).json({ error: 'Not a participant' });
    }
    
    // ✅ If there's a pending export request, auto-consent
    if (conversation.exportRequested?.status === 'pending') {
      const requesterId = conversation.exportRequested.requestedBy;
      if (requesterId && requesterId !== userId) {
        // User is deleting their copy, auto-consent to export
        const consentEntry = conversation.exportConsent?.find(c => c.userId === userId);
        if (consentEntry) {
          consentEntry.consented = true;
          consentEntry.respondedAt = new Date();
          await conversation.save();
          
          // Check if all consented now
          const respondedEntries = conversation.exportConsent?.filter(c => c.respondedAt !== null) || [];
          const allConsented = respondedEntries.every(c => c.consented === true);
          if (allConsented && respondedEntries.length === conversation.participants.length) {
            conversation.exportRequested.status = 'approved';
            await conversation.save();
            
            // Notify participants
            const io = req.app.get('io');
            if (io) {
              io.to(conversation.participants.map(p => p.userId)).emit('exportResponse', {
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
    conversation.participants = conversation.participants.filter(p => p.userId !== userId);
    conversation.messages = conversation.messages.map(m => ({
      ...m,
      username: m.userId === userId ? '[Deleted User]' : m.username,
      text: m.userId === userId ? '[Message deleted]' : m.text
    }));
    
    // If no participants left, delete the entire conversation
    if (conversation.participants.length === 0) {
      await ConversationHistory.deleteOne({ roomId });
      return res.json({ message: 'Conversation deleted' });
    }
    
    await conversation.save();
    res.json({ message: 'Conversation removed from your history' });
  } catch (error) {
    console.error('Delete conversation error:', error);
    res.status(500).json({ error: 'Failed to delete conversation' });
  }
});

// Helper to format conversation log
function formatConversationLog(conversation: any) {
  const header = `📜 Conversation Log\nTopic: ${conversation.topic.title}\nDate: ${new Date(conversation.endedAt).toLocaleString()}\nDuration: ${conversation.duration}s\n\n`;
  
  const messages = conversation.messages.map((m: any) => {
    const time = new Date(m.timestamp).toLocaleTimeString();
    return `[${time}] ${m.username}: ${m.text}`;
  }).join('\n');
  
  return header + messages;
}

export default router;