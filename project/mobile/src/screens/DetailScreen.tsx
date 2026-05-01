import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../../App';
import { fetchItemById, fetchSeries, Item, Period, SeriesResponse } from '../api/client';
import { ChartView } from '../components/ChartView';
import { useTheme } from '../theme/ThemeProvider';

type Props = NativeStackScreenProps<RootStackParamList, 'Detail'>;

const PERIODS: { key: Period; label: string }[] = [
  { key: 'daily', label: '日次' },
  { key: 'weekly', label: '週次' },
  { key: 'monthly', label: '月次' },
];

export function DetailScreen({ route }: Props) {
  const { theme } = useTheme();
  const [period, setPeriod] = useState<Period>('weekly');
  const [item, setItem] = useState<Item | null>(null);
  const [series, setSeries] = useState<SeriesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const id = route.params.id;

  const title = useMemo(() => `推移（${PERIODS.find((p) => p.key === period)?.label ?? ''}）`, [period]);

  const load = useCallback(async () => {
    setError(null);
    const [it, se] = await Promise.all([fetchItemById(id), fetchSeries(period)]);
    setItem(it);
    setSeries(se);
  }, [id, period]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        await load();
      } catch (e: any) {
        if (!mounted) return;
        setError(e?.message ?? '読み込みに失敗しました');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [load]);

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={{ color: theme.colors.danger, fontWeight: '800' }}>{error}</Text>
        </View>
      ) : (
        <View style={{ padding: 16, gap: 12 }}>
          <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
            <Text style={{ color: theme.colors.text, fontWeight: '900', fontSize: 16 }} numberOfLines={2}>
              {item?.label ?? `ID: ${id}`}
            </Text>
            {item ? (
              <>
                <Text style={{ color: theme.colors.mutedText, marginTop: 6 }}>
                  {item.category} ・ {new Date(item.recorded_at).toLocaleString()}
                </Text>
                <Text style={{ color: theme.colors.text, fontWeight: '900', marginTop: 10, fontSize: 20 }}>
                  {item.value.toFixed(2)}
                </Text>
              </>
            ) : (
              <Text style={{ color: theme.colors.mutedText, marginTop: 6 }}>データが見つかりませんでした</Text>
            )}
          </View>

          <View style={styles.segment}>
            {PERIODS.map((p) => {
              const active = p.key === period;
              return (
                <Pressable
                  key={p.key}
                  onPress={() => setPeriod(p.key)}
                  style={[
                    styles.segmentBtn,
                    { borderColor: theme.colors.border, backgroundColor: active ? theme.colors.primary : theme.colors.card },
                  ]}
                >
                  <Text style={{ color: active ? '#fff' : theme.colors.text, fontWeight: '800' }}>{p.label}</Text>
                </Pressable>
              );
            })}
          </View>

          <ChartView title={title} points={series?.points ?? []} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  card: { padding: 12, borderRadius: 12, borderWidth: 1 },
  segment: { flexDirection: 'row', gap: 8 },
  segmentBtn: { flex: 1, paddingVertical: 10, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
});

