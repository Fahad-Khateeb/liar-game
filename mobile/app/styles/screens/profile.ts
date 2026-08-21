// styles/screens/profile.ts
import { StyleSheet } from 'react-native';
import { Colors } from '../colors';

export const ProfileStyles = StyleSheet.create({
  // ============================================================
  // PROFILE SCREEN (profile.tsx)
  // ============================================================
  
  // ----- Container -----
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: 48,
    paddingHorizontal: 20,
    paddingBottom: 20,
    alignItems: 'center',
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
  head: {
    alignItems: 'center',
    marginBottom: 24,
    width: '100%',
  },

  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },

  avatarText: {
    color: Colors.text,
    fontSize: 32,
    fontWeight: 'bold',
  },

  name: {
    fontSize: 22,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 2,
  },

  since: {
    fontSize: 13,
    color: Colors.textSecondary,
  },

  // ----- Stats -----
  stats: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
    maxWidth: 340,
    marginBottom: 24,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
  },

  statItem: {
    alignItems: 'center',
  },

  statNum: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text,
  },

  statLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },

  // ----- Analytics / Challenge Insights -----
  analytics: {
    width: '100%',
    maxWidth: 340,
    marginBottom: 24,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },

  analyticsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },

  // ----- Topics -----
  topics: {
    width: '100%',
    maxWidth: 340,
    marginBottom: 20,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
  },

  topicsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  topicsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },

  tag: {
    backgroundColor: Colors.background,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  tagText: {
    fontSize: 12,
    color: Colors.text,
  },

  empty: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    paddingVertical: 4,
  },

  // ----- Logout Button -----
  logoutBtn: {
    width: '100%',
    maxWidth: 280,
    paddingVertical: 14,
    backgroundColor: Colors.surface,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.error + '44',
    marginTop: 8,
  },

  logoutText: {
    color: Colors.error,
    fontSize: 16,
    fontWeight: '500',
  },
});