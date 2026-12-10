// backend/src/controllers/forumController.ts

import { Request, Response } from 'express';
import { User } from '../models/User';
import Forum, { PostData, Comment } from '../models/Forum';

export const checkShared = async (req: Request, res: Response) => {
  try {
    const post = await Forum.findOne({ 'data.0': req.params.roomId });
    res.json({ exists: !!post, postId: post?._id || null });
  } catch (error) {
    res.status(500).json({ error: 'Failed to check' });
  }
};

export const getPosts = async (req: Request, res: Response) => {
  try {
    const { limit = 20, skip = 0, sort = 'new' } = req.query;
    const sortOptions: any = {
      new: { createdAt: -1 },
      top: { 'data.6.0': -1 },
      controversial: { 'data.6.1': -1 }
    };
    
    // ✅ Show all posts (including deleted)
    const posts = await Forum.find({})
      .sort(sortOptions[sort as string] || sortOptions.new)
      .limit(Number(limit))
      .skip(Number(skip));
      
    const parsed = posts.map(p => {
      const [roomId, title, content, type, log, author, votes, comments, createdAt, updatedAt, status] = p.data;
      return { _id: p._id, roomId, title, content, type, log, author, votes, comments, createdAt, updatedAt, status };
    });
    
    // ✅ Count all posts
    const total = await Forum.countDocuments({});
    res.json({ posts: parsed, total });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
};

export const getPost = async (req: Request, res: Response) => {
  try {
    console.log('📥 Fetching post:', req.params.postId);  // ✅ Use postId
    
    const post = await Forum.findById(req.params.postId);  // ✅ Use postId
    if (!post) return res.status(404).json({ error: 'Post not found' });
    
    const [roomId, title, content, type, log, author, votes, comments, createdAt, updatedAt, status] = post.data;
    res.json({ _id: post._id, roomId, title, content, type, log, author, votes, comments, createdAt, updatedAt, status });
  } catch (error) {
    console.error('❌ Get post error:', error);
    res.status(500).json({ error: 'Failed to fetch post' });
  }
};

export const createPost = async (req: Request, res: Response) => {
  const { roomId, title, content, type, log } = req.body;
  try {
    if (!title?.trim()) return res.status(400).json({ error: 'Title required' });

    const userId = (req as any).userId;
    const user = await User.findById(userId);
    const username = user?.username || 'User';

    if (roomId) {
      const existing = await Forum.findOne({ 'data.0': roomId });
      if (existing) return res.status(400).json({ error: 'Already shared' });
    }

    const postData: PostData = [
      roomId || `room_${Date.now()}`,
      title.trim(),
      content || '',
      type || 0,
      log || [0, 0, [], []],
      [userId, username],
      [1, 0],
      [],
      Date.now(),
      Date.now(),
      0,
      [userId]
    ];

    const post = new Forum({ data: postData });
    await post.save();
    res.status(201).json({ _id: post._id, ...postData });
  } catch (error: any) {
    if (error.code === 11000 && roomId) {
      return res.status(400).json({ error: 'Already shared' });
    }
    console.error('❌ Create post error:', error);
    res.status(500).json({ error: 'Failed to create post' });
  }
};

export const addComment = async (req: Request, res: Response) => {
  try {
    const { content, parentId } = req.body;
    if (!content?.trim()) return res.status(400).json({ error: 'Content required' });
    
    const post = await Forum.findById(req.params.postId);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    
    const [roomId, title, postContent, type, log, author, votes, comments, createdAt, updatedAt, status] = post.data;
    
    const userId = (req as any).userId;
    const user = await User.findById(userId);
    const username = user?.username || 'User';

    const newComment: Comment = [
      Date.now().toString(),
      userId,
      username,
      content.trim(),
      [1, 0],
      [],
      Date.now(),
      Date.now(),
      0,
      [userId]  // ✅ Author upvotes their own comment
    ];
    
    if (parentId) {
      const addToParent = (comments: any[]): boolean => {
        for (let i = 0; i < comments.length; i++) {
          if (comments[i][0] === parentId) {
            comments[i][5].push(newComment);
            return true;
          }
          if (comments[i][5]?.length > 0 && addToParent(comments[i][5])) return true;
        }
        return false;
      };
      if (!addToParent(comments)) return res.status(404).json({ error: 'Parent comment not found' });
    } else {
      comments.push(newComment);
    }
    
    post.data = [roomId, title, postContent, type, log, author, votes, comments, Date.now(), Date.now(), status, post.data[11] || []];
    await post.save();
    res.status(201).json(newComment);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add comment' });
  }
};

export const votePost = async (req: Request, res: Response) => {
  try {
    const { vote } = req.body;
    const userId = (req as any).userId;
    const post = await Forum.findById(req.params.postId);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    if (!post.data[11]) {
      post.data[11] = [];
    }

    const userVotes = post.data[11];
    const [upvotes, downvotes] = post.data[6];

    const hasUpvoted = userVotes.includes(userId);
    const hasDownvoted = userVotes.includes(`-${userId}`);

    if (vote === 'up') {
      if (hasUpvoted) {
        post.data[6] = [upvotes - 1, downvotes];
        post.data[11] = userVotes.filter((id: string) => id !== userId);
      } else {
        let newUpvotes = upvotes;
        let newDownvotes = downvotes;
        let newUserVotes = [...userVotes];

        if (hasDownvoted) {
          newDownvotes = downvotes - 1;
          newUserVotes = newUserVotes.filter((id: string) => id !== `-${userId}`);
        }

        newUpvotes = newUpvotes + 1;
        newUserVotes.push(userId);

        post.data[6] = [newUpvotes, newDownvotes];
        post.data[11] = newUserVotes;
      }
    } else if (vote === 'down') {
      if (hasDownvoted) {
        post.data[6] = [upvotes, downvotes - 1];
        post.data[11] = userVotes.filter((id: string) => id !== `-${userId}`);
      } else {
        let newUpvotes = upvotes;
        let newDownvotes = downvotes;
        let newUserVotes = [...userVotes];

        if (hasUpvoted) {
          newUpvotes = upvotes - 1;
          newUserVotes = newUserVotes.filter((id: string) => id !== userId);
        }

        newDownvotes = newDownvotes + 1;
        newUserVotes.push(`-${userId}`);

        post.data[6] = [newUpvotes, newDownvotes];
        post.data[11] = newUserVotes;
      }
    }

    post.markModified('data');
    await post.save();

    res.json({
      votes: post.data[6],
      userVote: post.data[11]?.includes(userId) ? 'up' :
                post.data[11]?.includes(`-${userId}`) ? 'down' : null
    });
  } catch (error) {
    console.error('❌ Vote error:', error);
    res.status(500).json({ error: 'Failed to vote on post' });
  }
};

export const voteComment = async (req: Request, res: Response) => {
  try {
    const { vote } = req.body;
    const userId = (req as any).userId;
    const commentId = req.params.commentId;

    const posts = await Forum.find({});
    let targetPost = null;
    let found = false;

    const findAndUpdateVote = (comments: any[]): boolean => {
      for (let i = 0; i < comments.length; i++) {
        if (comments[i][0] === commentId) {
          if (!comments[i][9]) {
            comments[i][9] = [];
          }

          const userVotes = comments[i][9];
          const [upvotes, downvotes] = comments[i][4];

          const hasUpvoted = userVotes.includes(userId);
          const hasDownvoted = userVotes.includes(`-${userId}`);

          if (vote === 'up') {
            if (hasUpvoted) {
              // Remove upvote
              comments[i][4] = [upvotes - 1, downvotes];
              comments[i][9] = userVotes.filter((id: string) => id !== userId);
            } else {
              let newUpvotes = upvotes;
              let newDownvotes = downvotes;
              let newUserVotes = [...userVotes];

              if (hasDownvoted) {
                newDownvotes = downvotes - 1;
                newUserVotes = newUserVotes.filter((id: string) => id !== `-${userId}`);
              }

              // Add upvote
              newUpvotes = newUpvotes + 1;
              newUserVotes.push(userId);

              comments[i][4] = [newUpvotes, newDownvotes];
              comments[i][9] = newUserVotes;
            }
          } else if (vote === 'down') {
            if (hasDownvoted) {
              // Remove downvote
              comments[i][4] = [upvotes, downvotes - 1];
              comments[i][9] = userVotes.filter((id: string) => id !== `-${userId}`);
            } else {
              let newUpvotes = upvotes;
              let newDownvotes = downvotes;
              let newUserVotes = [...userVotes];

              if (hasUpvoted) {
                newUpvotes = upvotes - 1;
                newUserVotes = newUserVotes.filter((id: string) => id !== userId);
              }

              // Add downvote
              newDownvotes = newDownvotes + 1;
              newUserVotes.push(`-${userId}`);

              comments[i][4] = [newUpvotes, newDownvotes];
              comments[i][9] = newUserVotes;
            }
          }

          found = true;
          return true;
        }
        if (comments[i][5]?.length > 0 && findAndUpdateVote(comments[i][5])) {
          return true;
        }
      }
      return false;
    };

    for (const post of posts) {
      if (findAndUpdateVote(post.data[7])) {
        targetPost = post;
        break;
      }
    }

    if (!found || !targetPost) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    targetPost.markModified('data');
    await targetPost.save();

    const findComment = (comments: any[]): any => {
      for (const c of comments) {
        if (c[0] === commentId) return c;
        if (c[5]?.length > 0) {
          const found = findComment(c[5]);
          if (found) return found;
        }
      }
      return null;
    };

    const updatedComment = findComment(targetPost.data[7]);
    res.json({
      votes: updatedComment[4],
      userVote: updatedComment[9]?.includes(userId) ? 'up' :
                updatedComment[9]?.includes(`-${userId}`) ? 'down' : null
    });
  } catch (error) {
    console.error('❌ Vote error:', error);
    res.status(500).json({ error: 'Failed to vote on comment' });
  }
};

export const editPost = async (req: Request, res: Response) => {
  try {
    const { content } = req.body;
    const post = await Forum.findById(req.params.postId);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.data[5][0] !== (req as any).userId) {
      return res.status(403).json({ error: 'Not your post' });
    }
    post.data[2] = content;
    post.data[9] = Date.now();
    await post.save();
    res.json({ content, updatedAt: post.data[9] });
  } catch (error) {
    res.status(500).json({ error: 'Failed to edit post' });
  }
};

export const deletePost = async (req: Request, res: Response) => {
  try {
    const post = await Forum.findById(req.params.postId);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.data[5][0] !== (req as any).userId) {
      return res.status(403).json({ error: 'Not your post' });
    }
    
    // ✅ Soft delete: keep title and log, clear content
    post.data[2] = '[deleted]';      // content
    post.data[10] = 1;               // status: removed
    post.data[9] = Date.now();       // updatedAt
    
    post.markModified('data');
    await post.save();
    
    res.json({ 
      success: true, 
      message: 'Post content removed. Title and log preserved.'
    });
  } catch (error) {
    console.error('❌ Delete post error:', error);
    res.status(500).json({ error: 'Failed to delete post' });
  }
};

export const editComment = async (req: Request, res: Response) => {
  try {
    const { content } = req.body;
    const userId = (req as any).userId;
    const commentId = req.params.commentId;

    const posts = await Forum.find({});
    let targetPost = null;

    const findAndUpdate = (comments: any[]): boolean => {
      for (let i = 0; i < comments.length; i++) {
        if (comments[i][0] === commentId) {
          if (comments[i][1] !== userId) return false;
          comments[i][3] = content;      // Update content
          comments[i][7] = Date.now();   // Update updatedAt
          return true;
        }
        if (comments[i][5]?.length > 0 && findAndUpdate(comments[i][5])) {
          return true;
        }
      }
      return false;
    };

    for (const post of posts) {
      if (findAndUpdate(post.data[7])) {
        targetPost = post;
        break;
      }
    }

    if (!targetPost) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    targetPost.markModified('data');
    await targetPost.save();
    res.json({ content, updatedAt: Date.now() });
  } catch (error) {
    res.status(500).json({ error: 'Failed to edit comment' });
  }
};

export const deleteComment = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const commentId = req.params.commentId;

    const posts = await Forum.find({});
    let targetPost = null;
    let found = false;

    const findAndDelete = (comments: any[]): boolean => {
      for (let i = 0; i < comments.length; i++) {
        if (comments[i][0] === commentId) {
          // ✅ Author check
          if (comments[i][1] !== userId) {
            throw new Error('Not your comment');
          }

          const hasChildren = comments[i][5] && comments[i][5].length > 0;

          if (hasChildren) {
            // ✅ Keep as placeholder
            comments[i][3] = '[deleted]';
            comments[i][8] = 1; // status: removed
          } else {
            // ✅ Remove entirely
            comments.splice(i, 1);
          }

          found = true;
          return true;
        }
        if (comments[i][5]?.length > 0 && findAndDelete(comments[i][5])) {
          return true;
        }
      }
      return false;
    };

    for (const post of posts) {
      if (findAndDelete(post.data[7])) {
        targetPost = post;
        break;
      }
    }

    if (!found || !targetPost) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    targetPost.markModified('data');
    await targetPost.save();

    res.json({ success: true });
  } catch (error) {
    console.error('❌ Delete error:', error);
    res.status(500).json({ error: 'Failed to delete comment' });
  }
};