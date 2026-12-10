// frontend/app/utils/forum.ts
import { Comment } from '../types';

// ============ PURE PARSERS ============

export const parseCommentArray = (c: any, currentUserId?: string): Comment => ({
  _id: c[0],
  userId: c[1],
  username: c[2],
  content: c[3],
  upvotes: c[4]?.[0] || 0,
  downvotes: c[4]?.[1] || 0,
  children: (c[5] || []).map((child: any) => parseCommentArray(child, currentUserId)),
  createdAt: c[6],
  editedAt: c[7] !== c[6] ? c[7] : undefined,
  status: c[8] || 0,
  userVote: currentUserId && c[9]?.includes(currentUserId) ? 'up' : 
            currentUserId && c[9]?.includes(`-${currentUserId}`) ? 'down' : null,
  parentCommentId: null,
});

export const timeAgo = (timestamp: number): string => {
  if (!timestamp) return 'just now';
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return 'just now';
  const s = Math.floor((Date.now() - date.getTime()) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  const w = Math.floor(d / 7);
  if (w < 4) return `${w}w ago`;
  const mo = Math.floor(d / 30);
  if (mo < 12) return `${mo}mo ago`;
  return `${Math.floor(mo / 12)}y ago`;
};

