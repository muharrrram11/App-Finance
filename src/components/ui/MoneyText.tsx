import {formatCompactIDR, formatIDR, MASKED_IDR} from '../../utils/format';

interface MoneyTextProps {
  value: number;
  privacyMode: boolean;
  signed?: boolean;
  compact?: boolean;
  className?: string;
}

export function MoneyText({
  value,
  privacyMode,
  signed = false,
  compact = false,
  className = '',
}: MoneyTextProps) {
  if (privacyMode) {
    return (
      <span
        className={`tabular-nums select-none tracking-tight ${className}`}
        aria-label="Nominal disembunyikan"
      >
        {MASKED_IDR}
      </span>
    );
  }
  const text = compact
    ? formatCompactIDR(value)
    : formatIDR(value, {signed});
  return <span className={`tabular-nums ${className}`}>{text}</span>;
}
