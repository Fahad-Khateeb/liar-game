// forumPost.tsx
import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, ActivityIndicator, Alert, ScrollView, TextInput } from 'react-native';
import { Text } from '../app/components/Text';
import ClickableUsername from '../app/components/ClickableUsername';
import { apiRequest, getMe } from '../services/api';
import { getConversationLog } from '../services/localStorage';
import { Colors, ForumPostStyles } from './styles';
import { getCategoryColor, getCategoryColorWithOpacity } from './utils/categoryColors';
import * as Clipboard from 'expo-clipboard';
import { RefreshableScrollView } from './components/RefreshableScrollView';

interface Message {
  userId: string;
  username: string;
  text: string;
  timestamp: Date;
}

interface ForumPost {
  roomId: string;
  title: string;
  content: string;
  author: {
    userId: string;
    username: string;
  };
  upvotes: number;
  downvotes: number;
  commentCount: number;
  createdAt: string;
  editedAt?: string;
  editedCount?: number;
  conversationLog: {
    topic: { id: string; title: string; category: string };
    participants: { userId: string; username: string }[];
    messages: Message[];
    duration: number;
  };
}

interface Comment {
  _id: string;
  userId: string;
  username: string;
  content: string;
  upvotes: number;
  downvotes: number;
  parentCommentId: string | null;
  createdAt: string;
  editedAt?: string;
  editedCount?: number;
  isDeleted?: boolean;  
  children?: Comment[];
}

export default function ForumPostScreen({ route, navigation }: any) {
  const { postId } = route.params;
  const [post, setPost] = useState<ForumPost | null>(null);
  const [editingPost, setEditingPost] = useState(false);
  const [editPostText, setEditPostText] = useState('');
  const [userPostVote, setUserPostVote] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [replyText, setReplyText] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [collapsedThreads, setCollapsedThreads] = useState<Set<string>>(new Set());
  const [logExpanded, setLogExpanded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPostDetail();
    setRefreshing(false);
  };

  useEffect(() => {
    fetchCurrentUser();
    fetchPostDetail();
  }, []);

  const fetchCurrentUser = async () => {
    try {
      const user = await getMe();
      setCurrentUser(user);
    } catch (error) {
      console.log('Failed to get user:', error);
    }
  };

  const fetchPostDetail = async () => {
    try {
      const data = await apiRequest(`/api/forum/posts/${postId}`, 'GET');
      setPost(data.post);
      setComments(data.comments || []);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load forum post');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleEditPost = async () => {
    if (!editPostText.trim()) {
      Alert.alert('Error', 'Content cannot be empty');
      return;
    }
    
    setLoading(true);
    try {
      const response = await apiRequest(`/api/forum/posts/${postId}`, 'PUT', { 
        content: editPostText.trim() 
      });
      console.log('📝 Edit response:', response);  // ✅ Check if editedAt is in response
      
      // ✅ Update ALL fields from the response
      setPost(prev => prev ? { 
        ...prev, 
        content: response.content,
        editedAt: response.editedAt,      // ✅ This is the key fix
        editedCount: response.editedCount
      } : null);
      
      setEditingPost(false);
      setEditPostText('');
      Alert.alert('✅ Updated', 'Your post has been updated.');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update post');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = async () => {
    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this post? The content will be removed but replies will remain.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              await apiRequest(`/api/forum/posts/${postId}`, 'DELETE');
              Alert.alert('✅ Deleted', 'Post content has been removed.');
              navigation.goBack();
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to delete post');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const buildCommentTree = (): Comment[] => {
    const commentMap: { [key: string]: Comment } = {};
    const roots: Comment[] = [];

    comments.forEach(comment => {
        commentMap[comment._id] = { 
        ...comment, 
        children: []
        };
    });

    comments.forEach(comment => {
        if (comment.parentCommentId && commentMap[comment.parentCommentId]) {
        commentMap[comment.parentCommentId].children!.push(commentMap[comment._id]);
        } else {
        roots.push(commentMap[comment._id]);
        }
    });

    return roots;
  };

  const toggleThread = (commentId: string) => {
    const newSet = new Set(collapsedThreads);
    if (newSet.has(commentId)) {
      newSet.delete(commentId);
    } else {
      newSet.add(commentId);
    }
    setCollapsedThreads(newSet);
  };

  const handleViewLog = async () => {
    if (!post) {
      Alert.alert('Error', 'Post not found');
      return;
    }
    
    const conversationLog = await getConversationLog(post.roomId);
    
    if (!conversationLog) {
      Alert.alert('Error', 'Conversation log not found locally');
      return;
    }
    
    const logText = conversationLog.messages.map((m: any) => 
      `[${new Date(m.timestamp).toLocaleTimeString()}] ${m.username}: ${m.text}`
    ).join('\n');
    
    Alert.alert('📜 Conversation Log', logText, [
      { 
        text: 'Copy', 
        onPress: async () => {
          await Clipboard.setStringAsync(logText);
          Alert.alert('Copied!', 'Conversation log copied to clipboard.');
        }
      },
      { text: 'OK' }
    ]);
  };

  const handleVote = async (postId: string, vote: 'up' | 'down') => {
    try {
      const data = await apiRequest(`/api/forum/posts/${postId}/vote`, 'POST', { vote });
      setPost(prev => prev ? { ...prev, upvotes: data.upvotes, downvotes: data.downvotes } : null);
      setUserPostVote(data.userVote);
    } catch (error) {
        Alert.alert('Error', 'Failed to vote');
    }
  };

  const handleCommentVote = async (commentId: string, vote: 'up' | 'down') => {
    try {
      const data = await apiRequest(`/api/forum/comments/${commentId}/vote`, 'POST', { vote });
      setComments(prev => prev.map(c => 
        c._id === commentId ? { ...c, upvotes: data.upvotes, downvotes: data.downvotes } : c
      ));
    } catch (error) {
      Alert.alert('Error', 'Failed to vote on comment');
    }
  };

  const submitComment = async () => {
    if (!commentText.trim()) return;
    setSubmitting(true);
    try {
      const data = await apiRequest(`/api/forum/posts/${postId}/comments`, 'POST', { 
        content: commentText.trim(),
        parentCommentId: null
      });
      setComments(prev => [...prev, data]);
      setCommentText('');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to add comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditComment = async (commentId: string, newContent: string) => {
    try {
        const data = await apiRequest(`/api/forum/comments/${commentId}`, 'PUT', { content: newContent });
        setComments(prev => prev.map(c => 
        c._id === commentId ? { ...c, content: data.content, editedAt: data.editedAt, editedCount: data.editedCount } : c
        ));
        setEditingCommentId(null);
        setEditText('');
    } catch (error: any) {
        Alert.alert('Error', error.message || 'Failed to edit comment');
    }
  };
    
  const handleDeleteComment = async (commentId: string) => {
    Alert.alert(
      'Delete Comment',
      'Are you sure you want to delete this comment?',
      [
      { text: 'Cancel', style: 'cancel' },
      {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
          try {
              await apiRequest(`/api/forum/comments/${commentId}`, 'DELETE');
              setComments(prev => prev.filter(c => c._id !== commentId));
              setPost(prev => prev ? { ...prev, commentCount: prev.commentCount - 1 } : null);
          } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to delete comment');
          }
          }
      }
      ]
    );
  };

  const timeAgo = (dateString: string): string => {
    const now = new Date();
    const date = new Date(dateString);
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    const intervals = {
      year: 31536000,
      month: 2592000,
      week: 604800,
      day: 86400,
      hour: 3600,
      minute: 60,
    };
    
    if (seconds < 60) return 'just now';
    if (seconds < intervals.hour) {
      const mins = Math.floor(seconds / intervals.minute);
      return `${mins}m ago`;
    }
    if (seconds < intervals.day) {
      const hours = Math.floor(seconds / intervals.hour);
      return `${hours}h ago`;
    }
    if (seconds < intervals.week) {
      const days = Math.floor(seconds / intervals.day);
      return `${days}d ago`;
    }
    if (seconds < intervals.month) {
      const weeks = Math.floor(seconds / intervals.week);
      return `${weeks}w ago`;
    }
    if (seconds < intervals.year) {
      const months = Math.floor(seconds / intervals.month);
      return `${months}mo ago`;
    }
    const years = Math.floor(seconds / intervals.year);
    return `${years}y ago`;
  };

  const handleReportComment = async (commentId: string) => {
    Alert.alert(
        'Report Comment',
        'Please provide a reason for reporting this comment:',
        [
        { text: 'Cancel', style: 'cancel' },
        {
            text: 'Report',
            style: 'destructive',
            onPress: async () => {
            try {
                await apiRequest(`/api/forum/comments/${commentId}/report`, 'POST', { reason: 'Inappropriate content' });
                Alert.alert('Reported', 'Thank you. The comment has been reported.');
            } catch (error: any) {
                Alert.alert('Error', error.message || 'Failed to report comment');
            }
            }
        }
        ]
    );
  };

  const submitReply = async (parentCommentId: string) => {
    if (!replyText.trim()) return;
    setSubmitting(true);
    try {
      const data = await apiRequest(`/api/forum/posts/${postId}/comments`, 'POST', { 
        content: replyText.trim(),
        parentCommentId: parentCommentId
      });
      setComments(prev => [...prev, data]);
      setReplyText('');
      setReplyingTo(null);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to add reply');
    } finally {
      setSubmitting(false);
    }
  };

  const renderCommentTree = (item: Comment, depth: number = 0) => {
    const isReplying = replyingTo === item._id;
    const isCollapsed = collapsedThreads.has(item._id);
    const hasChildren = item.children && item.children.length > 0;
    const childCount = hasChildren ? item.children!.length : 0;
    const isEditing = editingCommentId === item._id;
    const isOwnComment = item.userId === currentUser?._id;

    return (
      <View key={item._id} style={ForumPostStyles.commentWrap}>
        <View style={[ForumPostStyles.commentRow]}>
          
          <View style={ForumPostStyles.voteCol}>
            <TouchableOpacity onPress={() => handleCommentVote(item._id, 'up')}>
              <Text style={ForumPostStyles.voteArrow}>▲</Text>
            </TouchableOpacity>
            <Text style={ForumPostStyles.voteScore}>{item.upvotes - item.downvotes}</Text>
            <TouchableOpacity onPress={() => handleCommentVote(item._id, 'down')}>
              <Text style={ForumPostStyles.voteArrow}>▼</Text>
            </TouchableOpacity>
          </View>

          <View style={ForumPostStyles.commentContent}>
            <View style={ForumPostStyles.commentHead}>
              <Text style={ForumPostStyles.commentAuthor}>{item.username}</Text>
              <Text style={ForumPostStyles.commentDate}>
                {timeAgo(item.createdAt)}
                {item.editedAt && ` (edited ${timeAgo(item.editedAt)})`}
              </Text>
            </View>
            
            {isEditing ? (
              <View style={ForumPostStyles.editBox}>
                <TextInput
                  style={[ForumPostStyles.commentInput, ForumPostStyles.editInput, { color: Colors.text }]}
                  value={editText}
                  onChangeText={setEditText}
                  multiline
                  maxLength={1000}
                />
                <View style={ForumPostStyles.editActions}>
                  <TouchableOpacity 
                    style={[ForumPostStyles.commentSubmitBtn, !editText.trim() && ForumPostStyles.disabled]}
                    onPress={() => handleEditComment(item._id, editText)}
                    disabled={!editText.trim()}
                  >
                    <Text style={ForumPostStyles.commentSubmitText}>Save</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={ForumPostStyles.cancelBtn}
                    onPress={() => {
                      setEditingCommentId(null);
                      setEditText('');
                    }}
                  >
                    <Text style={ForumPostStyles.cancelText}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <Text style={ForumPostStyles.commentContent} selectable={true}>
                {item.content}
              </Text>
            )}

            <View style={ForumPostStyles.commentActions}>
              <TouchableOpacity 
                style={ForumPostStyles.replyBtn}
                onPress={() => setReplyingTo(isReplying ? null : item._id)}
              >
                <Text style={ForumPostStyles.replyBtnText}>Reply</Text>
              </TouchableOpacity>
              
              {isOwnComment && !isEditing && (
                <>
                  <TouchableOpacity 
                    style={ForumPostStyles.actionBtn}
                    onPress={() => {
                      setEditText(item.content);
                      setEditingCommentId(item._id);
                    }}
                  >
                    <Text style={ForumPostStyles.actionText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={ForumPostStyles.actionBtn}
                    onPress={() => handleDeleteComment(item._id)}
                  >
                    <Text style={[ForumPostStyles.actionText, ForumPostStyles.deleteText]}>Delete</Text>
                  </TouchableOpacity>
                </>
              )}
              
              {!isOwnComment && (
                <TouchableOpacity 
                  style={ForumPostStyles.actionBtn}
                  onPress={() => handleReportComment(item._id)}
                >
                  <Text style={[ForumPostStyles.actionText, ForumPostStyles.reportText]}>Report</Text>
                </TouchableOpacity>
              )}
              
              {hasChildren && (
                <TouchableOpacity 
                  style={ForumPostStyles.collapseBtn}
                  onPress={() => toggleThread(item._id)}
                >
                  <Text style={ForumPostStyles.collapseText}>
                    {isCollapsed ? `▶ ${childCount} replies` : `▼ ${childCount} replies`}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {isReplying && (
              <View style={ForumPostStyles.replyInputRow}>
                <TextInput
                  style={[ForumPostStyles.commentInput, ForumPostStyles.replyInput, { color: Colors.text }]}
                  placeholder={`Reply to ${item.username}...`}
                  placeholderTextColor={Colors.textSecondary}
                  value={replyText}
                  onChangeText={setReplyText}
                  multiline
                  maxLength={1000}
                />
                <TouchableOpacity 
                  style={[ForumPostStyles.commentSubmitBtn, !replyText.trim() && ForumPostStyles.disabled]}
                  onPress={() => submitReply(item._id)}
                  disabled={!replyText.trim() || submitting}
                >
                  <Text style={ForumPostStyles.commentSubmitText}>Reply</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        {hasChildren && !isCollapsed && (
          <View style={ForumPostStyles.repliesBox}>
            {item.children!.map((child: Comment) => renderCommentTree(child, depth + 1))}
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={ForumPostStyles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={ForumPostStyles.loadingText}>Loading post...</Text>
      </View>
    );
  }

  if (!post) {
    return (
      <View style={ForumPostStyles.container}>
        <Text style={ForumPostStyles.noComments}>Post not found</Text>
      </View>
    );
  }

  const commentTree = buildCommentTree();
  
  return (
    <RefreshableScrollView 
      refreshing={refreshing} 
      onRefresh={onRefresh} 
      style={{ flex: 1, backgroundColor: Colors.background }}
    >
      <View style={ForumPostStyles.container}>
        {/* Post Content */}
        <View style={ForumPostStyles.card}>
          <View style={ForumPostStyles.postRow}>
            {/* Vote Column */}
            <View style={ForumPostStyles.postVoteCol}>
              <TouchableOpacity onPress={() => handleVote(post.roomId, 'up')}>
                <Text style={[
                  ForumPostStyles.postVoteArrow,
                  userPostVote === 'up' && { color: Colors.primary }
                ]}>▲</Text>
              </TouchableOpacity>
              <Text style={ForumPostStyles.postVoteScore}>{post.upvotes - post.downvotes}</Text>
              <TouchableOpacity onPress={() => handleVote(post.roomId, 'down')}>
                <Text style={[
                  ForumPostStyles.postVoteArrow,
                  userPostVote === 'down' && { color: Colors.error }
                ]}>▼</Text>
              </TouchableOpacity>
            </View>
            
            {/* Content Column */}
            <View style={ForumPostStyles.postContentCol}>
              {/* Title + Participants row */}
              <View style={ForumPostStyles.titleRow}>
                <Text style={ForumPostStyles.postTitle}>{post.title}</Text>
                <View style={ForumPostStyles.participants}>
                  {post.conversationLog?.participants?.map((p, index) => (
                    <TouchableOpacity 
                      key={p.userId}
                      onPress={() => navigation.navigate('Profile', { userId: p.userId })}
                    >
                      <Text style={[
                        ForumPostStyles.participant,
                        index > 0 && { color: Colors.textSecondary }
                      ]}>
                        {index === 0 ? p.username : ` | ${p.username}`}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              
              {/* Topic Tag with category color */}
              {post.conversationLog?.topic && (
                <View style={[
                  ForumPostStyles.topicTag,
                  { backgroundColor: getCategoryColorWithOpacity(post.conversationLog.topic.category) }
                ]}>
                  <Text style={[
                    ForumPostStyles.topicTagText,
                    { color: getCategoryColor(post.conversationLog.topic.category) }
                  ]}>
                    {post.conversationLog.topic.title}
                  </Text>
                </View>
              )}
              
              {/* Content with Edit/Delete */}
              {editingPost ? (
                <View style={ForumPostStyles.editBox}>
                  <TextInput
                    style={[ForumPostStyles.commentInput, ForumPostStyles.editInput, { color: Colors.text }]}
                    value={editPostText}
                    onChangeText={setEditPostText}
                    multiline
                    maxLength={1000}
                    placeholder="Edit your post..."
                    placeholderTextColor={Colors.textSecondary}
                  />
                  <View style={ForumPostStyles.editActions}>
                    <TouchableOpacity 
                      style={[ForumPostStyles.commentSubmitBtn, !editPostText.trim() && ForumPostStyles.disabled]}
                      onPress={handleEditPost}
                      disabled={!editPostText.trim() || loading}
                    >
                      <Text style={ForumPostStyles.commentSubmitText}>Save</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={ForumPostStyles.cancelBtn}
                      onPress={() => {
                        setEditingPost(false);
                        setEditPostText('');
                      }}
                    >
                      <Text style={ForumPostStyles.cancelText}>Cancel</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <>
                  {post.content ? (
                    <Text style={ForumPostStyles.postContent} selectable={true}>
                      {post.content}
                    </Text>
                  ) : (
                    <Text style={[ForumPostStyles.postContent, { fontStyle: 'italic', color: Colors.textSecondary }]}>
                      [This post has been deleted]
                    </Text>
                  )}
                </>
              )}

              {/* Edit/Delete buttons for post owner */}
              <View style={ForumPostStyles.postFooter}>
                {currentUser?._id === post.author.userId && !editingPost && (
                  <View style={ForumPostStyles.postActions}>
                    <TouchableOpacity 
                      style={ForumPostStyles.actionBtn}
                      onPress={() => {
                        setEditPostText(post.content || '');
                        setEditingPost(true);
                      }}
                    >
                      <Text style={ForumPostStyles.actionText}>Edit</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={ForumPostStyles.actionBtn}
                      onPress={handleDeletePost}
                    >
                      <Text style={[ForumPostStyles.actionText, ForumPostStyles.deleteText]}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                )}
                
                {/* Uploader info */}
                <Text style={ForumPostStyles.postDate}>
                  {post.editedAt ? (
                    <>edited {timeAgo(post.editedAt)} by {' '}<ClickableUsername userId={post.author.userId} username={post.author.username} navigation={navigation} />
                    </>
                  ) : (
                    <>submitted {timeAgo(post.createdAt)} by {' '}<ClickableUsername userId={post.author.userId} username={post.author.username} navigation={navigation} />
                    </>
                  )}
                </Text>
              </View>
            </View>
          </View>
          {/* Conversation Log Preview - Collapsible */}
          {post.conversationLog && (
            <View style={ForumPostStyles.conversationLog}>
              <TouchableOpacity 
                style={ForumPostStyles.logHeader}
                onPress={() => setLogExpanded(!logExpanded)}
                activeOpacity={0.7}
              >
                <Text style={ForumPostStyles.logLabel}>📜 Conversation Log</Text>
                <Text style={ForumPostStyles.logToggle}>
                  {logExpanded ? '▲ Hide' : '▼ View'}
                </Text>
              </TouchableOpacity>
              
              {logExpanded && (
                <View style={ForumPostStyles.logContent}>
                  <Text style={ForumPostStyles.logTopic}>Topic: {post.conversationLog.topic.title}</Text>
                  <Text style={ForumPostStyles.logUsers}>
                    Participants: {post.conversationLog.participants.map(p => p.username).join(', ')}
                  </Text>
                  <Text style={ForumPostStyles.logTime}>
                    Duration: {Math.floor(post.conversationLog.duration / 60)}m {post.conversationLog.duration % 60}s
                  </Text>
                  
                  {/* Log Messages */}
                  <View style={ForumPostStyles.logMessages}>
                    {post.conversationLog.messages.map((msg, idx) => (
                      <View key={idx} style={ForumPostStyles.logMessageRow}>
                        <Text style={ForumPostStyles.logMessageTime}>
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Text>
                        <Text style={ForumPostStyles.logMessageUser}>{msg.username}:</Text>
                        <Text style={ForumPostStyles.logMessageText} selectable={true}>
                          {msg.text}
                        </Text>
                      </View>
                    ))}
                  </View>
                  
                  <TouchableOpacity 
                    style={ForumPostStyles.logCopyBtn}
                    onPress={async () => {
                      const logText = post.conversationLog?.messages.map((m: any) => 
                        `[${new Date(m.timestamp).toLocaleTimeString()}] ${m.username}: ${m.text}`
                      ).join('\n');
                      if (logText) {
                        await Clipboard.setStringAsync(logText);
                        Alert.alert('Copied!', 'Conversation log copied to clipboard.');
                      }
                    }}
                  >
                    <Text style={ForumPostStyles.logCopyText}>📋 Copy Full Log</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
        </View>

        {/* Comments Section */}
        <View style={ForumPostStyles.comments}>
          <Text style={ForumPostStyles.commentsTitle}>💬 Comments ({post.commentCount})</Text>
          
          {/* Comment Input - Fixed Layout */}
          <View style={ForumPostStyles.commentInputWrap}>
            <TextInput
              style={ForumPostStyles.commentInput}
              placeholder="Add a comment..."
              placeholderTextColor={Colors.textSecondary}
              value={commentText}
              onChangeText={setCommentText}
              multiline
              numberOfLines={2}
              textAlignVertical="center"
            />
            <TouchableOpacity 
              style={[
                ForumPostStyles.commentSubmitBtn,
                !commentText.trim() && ForumPostStyles.disabled
              ]}
              onPress={submitComment}
              disabled={!commentText.trim() || submitting}
            >
              <Text style={ForumPostStyles.commentSubmitText}>Post</Text>
            </TouchableOpacity>
          </View>

          {/* Comments Tree */}
          {commentTree.length === 0 ? (
            <Text style={ForumPostStyles.noComments}>No comments yet. Be the first!</Text>
          ) : (
            <View>
              {commentTree.map((item: Comment) => renderCommentTree(item, 0))}
            </View>
          )}
        </View>
      </View>
    </RefreshableScrollView>
  );
}