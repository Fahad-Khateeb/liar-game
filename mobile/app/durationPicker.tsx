// mobile/app/durationPicker.tsx
import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Text } from '../app/components/Text';
import { HomeStyles } from './styles';

interface DurationPickerProps {
  selectedDuration: number;
  onSelect: (duration: number) => void;
}

const DURATION_OPTIONS = [
  { label: '10m', value: 600 },
  { label: '15m', value: 900 },
  { label: '30m', value: 1800 },
  { label: '1hr', value: 3600 },
  { label: '2hr', value: 7200 },
];

export default function DurationPicker({ selectedDuration, onSelect }: DurationPickerProps) {
  return (
    <View style={HomeStyles.durationContainer}>
      <Text style={HomeStyles.durationLabel}>⏱️ Duration</Text>
      <View style={HomeStyles.durationOptions}>
        {DURATION_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            style={[
              HomeStyles.durationOpt,
              selectedDuration === opt.value && HomeStyles.durationOptActive,
            ]}
            onPress={() => onSelect(opt.value)}
          >
            <Text
              style={[
                HomeStyles.durationOptText,
                selectedDuration === opt.value && HomeStyles.durationOptTextActive,
              ]}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}