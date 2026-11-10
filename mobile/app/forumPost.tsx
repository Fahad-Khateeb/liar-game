import React from 'react';
import { View, ScrollView, RefreshControl, TouchableOpacity, ActivityIndicator, Alert, TextInput } from 'react-native';
import { Text } from '../app/components/Text';
import ClickableUsername from '../app/components/ClickableUsername';
import { useForumPost, timeAgo, countAllComments } from './utils/forumUtils';
import { Colors, ForumPostStyles } from './styles';
import * as Clipboard from 'expo-clipboard';

export default function ForumPostScreen({ route, navigation }: any) {
  const { postId } = route.params;
  const {
    post, comments, currentUser, loading, refreshing, setRefreshing,
    editingPost, setEditingPost, editPostText, setEditPostText,
    editingCommentId, setEditingCommentId,
    editText, setEditText, commentText, setCommentText,
    replyText, setReplyText, replyingTo, setReplyingTo,
    submitting, collapsedThreads, logExpanded, setLogExpanded,
    votePost, handleCommentVote, submitComment,
    handleEditPost, handleDeletePost, handleEditComment, handleDeleteComment,
    toggleThread, fetchPostDetail
  } = useForumPost(postId);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPostDetail();
    setRefreshing(false);
  };
  const totalComments = countAllComments(comments);

  const renderCommentTree = (item: any, depth: number = 0) => {
    const isReplying = replyingTo === item._id;
    const isCollapsed = collapsedThreads.has(item._id);
    const hasChildren = item.children && item.children.length > 0;
    const childCount = hasChildren ? item.children.length : 0;
    const isEditing = editingCommentId === item._id;
    const isOwn = item.userId === currentUser?._id;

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
                {item.editedAt && item.editedAt > item.createdAt && ` (edited ${timeAgo(item.editedAt)})`}
              </Text>
            </View>
            
            {isEditing ? (
              <View style={ForumPostStyles.editBox}>
                <TextInput style={[ForumPostStyles.commentInput, ForumPostStyles.editInput, { color: Colors.text }]} value={editText} onChangeText={setEditText} multiline maxLength={1000} />
                <View style={ForumPostStyles.editActions}>
                  <TouchableOpacity style={[ForumPostStyles.commentSubmitBtn, !editText.trim() && ForumPostStyles.disabled]} onPress={() => handleEditComment(item._id, editText)} disabled={!editText.trim()}>
                    <Text style={ForumPostStyles.commentSubmitText}>Save</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={ForumPostStyles.cancelBtn} onPress={() => { setEditingCommentId(null); setEditText(''); }}>
                    <Text style={ForumPostStyles.cancelText}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              item.status === 1 ? (
                <Text style={[ForumPostStyles.commentContent, ForumPostStyles.deletedText]}>[deleted]</Text>
              ) : (
                <Text style={ForumPostStyles.commentContent} selectable={true}>{item.content}</Text>
              )
            )}

            <View style={ForumPostStyles.commentActions}>
              <TouchableOpacity style={ForumPostStyles.replyBtn} onPress={() => setReplyingTo(isReplying ? null : item._id)}>
                <Text style={ForumPostStyles.replyBtnText}>Reply</Text>
              </TouchableOpacity>
              {isOwn && !isEditing && (
                <>
                  <TouchableOpacity style={ForumPostStyles.actionBtn} onPress={() => { setEditText(item.content); setEditingCommentId(item._id); }}>
                    <Text style={ForumPostStyles.actionText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={ForumPostStyles.actionBtn} onPress={() => handleDeleteComment(item._id)}>
                    <Text style={[ForumPostStyles.actionText, ForumPostStyles.deleteText]}>Delete</Text>
                  </TouchableOpacity>
                </>
              )}
              {!isOwn && (
                <TouchableOpacity style={ForumPostStyles.actionBtn} onPress={() => {}}>
                  <Text style={[ForumPostStyles.actionText, ForumPostStyles.reportText]}>Report</Text>
                </TouchableOpacity>
              )}
              {hasChildren && (
                <TouchableOpacity style={ForumPostStyles.collapseBtn} onPress={() => toggleThread(item._id)}>
                  <Text style={ForumPostStyles.collapseText}>
                    {isCollapsed ? `▶ ${childCount} replies` : `▼ ${childCount} replies`}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {isReplying && (
              <View style={ForumPostStyles.replyInputRow}>
                <TextInput style={[ForumPostStyles.commentInput, ForumPostStyles.replyInput, { color: Colors.text }]} placeholder={`Reply to ${item.username}...`} placeholderTextColor={Colors.textSecondary} value={replyText} onChangeText={setReplyText} multiline maxLength={1000} />
                <TouchableOpacity style={[ForumPostStyles.commentSubmitBtn, !replyText.trim() && ForumPostStyles.disabled]} onPress={() => submitComment(replyText, item._id)} disabled={!replyText.trim() || submitting}>
                  <Text style={ForumPostStyles.commentSubmitText}>Reply</Text>
                </TouchableOpacity>
              </View>
            )}
            
          </View>
        </View>

        {hasChildren && !isCollapsed && (
          <View style={ForumPostStyles.repliesBox}>
            {item.children.map((child: any) => renderCommentTree(child, depth + 1))}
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

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.background }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh}/>}
    >
      <View style={ForumPostStyles.container}>
        {/* Post */}
        <View style={ForumPostStyles.card}>
          <View style={ForumPostStyles.postRow}>
            <View style={ForumPostStyles.postVoteCol}>
              <TouchableOpacity onPress={() => votePost('up')}>
                <Text style={[ForumPostStyles.postVoteArrow, post.userVote === 'up' && { color: Colors.primary }]}>▲</Text>
              </TouchableOpacity>
              <Text style={ForumPostStyles.postVoteScore}>{post.votes[0] - post.votes[1]}</Text>
              <TouchableOpacity onPress={() => votePost('down')}>
                <Text style={[ForumPostStyles.postVoteArrow, post.userVote === 'down' && { color: Colors.error }]}>▼</Text>
              </TouchableOpacity>
            </View>
            
            <View style={ForumPostStyles.postContentCol}>
              <View style={ForumPostStyles.titleRow}>
                <Text style={ForumPostStyles.postTitle}>{post.title}</Text>
                <View style={ForumPostStyles.participants}>
                  {post.log?.participants?.map((p, i) => (
                    <TouchableOpacity key={p.userId} onPress={() => navigation.navigate('Profile', { userId: p.userId })}>
                      <Text style={[ForumPostStyles.participant, i > 0 && { color: Colors.textSecondary }]}>
                        {i === 0 ? p.username : ` | ${p.username}`}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              
              {post.log?.topic && (
                <View style={[ForumPostStyles.topicTag, { backgroundColor: Colors.getCategoryColorWithOpacity(post.log.topic.category) }]}>
                  <Text style={[ForumPostStyles.topicTagText, { color: Colors.getCategoryColor(post.log.topic.category) }]}>
                    {post.log.topic.category}
                  </Text>
                </View>
              )}
              
              {editingPost ? (
                <View style={ForumPostStyles.editBox}>
                  <TextInput style={[ForumPostStyles.commentInput, ForumPostStyles.editInput, { color: Colors.text }]} value={editPostText} onChangeText={setEditPostText} multiline maxLength={1000} placeholder="Edit your post..." placeholderTextColor={Colors.textSecondary} />
                  <View style={ForumPostStyles.editActions}>
                    <TouchableOpacity style={[ForumPostStyles.commentSubmitBtn, !editPostText.trim() && ForumPostStyles.disabled]} onPress={handleEditPost} disabled={!editPostText.trim() || loading}>
                      <Text style={ForumPostStyles.commentSubmitText}>Save</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={ForumPostStyles.cancelBtn} onPress={() => { setEditingPost(false); setEditPostText(''); }}>
                      <Text style={ForumPostStyles.cancelText}>Cancel</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <>
                  {post.content ? (
                    <Text style={ForumPostStyles.postContent} selectable={true}>{post.content}</Text>
                  ) : (
                    <Text style={[ForumPostStyles.postContent, { fontStyle: 'italic', color: Colors.textSecondary }]}>[This post has been deleted]</Text>
                  )}
                </>
              )}

              <View style={ForumPostStyles.postFooter}>
                {currentUser?._id === post.author.userId && !editingPost && (
                  <View style={ForumPostStyles.postActions}>
                    <TouchableOpacity style={ForumPostStyles.actionBtn} onPress={() => { setEditPostText(post.content || ''); setEditingPost(true); }}>
                      <Text style={ForumPostStyles.actionText}>Edit</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={ForumPostStyles.actionBtn} onPress={handleDeletePost}>
                      <Text style={[ForumPostStyles.actionText, ForumPostStyles.deleteText]}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                )}
                <Text style={ForumPostStyles.postDate}>
                  {post.editedAt && post.editedAt > post.createdAt ? (
                    <>edited {timeAgo(post.editedAt)} by <ClickableUsername userId={post.author.userId} username={post.author.username} navigation={navigation} /></>
                  ) : (
                    <>submitted {timeAgo(post.createdAt)} by <ClickableUsername userId={post.author.userId} username={post.author.username} navigation={navigation} /></>
                  )}
                </Text>
              </View>
            </View>
          </View>
          
          {/* Log */}
          {post.log && (
            <View style={ForumPostStyles.log}>
              <TouchableOpacity style={ForumPostStyles.logHeader} onPress={() => setLogExpanded(!logExpanded)} activeOpacity={0.7}>
                <Text style={ForumPostStyles.logLabel}>📜 Conversation Log</Text>
                <Text style={ForumPostStyles.logToggle}>{logExpanded ? '▲ Hide' : '▼ View'}</Text>
              </TouchableOpacity>
              {logExpanded && (
                <View style={ForumPostStyles.logContent}>
                  <Text style={ForumPostStyles.logTopic}>Topic: {post.log.topic.title}</Text>
                  <Text style={ForumPostStyles.logUsers}>Participants: {post.log.participants.map(p => p.username).join(', ')}</Text>
                  <Text style={ForumPostStyles.logTime}>Duration: {Math.floor(post.log.duration / 60)}m {post.log.duration % 60}s</Text>
                  <View style={ForumPostStyles.logMessages}>
                    {post.log.messages.map((msg) => (
                      <View key={msg.id} style={ForumPostStyles.logMessageRow}>
                        <Text style={ForumPostStyles.logMessageTime}>
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Text>
                        <Text style={ForumPostStyles.logMessageUser}>{msg.username}:</Text>
                        <Text style={ForumPostStyles.logMessageText} selectable={true}>{msg.text}</Text>
                      </View>
                    ))}
                  </View>
                  <TouchableOpacity style={ForumPostStyles.logCopyBtn} onPress={async () => {
                    const logText = post.log?.messages.map((m: any) => `[${new Date(m.timestamp).toLocaleTimeString()}] ${m.username}: ${m.text}`).join('\n');
                    if (logText) { await Clipboard.setStringAsync(logText); Alert.alert('Copied!', 'Conversation log copied to clipboard.'); }
                  }}>
                    <Text style={ForumPostStyles.logCopyText}>📋 Copy Full Log</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
        </View>

        {/* Comments */}
        <View style={ForumPostStyles.comments}>
          <Text style={ForumPostStyles.commentsTitle}>💬 Comments ({totalComments})</Text>
          <View style={ForumPostStyles.commentInputWrap}>
            <TextInput style={ForumPostStyles.commentInput} placeholder="Add a comment..." placeholderTextColor={Colors.textSecondary} value={commentText} onChangeText={setCommentText} multiline numberOfLines={2} textAlignVertical="center" />
            <TouchableOpacity style={[ForumPostStyles.commentSubmitBtn, !commentText.trim() && ForumPostStyles.disabled]} onPress={() => submitComment(commentText)} disabled={!commentText.trim() || submitting}>
              <Text style={ForumPostStyles.commentSubmitText}>Post</Text>
            </TouchableOpacity>
          </View>
          {comments.length === 0 ? (
            <Text style={ForumPostStyles.noComments}>No comments yet. Be the first!</Text>
          ) : (
            <View>
              {comments.map((item: any) => renderCommentTree(item, 0))}
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}