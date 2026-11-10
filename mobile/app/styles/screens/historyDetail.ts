// styles/screens/historyDetail.ts
import { StyleSheet } from 'react-native';
import { Colors } from '../colors';

export const HistoryDetailStyles = StyleSheet.create({
  
  // ----- Container -----
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: 20,
    paddingHorizontal: 16,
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

  // ✅ Header Styles
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.text,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 2,
  },

  // ----- Info Section (Elegant, left-aligned) -----
  infoSection: {
    width: '100%',
    marginBottom: 16,
    padding: 16,
    backgroundColor: Colors.surface,
    borderRadius: 12,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border + '33',
  },

  infoRowLast: {
    borderBottomWidth: 0,
  },

  infoLabel: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '500',
    width: 90,
  },

  infoValue: {
    color: Colors.text,
    fontSize: 14,
    flex: 1,
  },

  // ----- Category Tag -----
  categoryTag: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },

  categoryText: {
    color: Colors.text,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize' as const,
  },

  // ----- Participant Names (clickable) -----
  participantName: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '500',
  },

  participantSeparator: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginHorizontal: 2,
  },

  // ----- View Log Button (centered, compact) -----
  viewLogBtn: {
    marginTop: 14,
    paddingVertical: 8,
    paddingHorizontal: 20,
    backgroundColor: Colors.primary + '33',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.primary + '44',
    alignSelf: 'center',  // ✅ Centered but not full width
  },

  viewLogBtnText: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: '500',
  },

  // ----- Export Box -----
  exportBox: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
    marginBottom: 20,
    width: '100%',
  },

  exportTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },

  exportSubtitle: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginBottom: 12,
  },

  exportSuccess: {
    color: Colors.success || '#00c851',
    fontSize: 14,
    fontWeight: 'bold',
  },

  exportRejected: {
    color: Colors.error || '#ff4444',
    fontSize: 14,
    fontWeight: 'bold',
  },

  exportTimer: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 8,
  },

  // ----- Consent Buttons -----
  consentBtns: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 8,
  },

  approveBtn: {
    backgroundColor: Colors.success,
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 8,
    flex: 1,
  },

  rejectBtn: {
    backgroundColor: Colors.error,
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 8,
    flex: 1,
  },

  // ----- Buttons -----
  btn: {
    width: '100%',
    height: 50,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },

  btnText: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: 'bold',
  },

  // ----- Status Text -----
  statusText: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginTop: 8,
  },

  // ----- Empty State -----
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
  },

  // ----- Analysis Section -----
  analysisSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  analysisTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  analysisSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  analyzeBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  analyzeBtnDisabled: {
    opacity: 0.6,
  },
  analyzeBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  viewAnalysisBtn: {
    backgroundColor: Colors.success + '20',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.success,
  },
  viewAnalysisBtnText: {
    color: Colors.success,
    fontSize: 15,
    fontWeight: '600',
  },
  publishBtn: {
    backgroundColor: Colors.success,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  publishBtnText: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  rejectedText: {
    color: Colors.error,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
  exportBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  exportBtnText: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '600',
  },

  pendingText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  timerText: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },

  resetBtn: {
    padding: 8,
    alignSelf: 'flex-end',
    marginRight: 8,
  },
  resetBtnText: {
    fontSize: 12,
    color: Colors.error,
  },
  responseRow: {
    flexDirection: 'row',
    gap: 8,
  },
  viewPostBtn: {
    backgroundColor: Colors.primary,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  viewPostBtnText: {
    color: Colors.text,
    fontWeight: '600',
  },
});