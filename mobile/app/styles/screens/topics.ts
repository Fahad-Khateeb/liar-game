// styles/screens/topics.ts
import { StyleSheet } from 'react-native';
import { Colors } from '../colors';

export const TopicsStyles = StyleSheet.create({
  // ============================================================
  // TOPICS SCREEN (topics.tsx)
  // ============================================================
  
  // ----- Container -----
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: 48,
    paddingHorizontal: 16,
    paddingBottom: 20,
  },

  list: {
    paddingTop: 8,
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

  // ----- Card -----
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },

  cardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.surface + '40',
  },

  // ----- Card Content -----
  title: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },

  desc: {
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },

  // ----- Category Badge -----
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 10,
  },

  badgeText: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'capitalize' as const,
  },
});