import { Screen } from '@/components/screen';
import React from 'react';
import { Text } from 'react-native';

export default function ProjectBudgetScreen() {
  return (
    <Screen>
      <Text style={{ fontSize: 25 }}>
        Här ser man budgeten för sitt projekt
      </Text>
    </Screen>
  );
}