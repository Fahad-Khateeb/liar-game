import { StyleSheet } from 'react-native';
import { Colors } from '..';

export const ORStyles = StyleSheet.create({
  floatingButton: { position: 'absolute', bottom: 100, left: 16, backgroundColor: Colors.surface, borderRadius: 16, paddingVertical: 10, paddingHorizontal: 14, borderWidth: 1, borderColor: Colors.primary, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8, zIndex: 999 },
  buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  icon: { fontSize: 20 },
  textContainer: { flexDirection: 'column' },
  title: { fontSize: 12, fontWeight: '600', color: Colors.text },
  subtitle: { fontSize: 10, color: Colors.textSecondary },
  badge: { fontSize: 8, color: Colors.primary, fontWeight: '500', marginTop: 2 },
});