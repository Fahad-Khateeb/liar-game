import { StyleSheet } from 'react-native';
import { Colors } from './colors';

export const Layout = StyleSheet.create({
  
  // Existing styles
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
    padding: 20,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // New topic list style
  listContent: {
    paddingBottom: 20,
  },
  selectedTopicContainer: {
    backgroundColor: Colors.surface,
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
    alignItems: 'center',
    width: '100%',
  },

  // New matchmaking styles
  queueContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    marginVertical: 30,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    width: '100%',
  },

  // Debate screen styles
  header: {
    marginBottom: 20,
    alignItems: 'center',
    width: '100%',
  },
  chatArea: {
    flex: 1,
    width: '100%',
  },
  chatContent: {
    paddingBottom: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    width: '100%',
    marginTop: 10,
  },
  messageContainer: {
    backgroundColor: Colors.surface,
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
    width: '100%',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: Colors.surface,
    borderRadius: 8,
    width: '100%',
  },

  // Message bubbles
  messageWrapper: {
    marginBottom: 10,
    maxWidth: '85%',
  },
  ownMessageWrapper: {
    alignSelf: 'flex-end',
  },
  opponentMessageWrapper: {
    alignSelf: 'flex-start',
  },
  messageBubble: {
    padding: 12,
    borderRadius: 12,
  },
  ownMessageBubble: {
    backgroundColor: Colors.ownMessage,
    borderBottomRightRadius: 4,
  },
  opponentMessageBubble: {
    backgroundColor: Colors.opponentMessage,
    borderBottomLeftRadius: 4,
  },
  messageMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  typingIndicatorContainer: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignSelf: 'flex-start',
  },

  // History Screen - unique names
  historyListContent: {
    paddingBottom: 20,
    width: '100%',
  },
  historyCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    width: '100%',
  },
  
  // History Detail - unique names
  historyDetailHeader: {
    alignItems: 'center',
    marginBottom: 20,
    width: '100%',
  },
  historyDetailMessage: {
    backgroundColor: Colors.surface,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    width: '100%',
  },

  // Duration Picker
  durationContainer: {
    width: '100%',
    marginBottom: 20,
  },
  durationOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  durationOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    marginHorizontal: 4,
    marginVertical: 4,
  },
  durationOptionSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '33',
  },

  // Forum styles
  forumHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 10,
  },
  forumSortContainer: {
    flexDirection: 'row',
    marginBottom: 15,
    width: '100%',
  },
  forumSortButton: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginRight: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  forumSortButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  forumCreateButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  forumPostCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    width: '100%',
  },
  forumPostHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  forumPostFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  forumVoteContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  forumVoteButton: {
    fontSize: 16,
    paddingHorizontal: 4,
  },
  forumContentInput: {
    height: 120,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  forumLogPreview: {
    backgroundColor: Colors.surface,
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
    width: '100%',
  },
  forumListContent: {
    paddingBottom: 20,
    width: '100%',
  },

  // Drawer styles
  drawerStyle: {
    backgroundColor: Colors.drawerBackground,
    width: 280,
  },
  drawerLabelStyle: {
    fontSize: 16,
  },
  drawerHeaderStyle: {
    backgroundColor: Colors.background,
  },
  drawerHeaderTint: {
    color: Colors.text,
  },
  drawerHeaderTitleStyle: {
    fontWeight: 'bold',
  },

  // Profile styles
  profileHeader: {
    alignItems: 'center',
    marginBottom: 30,
    width: '100%',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 30,
  },
  statItem: {
    alignItems: 'center',
  },
});