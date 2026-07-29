// styles/screens/forum.ts
import { StyleSheet } from 'react-native';
import { Colors } from '../colors';

export const ForumStyles = StyleSheet.create({
  // ============================================================
  // FORUM SCREEN (forum.tsx)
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

  // ----- Header -----
  head: {
    alignItems: 'center',
    width: '100%',
    marginBottom: 8,
    marginTop: 4,
  },

  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.text,
  },

  subtitle: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginBottom: 20,
    textAlign: 'center',
  },

  // ----- Sort Row -----
  sortRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 12,
  },

  sort: {
    flexDirection: 'row',
    flex: 1,
  },

  sortBtn: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    marginRight: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  sortBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },

  sortText: {
    color: Colors.textSecondary,
    fontSize: 12,
  },

  sortTextActive: {
    color: Colors.text,
    fontWeight: 'bold',
  },

  // ----- New Post Button -----
  newBtn: {
    backgroundColor: Colors.primary,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },

  newBtnText: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: 'bold',
  },

  // ----- List -----
  list: {
    paddingBottom: 20,
    width: '100%',
  },

  // ----- Forum Card -----
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
    width: '100%',
  },

  row: {
    flexDirection: 'row',
    paddingVertical: 2,
  },

  voteCol: {
    alignItems: 'center',
    paddingRight: 10,
    paddingTop: 2,
    minWidth: 28,
  },

  voteArrow: {
    color: Colors.textSecondary,
    fontSize: 18,
    fontWeight: 'bold',
  },

  voteScore: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: 'bold',
    paddingVertical: 2,
  },

  contentCol: {
    flex: 1,
  },

  cardFoot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: Colors.border + '33',
  },

  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },

  postTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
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

  postContent: {
    color: Colors.textSecondary,
    fontSize: 13,
    marginBottom: 4,
    lineHeight: 18,
  },

  commentCount: {
    color: Colors.textSecondary,
    fontSize: 12,
  },

  postDate: {
    color: Colors.textSecondary,
    fontSize: 11,
  },

  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
});