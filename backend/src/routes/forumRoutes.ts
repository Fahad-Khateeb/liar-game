import { Router, Request, Response } from 'express';
import ForumPost from '../models/ForumPost';
import ForumComment from '../models/ForumComment';
import { authenticate } from '../middleware/auth';

const router = Router();

// ============ Posts ============

// Get all posts (paginated)
router.get('/posts', authenticate, async (req: Request, res: Response) => {
  try {
    const { limit = 20, skip = 0, sort = 'new' } = req.query;
    
    const sortOptions: any = {
      new: { createdAt: -1 },
      top: { upvotes: -1 },
      controversial: { downvotes: -1 }
    };
    
    const posts = await ForumPost.find({ status: 'active' })
      .sort(sortOptions[sort as string] || sortOptions.new)
      .limit(Number(limit))
      .skip(Number(skip));
    
    const total = await ForumPost.countDocuments({ status: 'active' });
    res.json({ posts, total });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
});

// Check if debate already shared
router.get('/posts/check/:roomId', authenticate, async (req: Request, res: Response) => {
  try {
    const { roomId } = req.params;
    const existing = await ForumPost.findOne({ roomId, status: 'active' });
    res.json({ exists: !!existing });
  } catch (error) {
    res.status(500).json({ error: 'Failed to check' });
  }
});

// Get single post with comments
router.get('/posts/:postId', authenticate, async (req: Request, res: Response) => {
  try {
    const { postId } = req.params;
    const post = await ForumPost.findOne({ roomId: postId, status: 'active' });
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    const comments = await ForumComment.find({ 
      postId, 
      status: 'active',
      parentCommentId: null 
    })
    .sort({ upvotes: -1, createdAt: 1 });
    
    const replies = await ForumComment.find({ 
      postId, 
      status: 'active',
      parentCommentId: { $ne: null } 
    });
    
    res.json({ post, comments, replies });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch post' });
  }
});

// Create forum post from debate
router.post('/posts', authenticate, async (req: Request, res: Response) => {
  try {
    const { roomId, title, content } = req.body;
    const userId = req.userId;
    
    if (!title || title.trim().length === 0) {
      return res.status(400).json({ error: 'Title is required' });
    }
    
    // Check if already shared
    const existing = await ForumPost.findOne({ roomId });
    if (existing) {
      return res.status(400).json({ error: 'This debate has already been shared' });
    }
    
    // Get debate history
    const DebateHistory = require('../models/DebateHistory').default;
    const debate = await DebateHistory.findOne({ roomId });
    if (!debate) {
      return res.status(404).json({ error: 'Debate not found' });
    }
    
    // Verify user is a participant
    const isParticipant = debate.participants.some((p: any) => p.userId === userId);
    if (!isParticipant) {
      return res.status(403).json({ error: 'Only debate participants can share' });
    }
    
    // Get user info
    const user = debate.participants.find((p: any) => p.userId === userId);
    
    const post = new ForumPost({
      roomId: debate.roomId,
      title: title.trim(),
      content: content || '',
      debateLog: {
        topic: debate.topic,
        participants: debate.participants.map((p: any) => ({
          userId: p.userId,
          username: p.username
        })),
        messages: debate.messages,
        duration: debate.duration
      },
      author: {
        userId: user!.userId,
        username: user!.username
      }
    });
    
    await post.save();
    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create post' });
  }
});

// Vote on post
router.post('/posts/:postId/vote', authenticate, async (req: Request, res: Response) => {
  try {
    const { postId } = req.params;
    const { vote } = req.body; // 'up' or 'down'
    
    const update = vote === 'up' 
      ? { $inc: { upvotes: 1 } }
      : { $inc: { downvotes: 1 } };
    
    const post = await ForumPost.findOneAndUpdate(
      { roomId: postId, status: 'active' },
      update,
      { new: true }
    );
    
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    res.json({ upvotes: post.upvotes, downvotes: post.downvotes });
  } catch (error) {
    res.status(500).json({ error: 'Failed to vote' });
  }
});

// ============ Comments ============

// Add comment
router.post('/posts/:postId/comments', authenticate, async (req: Request, res: Response) => {
  try {
    const { postId } = req.params;
    const { content, parentCommentId } = req.body;
    const userId = req.userId;
    
    if (!content || content.trim().length === 0) {
      return res.status(400).json({ error: 'Comment cannot be empty' });
    }
    
    const User = require('../models/User').default;
    const user = await User.findById(userId).select('username');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const comment = new ForumComment({
      postId,
      userId,
      username: user.username,
      content: content.trim(),
      parentCommentId: parentCommentId || null
    });
    
    await comment.save();
    
    // Update comment count
    await ForumPost.findOneAndUpdate(
      { roomId: postId },
      { $inc: { commentCount: 1 } }
    );
    
    res.status(201).json(comment);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add comment' });
  }
});

// Vote on comment
router.post('/comments/:commentId/vote', authenticate, async (req: Request, res: Response) => {
  try {
    const { commentId } = req.params;
    const { vote } = req.body;
    
    const update = vote === 'up' 
      ? { $inc: { upvotes: 1 } }
      : { $inc: { downvotes: 1 } };
    
    const comment = await ForumComment.findOneAndUpdate(
      { _id: commentId, status: 'active' },
      update,
      { new: true }
    );
    
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }
    
    res.json({ upvotes: comment.upvotes, downvotes: comment.downvotes });
  } catch (error) {
    res.status(500).json({ error: 'Failed to vote' });
  }
});

export default router;