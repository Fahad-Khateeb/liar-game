import React from 'react';
import { TouchableOpacity, Text } from 'react-native';
import { SidebarStyles } from '../styles/sidebar';

interface RibbonButtonProps {
  onPress: () => void;
}

export default function RibbonButton({ onPress }: RibbonButtonProps) {
  return (
    <TouchableOpacity style={SidebarStyles.ribbonButton} onPress={onPress}>
      <Text style={SidebarStyles.ribbonText}>☰</Text>
    </TouchableOpacity>
  );
}