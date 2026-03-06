'use client';

import { useTheme } from 'next-themes';
import { getChartTheme } from '@/lib/chart-theme';

export function useChartTheme() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  return getChartTheme(isDark);
}
