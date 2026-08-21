// mobile/app/components/RefreshableScrollView.tsx
import React from 'react';
import { ScrollView, RefreshControl, ScrollViewProps } from 'react-native';

interface RefreshableScrollViewProps extends ScrollViewProps {
  refreshing: boolean;
  onRefresh: () => void;
  children: React.ReactNode;
}

export const RefreshableScrollView: React.FC<RefreshableScrollViewProps> = ({
  children,
  refreshing,
  onRefresh,
  ...props
}) => (
  <ScrollView
    {...props}
    refreshControl={
      <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
    }
  >
    {children}
  </ScrollView>
);