import {Check, Trash2, X} from 'lucide-react';
import {useEffect, useState} from 'react';

interface ConfirmDeleteButtonProps {
  onConfirm: () => void;
  label?: string;
  compact?: boolean;
  className?: string;
}

export function ConfirmDeleteButton({
  onConfirm,
  label = 'Hapus',
  compact = true,
  className = '',
}: ConfirmDeleteButtonProps) {
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!confirming) return;
    const t = setTimeout(() => setConfirming(false), 4000);
    return () => clearTimeout(t);
  }, [confirming]);

  if (confirming) {
    return (
      <div className={`inline-flex items-center gap-1 ${className}`}>
        <button
          type="button"
          onClick={() => {
            setConfirming(false);
            onConfirm();
          }}
          className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md bg-rose-600 text-white hover:bg-rose-700 transition-colors whitespace-nowrap shrink-0"
          aria-label="Konfirmasi hapus"
        >
          <Check className="w-3.5 h-3.5" />
          <span>Ya</span>
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="inline-flex items-center p-1 text-xs font-medium rounded-md text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
          aria-label="Batal hapus"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      className={`inline-flex items-center gap-1.5 rounded-md text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:text-slate-400 dark:hover:text-rose-400 dark:hover:bg-rose-950/50 transition-colors whitespace-nowrap shrink-0 ${
        compact ? 'p-1.5' : 'px-2.5 py-1.5 text-xs font-medium'
      } ${className}`}
      aria-label={label}
      title={label}
    >
      <Trash2 className="w-4 h-4" />
      {!compact && <span>{label}</span>}
    </button>
  );
}
