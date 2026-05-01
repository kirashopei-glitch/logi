import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { getApiBaseUrl, setApiBaseUrl } from '../storage/settings';

function normalizeBaseUrl(input: string): string {
  const v = input.trim().replace(/\/+$/, '');
  return v;
}

export function SettingsScreen() {
  const { theme, mode, setMode } = useTheme();
  const [baseUrl, setBaseUrlState] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const v = await getApiBaseUrl();
      if (!mounted) return;
      setBaseUrlState(v);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const isDark = mode === 'dark';
  const normalized = useMemo(() => normalizeBaseUrl(baseUrl), [baseUrl]);

  async function onSave() {
    const next = normalized;
    if (!next.startsWith('http://') && !next.startsWith('https://')) {
      Alert.alert('URL形式', 'http:// または https:// から始まるURLを入力してください。');
      return;
    }
    try {
      setSaving(true);
      await setApiBaseUrl(next);
      Alert.alert('保存しました', `API: ${next}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <Text style={[styles.label, { color: theme.colors.mutedText }]}>APIエンドポイントURL</Text>
        <TextInput
          value={baseUrl}
          onChangeText={setBaseUrlState}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="http://localhost:8000"
          placeholderTextColor={theme.colors.mutedText}
          style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border }]}
        />
        <Pressable
          onPress={onSave}
          disabled={saving}
          style={[styles.saveBtn, { backgroundColor: theme.colors.primary, opacity: saving ? 0.6 : 1 }]}
        >
          <Text style={{ color: '#fff', fontWeight: '900' }}>{saving ? '保存中…' : '保存'}</Text>
        </Pressable>
        <Text style={{ marginTop: 8, color: theme.colors.mutedText }}>
          実機で接続する場合は、PCのIP（例: http://192.168.0.10:8000）にしてください。
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <View style={styles.row}>
          <Text style={{ color: theme.colors.text, fontWeight: '900' }}>ダークテーマ</Text>
          <Switch
            value={isDark}
            onValueChange={(v) => setMode(v ? 'dark' : 'light')}
            trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
          />
        </View>
      </View>

      <Pressable
        onPress={() => Alert.alert('確認', `現在のAPI: ${normalized}`)}
        style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
      >
        <Text style={{ color: theme.colors.text, fontWeight: '900' }}>現在の設定を確認</Text>
        <Text style={{ marginTop: 6, color: theme.colors.mutedText }}>{normalized}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16, gap: 12 },
  card: { borderRadius: 12, borderWidth: 1, padding: 12 },
  label: { fontWeight: '800', marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 },
  saveBtn: { marginTop: 10, borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});

