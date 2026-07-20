import { StyleSheet } from 'react-native';
import { Colors } from './colors';

export const Typography = StyleSheet.create({
  // Existing styles
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    color: Colors.text,
    marginBottom: 40,
    textAlign: 'center',
  },
  welcome: {
    fontSize: 24,
    color: Colors.text,
    marginBottom: 40,
  },
  buttonText: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: 'bold',
  },
  linkText: {
    color: Colors.primary,
    marginTop: 20,
  },
  loadingText: {
    color: Colors.text,
    fontSize: 18,
  },
  logoutText: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  errorText: {
    color: Colors.error,
    fontSize: 14,
    marginBottom: 10,
  },

  // New topic styles
  cardTitle: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  cardDescription: {
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  categoryText: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'capitalize' as const,
  },
  selectedTopicLabel: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginBottom: 4,
  },
  selectedTopicTitle: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center' as const,
  },

  // New matchmaking styles
  statusText: {
    color: Colors.text,
    fontSize: 16,
    marginTop: 20,
    textAlign: 'center',
  },
  waitingText: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginTop: 10,
    textAlign: 'center',
  },
  topicSubtitle: {
    fontSize: 16,
    color: Colors.primary,
    marginBottom: 20,
    textAlign: 'center',
  },

  // Debate screen styles
  topicText: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginTop: 5,
    textAlign: 'center',
  },
  opponentText: {
    color: Colors.primary,
    fontSize: 14,
    marginTop: 5,
    textAlign: 'center',
  },
  sendButtonText: {
    color: Colors.text,
    fontWeight: 'bold',
  },

  // Timer styles
  timerText: {
    fontSize: 20,
    fontWeight: 'bold',
    marginRight: 15,
    fontVariant: ['tabular-nums'] as const,
  },
  timerStatus: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  timerStatusActive: {
    color: Colors.primary,
    fontSize: 12,
  },
  timerStatusEnded: {
    color: Colors.textSecondary,
    fontSize: 12,
  },

  // Message styles
  messageUsername: {
    color: Colors.messageText,
    fontWeight: 'bold',
    fontSize: 12,
    opacity: 0.8,
  },
  messageText: {
    color: Colors.messageText,
    fontSize: 14,
  },
  messageTime: {
    color: Colors.messageTime,
    fontSize: 10,
  },
  typingIndicator: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontStyle: 'italic',
  },

  // History Screen
  historyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 20,
  },
  historyCardTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  historyCardMeta: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginBottom: 2,
  },
  historyCardDate: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  historyEmptyText: {
    color: Colors.textSecondary,
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
  },

  // History Detail
  historyDetailTopic: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginTop: 5,
  },
  historyDetailOpponent: {
    color: Colors.primary,
    fontSize: 14,
    marginTop: 5,
  },
  historyDetailDuration: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 5,
  },
  historyDetailUsername: {
    color: Colors.primary,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  historyDetailText: {
    color: Colors.text,
    fontSize: 14,
  },
  historyDetailTime: {
    color: Colors.textSecondary,
    fontSize: 10,
    marginTop: 4,
    alignSelf: 'flex-end',
  },

  // Duration Picker
  durationLabel: {
    color: Colors.text,
    fontSize: 16,
    marginBottom: 10,
    textAlign: 'center',
  },
  durationOptionText: {
    color: Colors.text,
  },
  durationOptionTextSelected: {
    color: Colors.primary,
    fontWeight: 'bold',
  },

  // Forum styles
  forumTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  forumSubtitle: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginBottom: 20,
    textAlign: 'center',
  },
  forumPostTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  forumPostAuthor: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  forumPostContent: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginBottom: 8,
  },
  forumPostDate: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  forumVoteCount: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: 'bold',
    paddingHorizontal: 6,
  },
  forumCommentCount: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  forumSortText: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  forumSortTextActive: {
    color: Colors.text,
    fontWeight: 'bold',
  },
  forumCreateButtonText: {
    color: Colors.text,
    fontWeight: 'bold',
    fontSize: 14,
  },
  forumLogPreviewLabel: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  forumLogPreviewText: {
    color: Colors.textSecondary,
    fontSize: 12,
  },

  // Profile styles
  avatarText: {
    color: Colors.text,
    fontSize: 32,
    fontWeight: 'bold' as const,
  },
  memberSince: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  statNumber: {
    color: Colors.text,
    fontSize: 24,
    fontWeight: 'bold' as const,
  },
  statLabel: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
});