// styles/screens/forumPost.ts
import { StyleSheet } from 'react-native';
import { Colors } from '../colors';

export const ForumPostStyles = StyleSheet.create({
  // ============================================================
  // FORUM POST DETAIL SCREEN (forumPost.tsx)
  // ============================================================
  
  // ----- Container -----
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: 48,
    paddingHorizontal: 12,
    paddingBottom: 20,
  },

  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },

  loadingText: {
    color: Colors.text,
    fontSize: 18,
  },

  // ----- Post Card -----
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    width: '100%',
  },

  postRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },

  postVoteCol: {
    alignItems: 'center',
    paddingRight: 12,
    paddingTop: 4,
    minWidth: 30,
  },

  postVoteArrow: {
    color: Colors.textSecondary,
    fontSize: 18,
    fontWeight: 'bold',
  },

  postVoteScore: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: 'bold',
    paddingVertical: 2,
  },

  postContentCol: {
    flex: 1,
  },

  // ----- Post Typography -----
  postTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },

  postAuthor: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginBottom: 2,
  },

  postDate: {
    color: Colors.textSecondary,
    fontSize: 11,
  },

  postContent: {
    color: Colors.textSecondary,
    fontSize: 13,
    marginBottom: 4,
    lineHeight: 18,
  },

  // ----- Participants -----
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },

  participants: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },

  participant: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: '500',
  },

  // ----- Topic Tag -----
  topicTag: {
    backgroundColor: Colors.primary + '22',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },

  topicTagText: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: '500',
  },

  // ----- Edit/Delete ----
  postFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },

  postActions: {
    flexDirection: 'row',
  },

  postEdited: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontStyle: 'italic',
    marginTop: 1,
  },

  // ----- Debate Log -----
  logLabel: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },

  logText: {
    color: Colors.textSecondary,
    fontSize: 12,
  },

  logBtn: {
    backgroundColor: Colors.primary + '33',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },

  logBtnText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: 'bold',
  },

  debateLog: {
    backgroundColor: Colors.background,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },

  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  logToggle: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: '600',
  },

  logContent: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.border + '44',
  },

  logTopic: {
    color: Colors.text,
    fontSize: 14,
    marginBottom: 2,
  },

  logUsers: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginBottom: 2,
  },

  logTime: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginBottom: 8,
  },

  logMessages: {
    maxHeight: 200,
    paddingVertical: 8,
  },

  logMessageRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingVertical: 2,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border + '22',
  },

  logMessageTime: {
    color: Colors.textSecondary,
    fontSize: 10,
    marginRight: 6,
    minWidth: 40,
  },

  logMessageUser: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: '500',
    marginRight: 4,
  },

  logMessageText: {
    color: Colors.text,
    fontSize: 12,
    flex: 1,
  },

  logCopyBtn: {
    marginTop: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: Colors.primary + '33',
    borderRadius: 6,
    alignSelf: 'center',
  },

  logCopyText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: '500',
},

  // ----- Comments Section -----
  comments: {
    width: '100%',
    marginTop: 8,
  },

  commentsTitle: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  noComments: {
    color: Colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 20,
  },

  // ----- Comment Input -----
  commentInputWrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    marginBottom: 12,
  },

  commentInput: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 8,
    padding: 10,
    paddingTop: 10,
    color: Colors.text,
    minHeight: 40,
    maxHeight: 100,
    fontSize: 14,
    borderWidth: 1,
    borderColor: Colors.border + '44',
  },

  commentSubmitBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 40,
    minWidth: 60,
    alignSelf: 'flex-end',
  },

  commentSubmitText: {
    color: Colors.text,
    fontWeight: '600',
    fontSize: 14,
  },

  // ----- Comment Thread -----
  commentWrap: {
    marginBottom: 8,
  },

  commentRow: {
    flexDirection: 'row',
    paddingVertical: 4,
  },

  voteCol: {
    alignItems: 'center',
    paddingRight: 10,
    paddingTop: 4,
    minWidth: 28,
  },

  voteArrow: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: 'bold',
  },

  voteScore: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: 'bold',
    paddingVertical: 2,
  },

  commentContent: {
    flex: 1,
    color: Colors.text,
  },

  commentHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },

  commentAuthor: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: 'bold',
  },

  commentDate: {
    color: Colors.textSecondary,
    fontSize: 12,
  },

  commentText: {
    color: Colors.text,
    fontSize: 14,
    marginBottom: 8,
  },

  // ----- Comment Actions -----
  commentActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },

  replyBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: Colors.primary + '33',
  },

  replyBtnText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: 'bold',
  },

  actionBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginLeft: 8,
  },

  actionText: {
    color: Colors.textSecondary,
    fontSize: 12,
  },

  deleteText: {
    color: Colors.error || '#ff4444',
  },

  reportText: {
    color: Colors.error || '#ff4444',
  },

  collapseBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginLeft: 8,
  },

  collapseText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: 'bold',
  },

  // ----- Edit -----
  editBox: {
    marginBottom: 8,
  },

  editActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  editInput: {
    minHeight: 60,
    marginBottom: 8,
  },

  cancelBtn: {
    marginLeft: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: Colors.surface,
  },

  cancelText: {
    color: Colors.textSecondary,
    fontSize: 14,
  },

  // ----- Reply -----
  replyInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },

  replyInput: {
    flex: 1,
    marginRight: 8,
  },

  repliesBox: {
    marginLeft: 16,
    borderLeftWidth: 1,
    borderLeftColor: Colors.border,
    paddingLeft: 8,
  },

  // ----- Utilities -----
  disabled: {
    opacity: 0.6,
  },
});