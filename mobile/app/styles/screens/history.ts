// styles/screens/history.ts
import { StyleSheet } from 'react-native';
import { Colors } from '../colors';

export const HistoryStyles = StyleSheet.create({
  // ============================================================
  // HISTORY SCREEN (history.tsx)
  // ============================================================
  
  // ----- Container -----
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: 40,
    paddingHorizontal: 16,
    alignItems: 'center'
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

  // ----- List -----
  list: {
    paddingBottom: 20,
    width: '100%',
  },

  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
    padding: 20,
  },

  emptyText: {
    color: Colors.textSecondary,
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
  },

  // ----- Card -----
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    width: '100%',
  },

  cardTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },

  cardMeta: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginBottom: 2,
  },

  cardDate: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },

  // ----- Export Button -----
  exportBtn: {
    marginTop: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: Colors.primary + '33',
    borderRadius: 6,
    alignSelf: 'flex-start',
  },

  exportBtnText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: 'bold',
  },

  exportBtnDisabled: {
    opacity: 0.5,
  },

  // ----- Typography -----
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 20,
  },
});