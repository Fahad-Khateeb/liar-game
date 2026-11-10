import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  getPosts,
  checkShared,
  getPost,
  createPost,
  addComment,
  votePost,
  voteComment,
  editPost,
  deletePost,
  editComment,
  deleteComment
} from '../controllers/forumController';

const router = Router();


router.get('/posts/check/:roomId', authenticate, checkShared);

router.get('/posts', authenticate, getPosts);
router.get('/posts/:postId', authenticate, getPost);

router.post('/posts', authenticate, createPost);
router.put('/posts/:postId', authenticate, editPost);
router.delete('/posts/:postId', authenticate, deletePost);
router.post('/posts/:postId/vote', authenticate, votePost);

router.post('/posts/:postId/comments', authenticate, addComment);
router.put('/comments/:commentId', authenticate, editComment);
router.delete('/comments/:commentId', authenticate, deleteComment);
router.post('/comments/:commentId/vote', authenticate, voteComment);

export default router;