// styles/screens/auth.ts
import { StyleSheet } from 'react-native';
import { Colors } from '../colors';

export const AuthStyles = StyleSheet.create({
  // ============================================================
  // AUTH SCREENS (login.tsx, register.tsx)
  // ============================================================
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },

  title: {
    fontSize: 42,
    fontWeight: 'bold',
    color: Colors.primary,
    textAlign: 'center',
    marginBottom: 4,
  },

  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 40,
  },

  form: {
    width: '100%',
    maxWidth: 360,
    alignItems: 'stretch',
  },

  input: {
    width: '100%',
    height: 50,
    backgroundColor: Colors.surface,
    borderRadius: 10,
    paddingHorizontal: 16,
    color: Colors.text,
    marginBottom: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  btn: {
    width: '100%',
    height: 50,
    backgroundColor: Colors.primary,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 20,
  },

  btnText: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: '600',
  },

  linkWrap: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 8,
  },

  link: {
    color: Colors.primary,
    fontSize: 15,
    textAlign: 'center',
    fontWeight: '500',
  },

  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
});