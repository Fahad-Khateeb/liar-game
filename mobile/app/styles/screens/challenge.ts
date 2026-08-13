// mobile/app/styles/screens/challenge.ts
import { StyleSheet } from 'react-native';
import { Colors } from '../colors';

export const ChallengeStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  loadingText: {
    color: Colors.textSecondary,
    marginTop: 12,
    fontSize: 16,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
  },
  topicText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  opponentText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  timerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 8,
  },
  timerText: {
    fontSize: 16,
    fontWeight: '600',
  },
  timerStatusActive: {
    fontSize: 12,
    color: Colors.success,
  },
  timerStatusEnded: {
    fontSize: 12,
    color: Colors.error,
  },
  endBtn: {
    marginTop: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: Colors.error,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  endBtnText: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  chatArea: {
    flex: 1,
  },
  chatContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  msgWrapper: {
    marginBottom: 8,
    flexDirection: 'row',
  },
  msgOwn: {
    justifyContent: 'flex-end',
  },
  msgOpp: {
    justifyContent: 'flex-start',
  },
  msgBubble: {
    maxWidth: '80%',
    padding: 10,
    borderRadius: 12,
  },
  msgBubbleOwn: {
    backgroundColor: Colors.primary,
  },
  msgBubbleOpp: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  msgMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  msgUsername: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  msgTime: {
    fontSize: 10,
    color: Colors.textSecondary,
  },
  msgText: {
    fontSize: 14,
    color: Colors.text,
  },
  typingBox: {
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  typingIndicator: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontStyle: 'italic',
  },
  inputRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: Colors.text,
    fontSize: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    maxHeight: 80,
  },
  sendBtn: {
    marginLeft: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.5,
  },
  sendBtnText: {
    color: Colors.text,
    fontWeight: '600',
  },
  // Challenge overlay styles
  challengeOverlay: {
    backgroundColor: Colors.surface,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.primary + '40',
  },
  challengeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  challengeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  challengePhase: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  challengePick: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  challengeActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  challengeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: Colors.border,
    borderRadius: 6,
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
  },
  challengeBtnActive: {
    backgroundColor: Colors.primary + '40',
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  challengeBtnConfirm: {
    backgroundColor: Colors.success,
    flex: 1,
    minWidth: '100%',
  },
  challengeBtnText: {
    fontSize: 12,
    color: Colors.text,
    fontWeight: '500',
  },
  challengeResults: {
    marginTop: 8,
    gap: 4,
  },
  challengeResultText: {
    fontSize: 13,
    color: Colors.text,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 24,
    width: '80%',
    maxWidth: 320,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 16,
    textAlign: 'center',
  },
  modalOptions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 16,
  },
  modalOption: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: Colors.border,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalOptionActive: {
    backgroundColor: Colors.primary + '40',
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  modalOptionText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  modalClose: {
    marginTop: 16,
    paddingVertical: 8,
    alignItems: 'center',
  },
  modalCloseText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
});