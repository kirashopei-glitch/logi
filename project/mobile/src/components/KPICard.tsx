import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

export function KPICard({ label, value }: { label: string; value: string | number | null }) {
  const { theme } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
      <Text style={[styles.label, { color: theme.colors.mutedText }]} numberOfLines={1}>
        {label}
      </Text>
      <Text style={[styles.value, { color: theme.colors.text }]} numberOfLines={1}>
        {value === null ? '-' : String(value)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 160,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginRight: 10,
  },
  label: { fontSize: 12, fontWeight: '600' },
  value: { marginTop: 8, fontSize: 20, fontWeight: '800' },
});

