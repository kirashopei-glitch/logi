import React, { useCallback, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../../App';
import { fetchItems, fetchSeries, fetchSummary, Item, SeriesResponse, SummaryResponse } from '../api/client';
import { ChartView } from '../components/ChartView';
import { KPICard } from '../components/KPICard';
import { useTheme } from '../theme/ThemeProvider';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  const { theme, ready } = useTheme();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [summary, setSummary] = useState<SummaryResponse | null>(null);
  const [series, setSeries] = useState<SeriesResponse | null>(null);
  const [items, setItems] = useState<Item[]>([]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable onPress={() => navigation.navigate('Settings')} hitSlop={10}>
          <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>設定</Text>
        </Pressable>
      ),
    });
  }, [navigation, theme.colors.primary]);

  const load = useCallback(async () => {
    setError(null);
    const [s1, s2, s3] = await Promise.all([fetchSummary(), fetchSeries('weekly'), fetchItems(20)]);
    setSummary(s1);
    setSeries(s2);
    setItems(s3);
  }, []);

  const initialLoad = useCallback(async () => {
    try {
      setLoading(true);
      await load();
    } catch (e: any) {
      setError(e?.message ?? '読み込みに失敗しました');
    } finally {
      setLoading(false);
    }
  }, [load]);

  const onRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      await load();
    } catch (e: any) {
      setError(e?.message ?? '更新に失敗しました');
    } finally {
      setRefreshing(false);
    }
  }, [load]);

  React.useEffect(() => {
    if (!ready) return;
    void initialLoad();
  }, [ready, initialLoad]);

  if (!ready) return null;

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={{ color: theme.colors.danger, fontWeight: '700' }}>{error}</Text>
          <Pressable onPress={initialLoad} style={[styles.retry, { borderColor: theme.colors.border }]}>
            <Text style={{ color: theme.colors.text }}>再試行</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(x) => String(x.id)}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListHeaderComponent={
            <View>
              <FlatList
                data={summary?.kpis ?? []}
                keyExtractor={(x) => x.key}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16 }}
                renderItem={({ item }) => <KPICard label={item.label} value={item.value} />}
              />

              <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
                <ChartView title="推移（週次）" points={series?.points ?? []} />
              </View>

              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>直近データ</Text>
            </View>
          }
          contentContainerStyle={{ paddingBottom: 24 }}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => navigation.navigate('Detail', { id: item.id })}
              style={[styles.row, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.colors.text, fontWeight: '800' }} numberOfLines={1}>
                  {item.label}
                </Text>
                <Text style={{ color: theme.colors.mutedText, marginTop: 2 }} numberOfLines={1}>
                  {item.category} ・ {new Date(item.recorded_at).toLocaleString()}
                </Text>
              </View>
              <Text style={{ color: theme.colors.text, fontWeight: '900' }}>{item.value.toFixed(2)}</Text>
            </Pressable>
          )}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          ListFooterComponent={<View style={{ height: 12 }} />}
          ListFooterComponentStyle={{ paddingHorizontal: 16 }}
          contentInsetAdjustmentBehavior="automatic"
          style={{ paddingHorizontal: 16, marginTop: 12 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16, gap: 12 },
  retry: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10, borderWidth: 1 },
  sectionTitle: { marginTop: 16, marginBottom: 8, paddingHorizontal: 16, fontSize: 14, fontWeight: '900' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
});

