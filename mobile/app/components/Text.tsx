import React from 'react';
import { Text as RNText, TextProps } from 'react-native';

export const Text = (props: TextProps) => {
  // ✅ Always apply selectable unless explicitly set to false
  return <RNText {...props} selectable={props.selectable !== false} />;
};

export default Text;