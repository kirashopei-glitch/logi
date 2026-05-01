import axios from 'axios';

import { getApiBaseUrl } from '../storage/settings';

export type KPI = { key: string; label: string; value: number | string | null };
export type SummaryResponse = { kpis: KPI[] };

export type Period = 'daily' | 'weekly' | 'monthly';
export type SeriesPoint = { x: string; y: number };
export type SeriesResponse = { period: Period; points: SeriesPoint[] };

export type Item = {
  id: number;
  label: string;
  value: number;
  category: string;
  recorded_at: string;
};

async function getClient() {
  const baseURL = await getApiBaseUrl();
  return axios.create({
    baseURL,
    timeout: 10000,
  });
}

export async function fetchSummary(): Promise<SummaryResponse> {
  const client = await getClient();
  const res = await client.get<SummaryResponse>('/api/summary');
  return res.data;
}

export async function fetchSeries(period: Period): Promise<SeriesResponse> {
  const client = await getClient();
  const res = await client.get<SeriesResponse>('/api/data', { params: { period } });
  return res.data;
}

export async function fetchItems(limit = 20): Promise<Item[]> {
  const client = await getClient();
  const res = await client.get<Item[]>('/api/items', { params: { limit } });
  return res.data;
}

export async function fetchItemById(id: number): Promise<Item | null> {
  const items = await fetchItems(100);
  return items.find((x) => x.id === id) ?? null;
}

