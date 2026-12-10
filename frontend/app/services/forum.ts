import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { apiRequest, fetchTopicById, getMe } from '../services/api';
import { ForumPost, Comment } from '../types';
import { parseCommentArray } from '../utils/forum';

// ============ FORUM LIST HOOK ============
export const useForumList = () => {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'new' | 'top' | 'controversial'>('new');
  const [refreshing, setRefreshing] = useState(false);
  const [topicsMap, setTopicsMap] = useState<Map<number, any>>(new Map());

  const fetchTopics = async () => {
    try {
      const config = await apiRequest('/api/config', 'GET');
      const map = new Map();
      config.classic?.topics?.forEach((t: any) => {
        map.set(t.id, t);
      });
      setTopicsMap(map);
    } catch (e) {
      console.log('Failed to fetch topics');
    }
  };

  const fetchPosts = async () => {
    try {
      const data = await apiRequest(`/api/forum/posts?sort=${sortBy}`, 'GET');
      const transformed = (data.posts || []).map((post: any) => {
        const rawLog = post.log || [];
        const topicId = rawLog[0];
        const topicData = topicsMap.get(topicId);
        return {
          ...post,
          upvotes: post.votes?.[0] || 0,
          downvotes: post.votes?.[1] || 0,
          log: {
            topic: {
              id: topicId || 0,
              title: topicData?.title || (post.type === 0 ? 'Red or Blue' : 'Conversation'),
              category: topicData?.category || (post.type === 0 ? 'Challenge' : 'General')
            },
            duration: rawLog[1] || 0,
            participants: rawLog[2] || [],
            messages: (rawLog[3] || []).map((m: any) => ({
              userId: m[0],
              username: m[1],
              text: m[2],
              timestamp: new Date(m[3])
            }))
          }
        };
      });
      setPosts(transformed);
    } catch (error) {
      Alert.alert('Error', 'Failed to load forum posts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTopics();
  }, []);

  useEffect(() => {
    if (topicsMap.size > 0) fetchPosts();
  }, [sortBy, topicsMap]);


  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPosts();
    setRefreshing(false);
  };

  return {
    posts,
    loading,
    sortBy,
    setSortBy,
    refreshing,
    onRefresh,
    votePost: (postId: string, vote: 'up' | 'down') => votePost(postId, vote, setPosts)
  };
};

// ============ FORUM POST HOOK ============
export const useForumPost = (postId: string) => {
  const navigation = useNavigation();
  const [post, setPost] = useState<ForumPost | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [editingPost, setEditingPost] = useState(false);
  const [editPostText, setEditPostText] = useState('');
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [commentText, setCommentText] = useState('');
  const [replyText, setReplyText] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [collapsedThreads, setCollapsedThreads] = useState<Set<string>>(new Set());
  const [logExpanded, setLogExpanded] = useState(false);

  const fetchPostDetail = async () => {
    try {
      const post = await apiRequest(`/api/forum/posts/${postId}`, 'GET');
      const rawLog = post.log || [];
      const topicId = rawLog[0];
      let topicTitle = 'Conversation', topicCategory = 'General';
      if (topicId > 0) {
        try {
          const topicData = await fetchTopicById(String(topicId));
          topicTitle = topicData?.title || 'Conversation';
          topicCategory = topicData?.category || 'General';
        } catch (e) {}
      }
      setPost({
        roomId: post.roomId,
        title: post.title,
        content: post.content,
        type: post.type,
        author: { userId: post.author[0], username: post.author[1] },
        votes: post.votes || [0, 0],
        comments: [],
        createdAt: post.createdAt,
        editedAt: post.updatedAt !== post.createdAt ? post.updatedAt : undefined,
        editedCount: 0,
        log: rawLog.length > 0 ? [
          topicId,                             // 0
          rawLog[1] || 0,                      // 1: duration
          rawLog[2] || [],                     // 2: participants (raw array)
          rawLog[3] || []                      // 3: messages (raw array)
        ] : null,
        topicData: { title: topicTitle, category: topicCategory }
      });
      setComments((post.comments || []).map((c: any) => parseCommentArray(c, currentUser?._id)));
    } catch (error) {
      Alert.alert('Error', 'Failed to load forum post');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const fetchCurrentUser = async () => {
    try { setCurrentUser(await getMe()); } catch (e) {}
  };

  const submitComment = async (text: string, parentId: string | null = null) => {
    if (!text.trim()) return;
    setSubmitting(true);
    try {
      const data = await apiRequest(`/api/forum/posts/${postId}/comments`, 'POST', {
        content: text.trim(),
        parentId: parentId
      });
      const newComment = parseCommentArray(data);
      
      if (parentId) {
        setComments(prev => {
          const updated = [...prev];
          const findAndAdd = (items: any[]): boolean => {
            for (const item of items) {
              if (item._id === parentId) {
                if (!item.children) item.children = [];
                item.children.push(newComment);
                return true;
              }
              if (item.children && findAndAdd(item.children)) return true;
            }
            return false;
          };
          if (!findAndAdd(updated)) updated.push(newComment);
          return updated;
        });
      } else {
        setComments(prev => [...prev, newComment]);
      }
      
      setCommentText('');
      setReplyText('');
      setReplyingTo(null);
    } catch (e) {
      Alert.alert('Error', 'Failed to add comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditPost = async () => {
    if (!editPostText.trim()) return;
    setLoading(true);
    try {
      const res = await apiRequest(`/api/forum/posts/${postId}`, 'PUT', { content: editPostText.trim() });
      setPost(prev => prev ? { ...prev, content: res.content, editedAt: res.editedAt || res.updatedAt } : null);
      setEditingPost(false);
      setEditPostText('');
      Alert.alert('✅ Updated', 'Your post has been updated.');
    } catch (e) { Alert.alert('Error', 'Failed to update post'); }
    finally { setLoading(false); }
  };

  const handleDeletePost = async () => {
    Alert.alert('Delete Post', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try { await apiRequest(`/api/forum/posts/${postId}`, 'DELETE'); navigation.goBack(); } 
        catch (e) { Alert.alert('Error', 'Failed to delete'); }
      }}
    ]);
  };

  const handleEditComment = async (commentId: string, newContent: string) => {
    try {
      const data = await apiRequest(`/api/forum/comments/${commentId}`, 'PUT', { content: newContent });
      const updateNestedComment = (items: any[]): any[] => {
        return items.map(item => {
          if (item._id === commentId) {
            return { ...item, content: data.content, editedAt: data.updatedAt || data.editedAt || Date.now() };
          }
          if (item.children) return { ...item, children: updateNestedComment(item.children) };
          return item;
        });
      };
      setComments(prev => updateNestedComment(prev));
      setEditingCommentId(null);
      setEditText('');
      Alert.alert('✅ Updated', 'Comment updated.');
    } catch (e) { 
      Alert.alert('Error', 'Failed to edit comment'); 
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    Alert.alert('Delete Comment', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try {
          await apiRequest(`/api/forum/comments/${commentId}`, 'DELETE');
          setComments(prev => {
            const updateTree = (items: any[]): any[] => {
              return items
                .map(item => {
                  if (item._id === commentId) {
                    if (item.children && item.children.length > 0) {
                      return { ...item, status: 1, content: '[deleted]' };
                    } else {
                      return null;
                    }
                  }
                  if (item.children && item.children.length > 0) {
                    return { ...item, children: updateTree(item.children) };
                  }
                  return item;
                })
                .filter(Boolean);
            };
            return updateTree(prev);
          });
        } catch (e) { Alert.alert('Error', 'Failed to delete'); }
      }}
    ]);
  };

  const handleCommentVote = async (commentId: string, vote: 'up' | 'down') => {
    try {
      const data = await apiRequest(`/api/forum/comments/${commentId}/vote`, 'POST', { vote });
      const updateVotes = (items: any[]): any[] => {
        return items.map(item => {
          if (item._id === commentId) {
            return { ...item, upvotes: data.votes?.[0] || 0, downvotes: data.votes?.[1] || 0, userVote: data.userVote || null };
          }
          if (item.children) return { ...item, children: updateVotes(item.children) };
          return item;
        });
      };
      setComments(prev => updateVotes(prev));
    } catch (e) { Alert.alert('Error', 'Failed to vote'); }
  };

  const toggleThread = (id: string) => {
    const newSet = new Set(collapsedThreads);
    newSet.has(id) ? newSet.delete(id) : newSet.add(id);
    setCollapsedThreads(newSet);
  };

  useEffect(() => {
    fetchCurrentUser();
    fetchPostDetail();
  }, []);

  return {
    post, comments, currentUser, loading, refreshing, setRefreshing,
    editingPost, setEditingPost, editPostText, setEditPostText,
    editingCommentId, setEditingCommentId,
    editText, setEditText, commentText, setCommentText,
    replyText, setReplyText, replyingTo, setReplyingTo,
    submitting, collapsedThreads, logExpanded, setLogExpanded,
    votePost: (vote: 'up' | 'down') => votePost(postId, vote, setPost),
    handleCommentVote, submitComment,
    handleEditPost, handleDeletePost, handleEditComment, handleDeleteComment,
    toggleThread, fetchPostDetail
  };
};

// ============ SHARED VOTE FUNCTION ============
export const votePost = async (
  postId: string,
  vote: 'up' | 'down',
  setState: React.Dispatch<React.SetStateAction<any>>
) => {
  try {
    const data = await apiRequest(`/api/forum/posts/${postId}/vote`, 'POST', { vote });
    setState((prev: any) => {
      if (Array.isArray(prev)) {
        return prev.map((p: any) =>
          p._id === postId
            ? { ...p, upvotes: data.votes?.[0] || 0, downvotes: data.votes?.[1] || 0, userVote: data.userVote || null }
            : p
        );
      } else {
        return { ...prev, votes: data.votes || [0, 0], userVote: data.userVote || null };
      }
    });
  } catch (error) {
    Alert.alert('Error', 'Failed to vote');
  }
};
export const countAllComments = (comments: Comment[]): number => {
  let count = 0;
  for (const comment of comments) {
    count += 1; // Count this comment
    if (comment.children && comment.children.length > 0) {
      count += countAllComments(comment.children); // Count children recursively
    }
  }
  return count;
};
