import { StyleSheet } from 'react-native';
import { Colors } from './colors';

export const InputStyles = StyleSheet.create({
  default: {
    width: '100%',
    height: 50,
    backgroundColor: Colors.surface,
    borderRadius: 8,
    paddingHorizontal: 15,
    color: Colors.text,
    marginBottom: 15,
  },
   // Debate screen styles
  debateInput: {
    flex: 1,
    height: 50,
    backgroundColor: Colors.surface,
    borderRadius: 8,
    paddingHorizontal: 15,
    color: Colors.text,
  },
});