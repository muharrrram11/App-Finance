import {Eye, EyeOff, Moon, Plus, Sun} from 'lucide-react';
import {PageId} from '../../types/finance';
import {formatMonthID} from '../../utils/format';

interface HeaderProps {
  activePage: PageId;
  selectedMonth: string;
  availableMonths: string[];
  onMonthChange: (monthKey: string) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  privacyMode: boolean;
  onTogglePrivacy: () => void;
  onAddTransaction: () => void;
}

const PAGE_TITLES: Record<PageId, string> = {
  dashboard: 'Ringkasan Keuangan',
  transactions: 'Riwayat Transaksi',
  budget: 'Anggaran & Target',
  investments: 'Portofolio Investasi',
  reports: 'Laporan & Analisis',
};

export function Header({
  activePage,
  selectedMonth,
  availableMonths,
  onMonthChange,
  theme,
  onToggleTheme,
  privacyMode,
  onTogglePrivacy,
  onAddTransaction,
}: HeaderProps) {
  const showMonthPicker =
    activePage === 'dashboard' || activePage === 'budget' || activePage === 'reports';

  return (
    <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shrink-0">
      {/* Left: Page title (+ mobile brand mark) */}
      <div className="flex items-center gap-3 min-w-0">
        <span className="lg:hidden w-7 h-7 rounded-lg bg-teal-700 dark:bg-teal-600 text-white flex items-center justify-center text-sm font-bold shrink-0">
          A
        </span>
        <h1 className="text-base sm:text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50 truncate">
          {PAGE_TITLES[activePage]}
        </h1>
      </div>

      {/* Right: Functional Controls */}
      <div className="flex items-center gap-2 shrink-0">
        {showMonthPicker && (
          <select
            aria-label="Pilih bulan"
            value={selectedMonth}
            onChange={(e) => onMonthChange(e.target.value)}
            className="hidden sm:block h-9 px-3 pr-7 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
          >
            {availableMonths.map((mk) => (
              <option key={mk} value={mk}>
                {formatMonthID(mk, 'long')}
              </option>
            ))}
          </select>
        )}

        <button
          type="button"
          onClick={onTogglePrivacy}
          aria-label={privacyMode ? 'Tampilkan nominal saldo' : 'Sembunyikan nominal saldo'}
          title={privacyMode ? 'Tampilkan Saldo' : 'Sembunyikan Saldo'}
          className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 hover:bg-slate-50 dark:hover:text-slate-50 dark:hover:bg-slate-700 transition-colors shrink-0"
        >
          {privacyMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Beralih ke mode terang' : 'Beralih ke mode gelap'}
          title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
          className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 hover:bg-slate-50 dark:hover:text-slate-50 dark:hover:bg-slate-700 transition-colors shrink-0"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={onAddTransaction}
          className="h-9 px-3 sm:px-4 inline-flex items-center gap-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">Tambah Transaksi</span>
          <span className="sm:hidden">Catat</span>
        </button>
      </div>
    </header>
  );
}
