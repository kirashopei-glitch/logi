import React from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { LineChart } from 'react-native-chart-kit';

import { SeriesPoint } from '../api/client';
import { useTheme } from '../theme/ThemeProvider';

export function ChartView({ title, points }: { title: string; points: SeriesPoint[] }) {
  const { theme } = useTheme();
  const width = Dimensions.get('window').width - 32;

  const labels = points.map((p) => p.x);
  const data = points.map((p) => p.y);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>{title}</Text>
      {points.length === 0 ? (
        <Text style={{ color: theme.colors.mutedText }}>データがありません</Text>
      ) : (
        <LineChart
          data={{
            labels: labels.slice(Math.max(0, labels.length - 6)),
            datasets: [{ data: data.slice(Math.max(0, data.length - 6)) }],
          }}
          width={width}
          height={220}
          yAxisSuffix=""
          chartConfig={{
            backgroundColor: theme.colors.card,
            backgroundGradientFrom: theme.colors.card,
            backgroundGradientTo: theme.colors.card,
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(37, 99, 235, ${opacity})`,
            labelColor: () => theme.colors.mutedText,
            propsForDots: { r: '3' },
          }}
          bezier
          style={styles.chart}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 12, borderRadius: 12, borderWidth: 1 },
  title: { fontSize: 14, fontWeight: '800', marginBottom: 8 },
  chart: { borderRadius: 12 },
});

