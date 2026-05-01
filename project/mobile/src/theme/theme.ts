export type Theme = {
  mode: 'light' | 'dark';
  colors: {
    background: string;
    card: string;
    text: string;
    mutedText: string;
    border: string;
    primary: string;
    danger: string;
  };
};

export const lightTheme: Theme = {
  mode: 'light',
  colors: {
    background: '#F6F7FB',
    card: '#FFFFFF',
    text: '#111827',
    mutedText: '#6B7280',
    border: '#E5E7EB',
    primary: '#2563EB',
    danger: '#DC2626',
  },
};

export const darkTheme: Theme = {
  mode: 'dark',
  colors: {
    background: '#0B1220',
    card: '#111827',
    text: '#F9FAFB',
    mutedText: '#9CA3AF',
    border: '#1F2937',
    primary: '#60A5FA',
    danger: '#F87171',
  },
};

