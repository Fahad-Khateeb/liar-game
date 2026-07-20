import { StyleSheet } from 'react-native';
import { Colors } from './colors';

export const DrawerStyles = {
  drawerStyle: {
    backgroundColor: Colors.drawerBackground,
    width: 280,
  },
  drawerActiveTintColor: Colors.primary,
  drawerInactiveTintColor: Colors.textSecondary,
  drawerLabelStyle: {
    fontSize: 16,
  } as const,
  headerStyle: {
    backgroundColor: Colors.background,
  },
  headerTintColor: Colors.text,
  headerTitleStyle: {
    fontWeight: 'bold' as const, 
  },
};