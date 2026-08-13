// styles/screens/createPost.ts
import { StyleSheet } from 'react-native';
import { Colors } from '../colors';

export const CreatePostStyles = StyleSheet.create({
  // ============================================================
  // CREATE FORUM POST SCREEN (createForumPost.tsx)
  // ============================================================
  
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

  // ----- Conversation Info -----
  infoBox: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.primary,
    width: '100%',
  },

  infoLabel: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 6,
  },

  infoTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },

  infoMeta: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginBottom: 2,
  },

  // ----- Log Preview -----
  logBox: {
    backgroundColor: Colors.background,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },

  logLabel: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },

  logText: {
    color: Colors.textSecondary,
    fontSize: 12,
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

  btnCancel: {
    marginTop: 30,
  },

  cancelText: {
    color: Colors.textSecondary,
    fontSize: 14,
  },

  // ----- Inputs -----
  input: {
    width: '100%',
    height: 50,
    backgroundColor: Colors.surface,
    borderRadius: 8,
    paddingHorizontal: 15,
    color: Colors.text,
    marginBottom: 15,
  },

  inputContent: {
    height: 120,
    paddingTop: 12,
    textAlignVertical: 'top',
  },

  // ----- Preview Button -----
  previewBtn: {
    marginTop: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: Colors.primary + '33',
    borderRadius: 6,
    alignSelf: 'flex-start',
  },

  previewBtnText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: 'bold',
  },

  // ----- Typography -----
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

  disabled: {
    opacity: 0.6,
  },

  // ----- Post Type Selector -----
  typeSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
    marginBottom: 8,
  },

  typeBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },

  typeBtnActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '33',
  },

  typeBtnDisabled: {
    opacity: 0.4,
  },

  typeBtnText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '500',
  },

  typeBtnTextActive: {
    color: Colors.primary,
  },

  typeBtnTextDisabled: {
    color: Colors.textSecondary,
  },
});