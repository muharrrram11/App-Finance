const idrFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 4,
});

const integerFormatter = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 0,
});

export function formatIDR(value: number, options?: {signed?: boolean}): string {
  const safeVal = Number.isFinite(value) ? Math.round(value) : 0;
  const formatted = idrFormatter.format(Math.abs(safeVal)).replace(/\s/g, ' ');
  if (safeVal < 0) return `-${formatted}`;
  if (options?.signed && safeVal > 0) return `+${formatted}`;
  return formatted;
}

export function formatCompactIDR(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000_000) {
    const num = abs / 1_000_000_000;
    return `${sign}Rp ${num.toFixed(num >= 10 ? 0 : 1).replace('.', ',')} M`;
  }
  if (abs >= 1_000_000) {
    const num = abs / 1_000_000;
    return `${sign}Rp ${num.toFixed(num >= 100 || num % 1 === 0 ? 0 : 1).replace('.', ',')} jt`;
  }
  if (abs >= 1_000) {
    return `${sign}Rp ${Math.round(abs / 1_000)} rb`;
  }
  return `${sign}Rp ${Math.round(abs)}`;
}

export function formatPercent(value: number, options?: {signed?: boolean; decimals?: number}): string {
  const decimals = options?.decimals ?? 1;
  const safeVal = Number.isFinite(value) ? value : 0;
  const absFormatted = Math.abs(safeVal).toFixed(decimals).replace('.', ',');
  if (safeVal < 0) return `-${absFormatted}%`;
  if (options?.signed && safeVal > 0) return `+${absFormatted}%`;
  return `${absFormatted}%`;
}

export function formatUnits(value: number): string {
  return numberFormatter.format(value);
}

export function formatThousandInput(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  return integerFormatter.format(Number(digits));
}

export function parseThousandInput(formatted: string): number {
  const digits = formatted.replace(/\D/g, '');
  return digits ? Number(digits) : 0;
}

export const MASKED_IDR = 'Rp •••••••';

export function formatDateID(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateShortID(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

export function formatMonthID(monthKey: string, style: 'long' | 'short' = 'long'): string {
  const [y, m] = monthKey.split('-').map(Number);
  if (!y || !m) return monthKey;
  const date = new Date(y, m - 1, 1);
  return new Intl.DateTimeFormat('id-ID', {
    month: style,
    year: style === 'long' ? 'numeric' : '2-digit',
  }).format(date);
}

export function toMonthKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentMonthKey(): string {
  return toMonthKey(new Date());
}

export function getPreviousMonthKey(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, m - 2, 1);
  return toMonthKey(d);
}

export function getLastNMonths(n: number, anchorMonthKey?: string): string[] {
  const [y, m] = (anchorMonthKey ?? getCurrentMonthKey()).split('-').map(Number);
  const result: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(y, m - 1 - i, 1);
    result.push(toMonthKey(d));
  }
  return result;
}

export function getDaysInMonth(monthKey: string): number {
  const [y, m] = monthKey.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

export function getElapsedDaysInMonth(monthKey: string): number {
  const now = new Date();
  const currentKey = toMonthKey(now);
  if (monthKey === currentKey) {
    return Math.max(1, now.getDate());
  }
  return getDaysInMonth(monthKey);
}
