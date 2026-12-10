// styles/screens/home.ts
import { StyleSheet } from 'react-native';
import { Colors } from '../colors';

export const HomeStyles = StyleSheet.create({
  // ----- Container -----
  container: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: 20, alignItems: 'center' },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  loadingText: { color: Colors.text, fontSize: 18 },
  // ----- Welcome -----
  welcome: { fontSize: 24, fontWeight: '600', color: Colors.text, textAlign: 'center', marginBottom: 20, marginTop: 4 },
  // ----- Topic Box -----
  topicBox: { backgroundColor: Colors.surface, borderRadius: 12, padding: 16, marginBottom: 18, alignItems: 'center', width: '100%', maxWidth: 340, borderWidth: 1, borderColor: Colors.primary + '44' },
  topicLabel: { color: Colors.textSecondary, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2 },
  topicTitle: { color: Colors.primary, fontSize: 17, fontWeight: 'bold', textAlign: 'center' },
  // ============================================================
  // DURATION PICKER (durationPicker.tsx)
  // ============================================================
  durationContainer: { width: '100%', maxWidth: 340, marginBottom: 18 },
  durationLabel: { color: Colors.text, fontSize: 18, fontWeight: '600', marginBottom: 14, textAlign: 'center', letterSpacing: 0.5 },
  durationOptions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 },
  durationOpt: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 24, borderWidth: 1.5, borderColor: Colors.border, marginHorizontal: 4, marginVertical: 4, minWidth: 55, alignItems: 'center', backgroundColor: Colors.surface, shadowColor: Colors.text, shadowOffset: { width: 0, height: 2 },shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  durationOptActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + '33', shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 },shadowOpacity: 0.25, shadowRadius: 8, elevation: 4, transform: [{ scale: 1.05 }] },
  // ============================================================
  // MODE SELECTOR (Classic / Challenge)
  // ============================================================
  modeWrap: { width: '100%', maxWidth: 340, flexDirection: 'row', justifyContent: 'center', gap: 12, marginBottom: 18 },
  modeBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surface },
  modeBtnActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + '22', shadowColor: Colors.primary, shadowOffset: { width: 0, height: 2 },shadowOpacity: 0.15, shadowRadius: 4, elevation: 2 },
  modeBtnText: { color: Colors.textSecondary, fontSize: 14, fontWeight: '500' },
  modeBtnTextActive: { color: Colors.primary, fontWeight: '600' },
  // ============================================================
  // BUTTONS
  // ============================================================
  btnWrap: { width: '100%', maxWidth: 280, alignItems: 'center', marginTop: 4 },
  btnPrimary: { width: '100%', paddingVertical: 14, backgroundColor: Colors.primary, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 10, shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 },shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  btnSecondary: { width: '100%', paddingVertical: 14, backgroundColor: Colors.surface, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 10, borderWidth: 1, borderColor: Colors.border },
  btnDisabled: { opacity: 0.5, backgroundColor: Colors.textSecondary },
  btnText: { color: Colors.text, fontSize: 16, fontWeight: '600', textAlign: 'center' },
  btnTextSec: { color: Colors.text, fontSize: 15, fontWeight: '500', textAlign: 'center' },
  // ----- Ongoing Conversation View -----
  ongoingContainer: { backgroundColor: Colors.surface, borderRadius: 12, padding: 20, marginVertical: 16, alignItems: 'center', borderWidth: 1, borderColor: Colors.primary },
  ongoingTitle: { fontSize: 16, fontWeight: 'bold', color: Colors.text, marginBottom: 4 },
  ongoingOpponent: { fontSize: 14, color: Colors.textSecondary, marginBottom: 12 },
  ongoingBtn: { paddingVertical: 10, paddingHorizontal: 20, backgroundColor: Colors.primary, borderRadius: 8 },
  ongoingBtnText: { color: Colors.text, fontWeight: '600' },
  challengeInfo: { alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, backgroundColor: Colors.surface, borderRadius: 12, marginVertical: 12, borderWidth: 1, borderColor: Colors.border },
  challengeTitle: { fontSize: 18, fontWeight: 'bold', color: Colors.primary, marginBottom: 8 },
  challengeDesc: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', marginBottom: 16 },
  sessionBox: { width: '90%', padding: 20, borderRadius: 12, backgroundColor: Colors.surface || '#1e1e2e', borderWidth: 1, borderColor: Colors.primary + '40', alignItems: 'center', marginVertical: 24 },
  sessionTitle: { fontSize: 18, fontWeight: '600', color: Colors.text, marginBottom: 8 },
  sessionDesc: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center' },
});
export const ConfigStyles = StyleSheet.create({
  // ===========  Container =============
  container: { flex: 1, backgroundColor: Colors.background, paddingTop: 48, paddingHorizontal: 16, paddingBottom: 20 },
  list: { paddingTop: 8, paddingBottom: 20 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  loadingText: { color: Colors.text, fontSize: 18 },
  // ===========  Topic Box =============
  topicBox: { backgroundColor: Colors.surface, borderRadius: 12, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: Colors.border },
  topicLabel: { fontSize: 14, color: Colors.textSecondary, marginBottom: 4 },
  topicTitle: { fontSize: 20, fontWeight: '600', color: Colors.text },
  // ===========  Topic Card =============
  card: { backgroundColor: Colors.surface, borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 2, borderColor: 'transparent' },
  cardSelected: { borderColor: Colors.primary, backgroundColor: Colors.surface + '40' },
  title: { color: Colors.text, fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginBottom: 10 },
  badgeText: { color: Colors.text, fontSize: 12, fontWeight: 'bold', textTransform: 'capitalize' as const },
  // ===========  Modal Header =============
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border },
  closeBtn: { fontSize: 24, color: Colors.text, padding: 8 },
  // ===========  Duration Picker =============
  durationContainer: { backgroundColor: Colors.surface, borderRadius: 12, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: Colors.border },
  durationLabel: { fontSize: 14, color: Colors.textSecondary, marginBottom: 12 },
  durationOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  durationOpt: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border },
  durationOptActive: { backgroundColor: Colors.primary + '20', borderColor: Colors.primary },
  durationOptText: { color: Colors.text, fontSize: 14, fontWeight: '500' },
  durationOptTextActive: { color: Colors.primary, fontWeight: 'bold' },
});