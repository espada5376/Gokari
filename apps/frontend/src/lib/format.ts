import { useQuery } from '@tanstack/react-query';
import { formatInTimeZone } from 'date-fns-tz';
import { DEFAULT_NUMBER_FORMAT, DEFAULT_TIMEZONE, formatQuantity } from '@gokari/shared';
import { api } from './api';
import type { Settings } from './types';

export function useSettings() {
  return useQuery({
    queryKey: ['settings'],
    queryFn: ({ signal }) => api.get<Settings>('/settings', signal),
    staleTime: 5 * 60 * 1000,
  });
}

/** Formatage uniforme des dates, heures et quantités selon les paramètres (12.5, 12.6). */
export function useFormatters() {
  const { data } = useSettings();
  const tz = data?.timezone ?? DEFAULT_TIMEZONE;
  const dateFormat = data?.dateFormat ?? 'dd/MM/yyyy';
  const timeFormat = data?.timeFormat ?? 'HH:mm';
  const numberFormat = data
    ? { decimalSeparator: data.decimalSeparator, thousandsSeparator: data.thousandsSeparator }
    : DEFAULT_NUMBER_FORMAT;
  return {
    timezone: tz,
    dateTime: (iso: string | null | undefined) =>
      iso ? formatInTimeZone(new Date(iso), tz, `${dateFormat} ${timeFormat}`) : '',
    date: (iso: string | null | undefined) =>
      iso ? formatInTimeZone(new Date(iso), tz, dateFormat) : '',
    day: (ymd: string) => {
      const [, m, d] = ymd.split('-');
      return `${d}/${m}`;
    },
    quantity: (value: string | null | undefined, symbol?: string) =>
      value == null ? '—' : `${formatQuantity(value, numberFormat)}${symbol ? ` ${symbol}` : ''}`,
  };
}
