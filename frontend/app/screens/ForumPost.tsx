// frontend/app/screens/ForumPost.tsx
import React, { useState, useEffect } from 'react';
import { View, ScrollView, FlatList, RefreshControl, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, Alert, TextInput } from 'react-native';
import { Text } from '../components/Text';
import ClickableUsername from '../components/ClickableUsername';
import { useForumPost, countAllComments } from '../services/forum';
import { getTopicById } from '../services/localStorage';
import { timeAgo, formatTime } from '../utils';
import { Colors, ForumPostStyles } from '../styles';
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
  
  const [topicData, setTopicData] = useState<{title: string, category: string} | null>(null);

  useEffect(() => {
    if (post?.log?.[0]) {
      getTopicById(post.log[0]).then(t => {
        if (t) setTopicData({ title: t.title, category: t.category });
      });
    }
  }, [post]);

  const totalComments = countAllComments(comments);

  const renderCommentTree = (item: any, depth: number = 0) => {
    const isReplying = replyingTo === item._id;
    const isCollapsed = collapsedThreads.has(item._id);
    const hasChildren = item.children && item.children.length > 0;
    const childCount = hasChildren ? item.children.length : 0;
    const isEditing = editingCommentId === item._id;
    const isOwn = item.userId === currentUser?._id;

    return (
      <View key={item._id}>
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
              <Text style={ForumPostStyles.commentAuthor}><ClickableUsername userId={item.userId} username={item.author} navigation={navigation} /></Text>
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
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: Colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <FlatList
        data={comments}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => renderCommentTree(item, 0)}
        style={{ flex: 1, backgroundColor: Colors.background }}
        contentContainerStyle={{ paddingBottom: 40 }}
        nestedScrollEnabled={true}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListHeaderComponent={
          <>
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
                      
                      {post.log?.[2] && (
                        <View style={ForumPostStyles.participants}>
                          <ClickableUsername 
                            userId={post.log[2][0]?.userId} 
                            username={post.log[2][0]?.username} 
                            navigation={navigation} 
                          />
                          {post.log[2][1] && (
                            <>
                              <Text style={[ForumPostStyles.participant, { color: Colors.textSecondary }]}> | </Text>
                              <ClickableUsername 
                                userId={post.log[2][1]?.userId} 
                                username={post.log[2][1]?.username} 
                                navigation={navigation} 
                              />
                            </>
                          )}
                        </View>
                      )}
                    </View>
                    
                    {topicData && (
                      <View style={[ForumPostStyles.topicTag, { backgroundColor: Colors.getCategoryColorWithOpacity(topicData.category) }]}>
                        <Text style={[ForumPostStyles.topicTagText, { color: Colors.getCategoryColor(topicData.category) }]}>
                          {topicData.category}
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

                {post.type !== 2 && (
                  <TouchableOpacity 
                    style={ForumPostStyles.logHeader} 
                    onPress={() => setLogExpanded(!logExpanded)} 
                    activeOpacity={0.7}
                  >
                    <Text style={ForumPostStyles.logLabel}>📜 Conversation Log</Text>
                    <Text style={ForumPostStyles.logToggle}>{logExpanded ? '▲ Hide' : '▼ View'}</Text>
                  </TouchableOpacity>
                )}
                
                {post.log && logExpanded && (
                  <View style={ForumPostStyles.logContent}>
                    {/* Topic Title resolved from cache */}
                    <Text style={ForumPostStyles.logTopic}>Topic: {topicData?.title || 'Unknown Topic'}</Text> 
                    
                    {/* Participants at index 2 */}
                    <Text style={ForumPostStyles.logUsers}>
                      Participants: {post.log[2]?.map((p: any) => p.username).join(', ')}
                    </Text>
                    
                    {/* Duration at index 1 */}
                    <Text style={ForumPostStyles.logTime}>
                      Duration: {formatTime(post.log[1])}
                    </Text>
                    
                    {/* Messages at index 3 */}
                    <View style={{ height: 200, marginVertical: 10 }}>
                      <ScrollView 
                        nestedScrollEnabled={true}
                        showsVerticalScrollIndicator={true}
                        contentContainerStyle={{ paddingBottom: 20 }}
                        style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.1)', borderRadius: 8 }}
                      >
                        {post.log[3]?.map((msg: any, i: number) => (
                          <View key={i} style={ForumPostStyles.logMessageRow}>
                            {/* FIX: You were missing the <Text> wrapper here */}
                            <Text style={ForumPostStyles.logMessageTime}>
                              {new Date(msg[3]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </Text>
                            <Text style={ForumPostStyles.logMessageUser}>{msg[1]}:</Text>
                            <Text style={ForumPostStyles.logMessageText} selectable={true}>{msg[2]}</Text>
                          </View>
                        ))}
                      </ScrollView>
                    </View>

                    {/* Copy Button using the correct message indices */}
                    <TouchableOpacity style={ForumPostStyles.logCopyBtn} onPress={async () => {
                      const logText = post.log![3].map((m: any) => 
                        `[${new Date(m[3]).toLocaleTimeString()}] ${m[1]}: ${m[2]}`
                      ).join('\n');
                      if (logText) { 
                        await Clipboard.setStringAsync(logText); 
                        Alert.alert('Copied!', 'Conversation log copied to clipboard.'); 
                      }
                    }}>
                      <Text style={ForumPostStyles.logCopyText}>📋 Copy Full Log</Text>
                    </TouchableOpacity>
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
              </View>
            </View>
          </>
        }
        ListEmptyComponent={
          <Text style={ForumPostStyles.noComments}>No comments yet. Be the first!</Text>
        }
      />
    </KeyboardAvoidingView>
  );
}