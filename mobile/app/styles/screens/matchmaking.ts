// styles/screens/matchmaking.ts
import { StyleSheet } from 'react-native';
import { Colors } from '../colors';

export const MatchmakingStyles = StyleSheet.create({
  // ============================================================
  // MATCHMAKING SCREEN (matchmaking.tsx)
  // ============================================================
  
  // ----- Container -----
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 20,
    justifyContent: 'center',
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

  // ----- Queue Box -----
  queueBox: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    marginVertical: 30,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    width: '100%',
  },

  // ----- Typography -----
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 10,
  },

  subtitle: {
    fontSize: 16,
    color: Colors.primary,
    marginBottom: 20,
    textAlign: 'center',
  },

  status: {
    color: Colors.text,
    fontSize: 16,
    marginTop: 20,
    textAlign: 'center',
  },

  waiting: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginTop: 10,
    textAlign: 'center',
  },

  duration: {
    color: Colors.text,
    fontSize: 16,
    marginBottom: 10,
    textAlign: 'center',
  },

  // ----- Buttons -----
  btn: {
    width: '80%',
    height: 50,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },

  btnText: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: 'bold',
  },
});