import {
  ArrowLeftRight,
  BarChart3,
  LayoutDashboard,
  PiggyBank,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';
import {useState} from 'react';
import {PageId} from '../../types/finance';
import {MoneyText} from '../ui/MoneyText';

interface SidebarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  netWorth: number;
  privacyMode: boolean;
  onResetData: () => void;
}

export const NAV_ITEMS: {
  id: PageId;
  label: string;
  shortLabel: string;
  icon: typeof LayoutDashboard;
}[] = [
  {id: 'dashboard', label: 'Dashboard', shortLabel: 'Beranda', icon: LayoutDashboard},
  {id: 'transactions', label: 'Transaksi', shortLabel: 'Transaksi', icon: ArrowLeftRight},
  {id: 'budget', label: 'Anggaran', shortLabel: 'Anggaran', icon: PiggyBank},
  {id: 'investments', label: 'Investasi', shortLabel: 'Investasi', icon: TrendingUp},
  {id: 'reports', label: 'Laporan', shortLabel: 'Laporan', icon: BarChart3},
];

export function Sidebar({
  activePage,
  onNavigate,
  netWorth,
  privacyMode,
  onResetData,
}: SidebarProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <aside className="hidden lg:flex flex-col w-60 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 h-screen sticky top-0">
      {/* Brand Wordmark */}
      <div className="h-16 px-6 flex items-center border-b border-slate-200/80 dark:border-slate-800/80 shrink-0">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 flex items-center gap-2.5"
        >
          <span className="w-7 h-7 rounded-lg bg-teal-700 dark:bg-teal-600 text-white flex items-center justify-center text-sm font-bold">
            A
          </span>
          <span>ArthaKu</span>
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Navigasi utama">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive
                    ? 'text-teal-700 dark:text-teal-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Quiet Summary & Reset */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3 shrink-0">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Kekayaan Bersih
          </p>
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-50 mt-0.5 truncate">
            <MoneyText value={netWorth} privacyMode={privacyMode} />
          </p>
        </div>

        {confirmReset ? (
          <div className="flex items-center gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => {
                onResetData();
                setConfirmReset(false);
              }}
              className="flex-1 px-2.5 py-1.5 text-xs font-medium rounded-md bg-rose-600 text-white hover:bg-rose-700 transition-colors whitespace-nowrap"
            >
              Reset Data
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
            >
              Batal
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 -mx-1 rounded-md text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>Reset Data Contoh</span>
          </button>
        )}
      </div>
    </aside>
  );
}
