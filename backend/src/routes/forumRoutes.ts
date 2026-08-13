import { Router, Request, Response } from 'express';
import ForumPost from '../models/ForumPost';
import ForumComment from '../models/ForumComment';
import { authenticate } from '../middleware/auth';
import Vote from '../models/Vote';

const router = Router();

// ============ Posts ============

// Get all posts (paginated)
router.get('/posts', authenticate, async (req: Request, res: Response) => {
  try {
    const { limit = 20, skip = 0, sort = 'new' } = req.query;
    const userId = req.userId; // ✅ Get the authenticated user
    
    const sortOptions: any = {
      new: { createdAt: -1 },
      top: { upvotes: -1 },
      controversial: { downvotes: -1 }
    };
    
    const posts = await ForumPost.find({ status: 'active' })
      .sort(sortOptions[sort as string] || sortOptions.new)
      .limit(Number(limit))
      .skip(Number(skip));
    
    // ✅ Compute userVote for each post
    const postsWithVotes = await Promise.all(posts.map(async (post) => {
      const userVote = await Vote.findOne({
        userId,
        targetId: post.roomId,
        targetType: 'post'
      });
      
      return {
        ...post.toObject(),
        userVote: userVote?.voteType || null
      };
    }));
    
    const total = await ForumPost.countDocuments({ status: 'active' });
    res.json({ posts: postsWithVotes, total });
  } catch (error) {
    console.error('Error fetching posts:', error);
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
});

// Check if conversation already shared
router.get('/posts/check/:roomId', authenticate, async (req: Request, res: Response) => {
  try {
    const { roomId } = req.params;
    const existing = await ForumPost.findOne({ roomId, status: 'active' });
    res.json({ exists: !!existing });
  } catch (error) {
    res.status(500).json({ error: 'Failed to check' });
  }
});

// Get single post with comments and user votes
router.get('/posts/:postId', authenticate, async (req: Request, res: Response) => {
  try {
    const { postId } = req.params;
    const userId = req.userId;

    const post = await ForumPost.findOne({ roomId: postId, status: 'active' });
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // ✅ Get user's vote on the post
    const userPostVote = await Vote.findOne({
      userId,
      targetId: postId,
      targetType: 'post'
    });

    // ✅ Get all comments with user votes
    const comments = await ForumComment.find({ 
      postId, 
      status: 'active'
    }).sort({ createdAt: 1 });

    // ✅ Add user vote to each comment
    const commentsWithVotes = await Promise.all(comments.map(async (comment) => {
      const userCommentVote = await Vote.findOne({
        userId,
        targetId: comment._id.toString(),
        targetType: 'comment'
      });
      return {
        ...comment.toObject(),
        userVote: userCommentVote?.voteType || null
      };
    }));

    res.json({
      post: {
        ...post.toObject(),
        userVote: userPostVote?.voteType || null
      },
      comments: commentsWithVotes
    });
  } catch (error) {
    console.error('Error fetching post:', error);
    res.status(500).json({ error: 'Failed to fetch post' });
  }
});

// Create forum post (handling different types, with(out) conversation log)
router.post('/posts', authenticate, async (req: Request, res: Response) => {
  try {
    const { roomId, title, content, type, conversationLog } = req.body;
    const userId = req.userId;
    
    if (!title || title.trim().length === 0) {
      return res.status(400).json({ error: 'Title is required' });
    }
    
    // Check if already shared (for conversation posts)
    if (type === 'conversation' && roomId) {
      const existing = await ForumPost.findOne({ roomId });
      if (existing) {
        return res.status(400).json({ error: 'This conversation has already been shared' });
      }
    }
    
    // ✅ Get user info for author
    const User = require('../models/User').default;
    const user = await User.findById(userId).select('username');
    
    // ✅ Handle different post types
    let postData: any = {
      roomId: roomId || `general_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      title: title.trim(),
      content: content || '',
      type: type || 'general',
      author: {
        userId: userId,
        username: user?.username || 'User'
      },
      upvotes: 1,
    };
    
    // ✅ For conversation posts, get the conversation log and verify participation
    if (type === 'conversation' && roomId) {
      const ConversationHistory = require('../models/ConversationHistory').default;
      const conversation = await ConversationHistory.findOne({ roomId });
      
      if (!conversation) {
        return res.status(404).json({ error: 'Conversation not found' });
      }
      
      // Verify user is a participant
      const isParticipant = conversation.participants.some((p: any) => p.userId === userId);
      if (!isParticipant) {
        return res.status(403).json({ error: 'Only conversation participants can share' });
      }
      
      // Get participant username
      const participant = conversation.participants.find((p: any) => p.userId === userId);
      postData.author.username = participant?.username || user?.username || 'User';
      
      // Add conversation log
      postData.conversationLog = {
        topic: {
          id: conversation.topic.id,
          title: conversation.topic.title,
          category: conversation.topic.category || 'general'
        },
        participants: conversation.participants.map((p: any) => ({
          userId: p.userId,
          username: p.username
        })),
        duration: conversation.duration
      };
    }
    
    // ✅ For general/challenge posts, ONLY add conversationLog if provided in request
    // Otherwise, leave it undefined (will be omitted from the document)
    if (type !== 'conversation' && conversationLog) {
      postData.conversationLog = conversationLog;
    }
    
    // ✅ Create the post - conversationLog will be undefined for general posts
    const post = new ForumPost(postData);
    await post.save();
    
    // ✅ Auto-upvote for the author
    const vote = new Vote({
      userId,
      targetId: post.roomId,
      targetType: 'post',
      voteType: 'up'
    });
    await vote.save();
    
    res.status(201).json(post);
  } catch (error) {
    console.error('Error creating post:', error);
    res.status(500).json({ error: 'Failed to create post' });
  }
});

// Vote on post
router.post('/posts/:postId/vote', authenticate, async (req: Request, res: Response) => {
  try {
    const { postId } = req.params;
    const { vote } = req.body; // 'up' or 'down'
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const post = await ForumPost.findOne({ roomId: postId, status: 'active' });
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // ✅ Find existing vote
    const existingVote = await Vote.findOne({
      userId,
      targetId: postId,
      targetType: 'post'
    });

    // ✅ Case 1: No existing vote → create new vote
    if (!existingVote) {
      const newVote = new Vote({
        userId,
        targetId: postId,
        targetType: 'post',
        voteType: vote
      });
      await newVote.save();

      const update = vote === 'up' 
        ? { $inc: { upvotes: 1 } }
        : { $inc: { downvotes: 1 } };
      
      await post.updateOne(update);

      const updatedPost = await ForumPost.findOne({ roomId: postId });
      return res.json({
        upvotes: updatedPost?.upvotes || 0,
        downvotes: updatedPost?.downvotes || 0,
        userVote: vote
      });
    }

    // ✅ Case 2: Same vote → REMOVE vote (toggle off)
    if (existingVote.voteType === vote) {
      await existingVote.deleteOne();
      
      const update = vote === 'up' 
        ? { $inc: { upvotes: -1 } }
        : { $inc: { downvotes: -1 } };
      
      await post.updateOne(update);

      const updatedPost = await ForumPost.findOne({ roomId: postId });
      return res.json({
        upvotes: updatedPost?.upvotes || 0,
        downvotes: updatedPost?.downvotes || 0,
        userVote: null
      });
    }

    // ✅ Case 3: Different vote → SWITCH vote
    // Remove old vote
    const oldUpdate = existingVote.voteType === 'up'
      ? { $inc: { upvotes: -1 } }
      : { $inc: { downvotes: -1 } };
    await post.updateOne(oldUpdate);

    // Update vote type
    existingVote.voteType = vote;
    await existingVote.save();

    // Add new vote
    const newUpdate = vote === 'up'
      ? { $inc: { upvotes: 1 } }
      : { $inc: { downvotes: 1 } };
    await post.updateOne(newUpdate);

    const updatedPost = await ForumPost.findOne({ roomId: postId });
    return res.json({
      upvotes: updatedPost?.upvotes || 0,
      downvotes: updatedPost?.downvotes || 0,
      userVote: vote
    });
  } catch (error) {
    console.error('Post vote error:', error);
    res.status(500).json({ error: 'Failed to vote' });
  }
});

// Edit Post
router.put('/posts/:postId', authenticate, async (req: Request, res: Response) => {
  try {
    const { postId } = req.params;
    const { content } = req.body;
    const userId = req.userId;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ error: 'Content cannot be empty' });
    }

    const post = await ForumPost.findOne({ roomId: postId, status: 'active' });
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    if (post.author.userId !== userId) {
      return res.status(403).json({ error: 'You can only edit your own posts' });
    }

    post.content = content.trim();
    post.updatedAt = new Date();
    post.editedAt = new Date();
    post.editedCount = (post.editedCount || 0) + 1;
    await post.save();

    // ✅ Fetch the updated post to ensure all fields are included
    const updatedPost = await ForumPost.findOne({ roomId: postId, status: 'active' });
    res.json(updatedPost);
  } catch (error) {
    console.error('Edit post error:', error);
    res.status(500).json({ error: 'Failed to edit post' });
  }
});

// Delete Post (soft delete - keep replies)
router.delete('/posts/:postId', authenticate, async (req: Request, res: Response) => {
  try {
    const { postId } = req.params;
    const userId = req.userId;

    const post = await ForumPost.findOne({ roomId: postId });
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Check if user is the author
    if (post.author.userId !== userId) {
      return res.status(403).json({ error: 'You can only delete your own posts' });
    }

    // Soft delete - only remove content, keep replies
    post.content = '';
    post.status = 'removed';
    post.updatedAt = new Date();
    await post.save();

    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({ error: 'Failed to delete post' });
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
      parentCommentId: parentCommentId || null,
      upvotes: 1,
    });
    
    await comment.save();

    const vote = new Vote({
      userId,
      targetId: comment._id,
      targetType: 'comment',
      voteType: 'up'
    });
    await vote.save();
    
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
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const comment = await ForumComment.findOne({ _id: commentId, status: 'active' });
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    const existingVote = await Vote.findOne({
      userId,
      targetId: commentId,
      targetType: 'comment'
    });

    // ✅ Case 1: No vote → Add vote
    if (!existingVote) {
      const newVote = new Vote({
        userId,
        targetId: commentId,
        targetType: 'comment',
        voteType: vote
      });
      await newVote.save();

      const update = vote === 'up' 
        ? { $inc: { upvotes: 1 } }
        : { $inc: { downvotes: 1 } };
      
      await comment.updateOne(update);

      const updatedComment = await ForumComment.findOne({ _id: commentId });
      return res.json({
        upvotes: updatedComment?.upvotes || 0,
        downvotes: updatedComment?.downvotes || 0,
        userVote: vote
      });
    }

    // ✅ Case 2: Same vote → Remove vote (toggle off)
    if (existingVote.voteType === vote) {
      await existingVote.deleteOne();
      
      const update = vote === 'up' 
        ? { $inc: { upvotes: -1 } }
        : { $inc: { downvotes: -1 } };
      
      await comment.updateOne(update);

      const updatedComment = await ForumComment.findOne({ _id: commentId });
      return res.json({
        upvotes: updatedComment?.upvotes || 0,
        downvotes: updatedComment?.downvotes || 0,
        userVote: null
      });
    }

    // ✅ Case 3: Different vote → Switch vote
    const oldUpdate = existingVote.voteType === 'up'
      ? { $inc: { upvotes: -1 } }
      : { $inc: { downvotes: -1 } };
    await comment.updateOne(oldUpdate);

    existingVote.voteType = vote;
    await existingVote.save();

    const newUpdate = vote === 'up'
      ? { $inc: { upvotes: 1 } }
      : { $inc: { downvotes: 1 } };
    await comment.updateOne(newUpdate);

    const updatedComment = await ForumComment.findOne({ _id: commentId });
    return res.json({
      upvotes: updatedComment?.upvotes || 0,
      downvotes: updatedComment?.downvotes || 0,
      userVote: vote
    });
  } catch (error) {
    console.error('Comment vote error:', error);
    res.status(500).json({ error: 'Failed to vote on comment' });
  }
});

// Edit Comment
router.put('/comments/:commentId', authenticate, async (req: Request, res: Response) => {
  try {
    const { commentId } = req.params;
    const { content } = req.body;
    const userId = req.userId;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ error: 'Comment cannot be empty' });
    }

    const comment = await ForumComment.findOne({ _id: commentId, status: 'active' });
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    // Check if user is the author
    if (comment.userId !== userId) {
      return res.status(403).json({ error: 'You can only edit your own comments' });
    }

    comment.content = content.trim();
    comment.editedAt = new Date();
    comment.editedCount = (comment.editedCount || 0) + 1;
    await comment.save();

    res.json(comment);
  } catch (error) {
    res.status(500).json({ error: 'Failed to edit comment' });
  }
});

// Delete Comment
router.delete('/comments/:commentId', authenticate, async (req: Request, res: Response) => {
  try {
    const { commentId } = req.params;
    const userId = req.userId;

    const comment = await ForumComment.findOne({ _id: commentId });
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    // Check if user is the author
    if (comment.userId !== userId) {
      return res.status(403).json({ error: 'You can only delete your own comments' });
    }

    // Soft delete - mark as deleted
    comment.isDeleted = true;
    comment.status = 'removed';
    comment.content = '[Comment deleted]';
    await comment.save();

    // Update post comment count
    await ForumPost.findOneAndUpdate(
      { roomId: comment.postId },
      { $inc: { commentCount: -1 } }
    );

    res.json({ message: 'Comment deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete comment' });
  }
});

// Vote on post
router.post('/posts/:postId/vote', authenticate, async (req: Request, res: Response) => {
  try {
    const { postId } = req.params;
    const { vote } = req.body; // 'up' or 'down'
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    // Check if user already voted on this post
    const existingVote = await Vote.findOne({
      userId,
      targetId: postId,
      targetType: 'post'
    });

    const post = await ForumPost.findOne({ roomId: postId, status: 'active' });
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    let upvoteChange = 0;
    let downvoteChange = 0;

    if (existingVote) {
      // ✅ Remove old vote
      if (existingVote.voteType === 'up') {
        upvoteChange = -1;
      } else {
        downvoteChange = -1;
      }
      await existingVote.deleteOne();

      // ✅ If same vote type, just remove (toggle off)
      if (existingVote.voteType === vote) {
        await post.updateOne({
          $inc: { upvotes: upvoteChange, downvotes: downvoteChange }
        });
        const updatedPost = await ForumPost.findOne({ roomId: postId });
        return res.json({ 
          upvotes: updatedPost?.upvotes || 0, 
          downvotes: updatedPost?.downvotes || 0,
          userVote: null 
        });
      }
    }

    // ✅ Add new vote
    if (vote === 'up') {
      upvoteChange += 1;
    } else {
      downvoteChange += 1;
    }

    const newVote = new Vote({
      userId,
      targetId: postId,
      targetType: 'post',
      voteType: vote
    });
    await newVote.save();

    await post.updateOne({
      $inc: { upvotes: upvoteChange, downvotes: downvoteChange }
    });

    const updatedPost = await ForumPost.findOne({ roomId: postId });
    res.json({ 
      upvotes: updatedPost?.upvotes || 0, 
      downvotes: updatedPost?.downvotes || 0,
      userVote: vote 
    });
  } catch (error) {
    console.error('Vote error:', error);
    res.status(500).json({ error: 'Failed to vote' });
  }
});

// Vote on comment
router.post('/comments/:commentId/vote', authenticate, async (req: Request, res: Response) => {
  try {
    const { commentId } = req.params;
    const { vote } = req.body;
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const existingVote = await Vote.findOne({
      userId,
      targetId: commentId,
      targetType: 'comment'
    });

    const comment = await ForumComment.findOne({ _id: commentId, status: 'active' });
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    let upvoteChange = 0;
    let downvoteChange = 0;

    if (existingVote) {
      if (existingVote.voteType === 'up') {
        upvoteChange = -1;
      } else {
        downvoteChange = -1;
      }
      await existingVote.deleteOne();

      if (existingVote.voteType === vote) {
        await comment.updateOne({
          $inc: { upvotes: upvoteChange, downvotes: downvoteChange }
        });
        const updatedComment = await ForumComment.findOne({ _id: commentId });
        return res.json({ 
          upvotes: updatedComment?.upvotes || 0, 
          downvotes: updatedComment?.downvotes || 0,
          userVote: null 
        });
      }
    }

    if (vote === 'up') {
      upvoteChange += 1;
    } else {
      downvoteChange += 1;
    }

    const newVote = new Vote({
      userId,
      targetId: commentId,
      targetType: 'comment',
      voteType: vote
    });
    await newVote.save();

    await comment.updateOne({
      $inc: { upvotes: upvoteChange, downvotes: downvoteChange }
    });

    const updatedComment = await ForumComment.findOne({ _id: commentId });
    res.json({ 
      upvotes: updatedComment?.upvotes || 0, 
      downvotes: updatedComment?.downvotes || 0,
      userVote: vote 
    });
  } catch (error) {
    console.error('Comment vote error:', error);
    res.status(500).json({ error: 'Failed to vote on comment' });
  }
});

// Report Comment
router.post('/comments/:commentId/report', authenticate, async (req: Request, res: Response) => {
  try {
    const { commentId } = req.params;
    const { reason } = req.body;
    const userId = req.userId;

    const comment = await ForumComment.findOne({ _id: commentId });
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    // Don't allow reporting own comments
    if (comment.userId === userId) {
      return res.status(400).json({ error: 'You cannot report your own comment' });
    }

    // TODO: Save report to a Reports collection
    // For now, just mark as reported
    comment.status = 'reported';
    await comment.save();

    // Log report (placeholder)
    console.log(`📢 Comment ${commentId} reported by user ${userId}: ${reason || 'No reason provided'}`);

    res.json({ message: 'Comment reported successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to report comment' });
  }
});

export default router;