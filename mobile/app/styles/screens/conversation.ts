// styles/screens/conversation.ts
import { StyleSheet } from 'react-native';
import { Colors } from '../colors';

export const ConversationStyles = StyleSheet.create({
  // ============================================================
  // DEBATE SCREEN (conversation.tsx)
  // ============================================================
  
  // ----- Container -----
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: 20,
    paddingHorizontal: 12,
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

  // ----- Header -----
  header: {
    marginBottom: 20,
    alignItems: 'center',
    width: '100%',
  },

  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 10,
  },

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

  // ----- Timer -----
  timerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: Colors.surface,
    borderRadius: 8,
    width: '100%',
  },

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

  // ----- Chat -----
  chatArea: {
    flex: 1,
    width: '100%',
  },

  chatContent: {
    paddingBottom: 20,
  },

  // ----- Messages -----
  msgWrapper: {
    marginBottom: 10,
    maxWidth: '85%',
  },

  msgOwn: {
    alignSelf: 'flex-end',
  },

  msgOpp: {
    alignSelf: 'flex-start',
  },

  msgBubble: {
    padding: 12,
    borderRadius: 12,
  },

  msgBubbleOwn: {
    backgroundColor: Colors.ownMessage,
    borderBottomRightRadius: 4,
  },

  msgBubbleOpp: {
    backgroundColor: Colors.opponentMessage,
    borderBottomLeftRadius: 4,
  },

  msgMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },

  msgUsername: {
    color: Colors.messageText,
    fontWeight: 'bold',
    fontSize: 12,
    opacity: 0.8,
  },

  msgText: {
    color: Colors.messageText,
    fontSize: 14,
  },

  msgTime: {
    color: Colors.messageTime,
    fontSize: 10,
  },

  // ----- Typing -----
  typingBox: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignSelf: 'flex-start',
  },

  typingIndicator: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontStyle: 'italic',
  },

  // ----- Input -----
  inputRow: {
    flexDirection: 'row',
    width: '100%',
    marginTop: 10,
  },

  input: {
    flex: 1,
    height: 50,
    backgroundColor: Colors.surface,
    borderRadius: 8,
    paddingHorizontal: 15,
    color: Colors.text,
  },

  // ----- Buttons -----
  sendBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginLeft: 10,
  },

  sendBtnDisabled: {
    opacity: 0.5,
  },

  sendBtnText: {
    color: Colors.text,
    fontWeight: 'bold',
  },

  endBtn: {
    backgroundColor: '#ff4444',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginTop: 8,
    alignSelf: 'center',
  },

  endBtnText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
  },

  phaseTag: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600',
    backgroundColor: Colors.primary + '20',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    overflow: 'hidden',
  },

  // system message styles
  systemMessageContainer: {
    alignItems: 'center',
    marginVertical: 6,
  },
  systemMessageText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    textAlign: 'center',
    paddingHorizontal: 16,
  },
});