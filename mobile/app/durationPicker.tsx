import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Layout, Typography } from './styles';

interface DurationPickerProps {
  selectedDuration: number;
  onSelectDuration: (duration: number) => void;
}

const DURATION_OPTIONS = [
  { label: '3 min', value: 180 },
  { label: '5 min', value: 300 },
  { label: '10 min', value: 600 },
  { label: '15 min', value: 900 },
  { label: '30 min', value: 1800 },
];

export default function DurationPicker({ selectedDuration, onSelectDuration }: DurationPickerProps) {
  return (
    <View style={Layout.durationContainer}>
      <Text style={Typography.durationLabel}>Select Duration:</Text>
      <View style={Layout.durationOptions}>
        {DURATION_OPTIONS.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[
              Layout.durationOption,
              selectedDuration === option.value && Layout.durationOptionSelected
            ]}
            onPress={() => onSelectDuration(option.value)}
          >
            <Text style={[
              Typography.durationOptionText,
              selectedDuration === option.value && Typography.durationOptionTextSelected
            ]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}