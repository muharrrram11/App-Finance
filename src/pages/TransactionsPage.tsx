import {Download, Pencil, Plus, Search, X} from 'lucide-react';
import {useMemo, useState} from 'react';
import {ConfirmDeleteButton} from '../components/ui/ConfirmDeleteButton';
import {MoneyText} from '../components/ui/MoneyText';
import {
  Account,
  ALL_CATEGORIES,
  Transaction,
  TransactionType,
} from '../types/finance';
import {formatDateID, formatMonthID} from '../utils/format';

interface TransactionsPageProps {
  transactions: Transaction[];
  accounts: Account[];
  availableMonths: string[];
  privacyMode: boolean;
  onAddTransaction: () => void;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
}

const SELECT_CLASS =
  'h-9 px-3 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600 transition-colors';

function escapeCsv(val: string | number): string {
  const s = String(val);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function TransactionsPage({
  transactions,
  accounts,
  availableMonths,
  privacyMode,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
}: TransactionsPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [accountFilter, setAccountFilter] = useState<string>('all');
  const [monthFilter, setMonthFilter] = useState<string>('all');

  const accountMap = useMemo(
    () => new Map(accounts.map((a) => [a.id, a.name])),
    [accounts]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...transactions]
      .filter((tx) => {
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
        if (
          accountFilter !== 'all' &&
          tx.accountId !== accountFilter &&
          tx.toAccountId !== accountFilter
        ) {
          return false;
        }
        if (monthFilter !== 'all' && !tx.date.startsWith(monthFilter)) return false;
        if (q) {
          const noteMatch = tx.note.toLowerCase().includes(q);
          const catMatch = tx.category.toLowerCase().includes(q);
          const accMatch = (accountMap.get(tx.accountId) ?? '')
            .toLowerCase()
            .includes(q);
          if (!noteMatch && !catMatch && !accMatch) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return b.createdAt - a.createdAt;
      });
  }, [
    transactions,
    typeFilter,
    categoryFilter,
    accountFilter,
    monthFilter,
    searchQuery,
    accountMap,
  ]);

  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of filtered) {
      if (tx.type === 'income') income += tx.amount;
      if (tx.type === 'expense') expense += tx.amount;
    }
    return {income, expense, net: income - expense};
  }, [filtered]);

  const hasActiveFilters =
    searchQuery !== '' ||
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    accountFilter !== 'all' ||
    monthFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setAccountFilter('all');
    setMonthFilter('all');
  };

  const handleExportCSV = () => {
    const header = [
      'Tanggal',
      'Tipe',
      'Kategori',
      'Akun',
      'Akun Tujuan',
      'Nominal (IDR)',
      'Catatan',
    ];
    const rows = filtered.map((tx) => [
      tx.date,
      tx.type === 'income'
        ? 'Pemasukan'
        : tx.type === 'expense'
        ? 'Pengeluaran'
        : 'Transfer',
      tx.category,
      accountMap.get(tx.accountId) ?? tx.accountId,
      tx.toAccountId ? accountMap.get(tx.toAccountId) ?? tx.toAccountId : '',
      tx.amount,
      tx.note,
    ]);
    const csvContent =
      '\uFEFF' +
      [header, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n');
    const blob = new Blob([csvContent], {type: 'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const suffix = monthFilter === 'all' ? 'semua' : monthFilter;
    link.download = `arthaku-transaksi-${suffix}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Filtered Summary Strip */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-100 dark:divide-slate-800">
        <div className="px-5 py-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Total Pemasukan
          </p>
          <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400 mt-1">
            <MoneyText value={summary.income} privacyMode={privacyMode} />
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Total Pengeluaran
          </p>
          <p className="text-lg font-bold text-rose-700 dark:text-rose-400 mt-1">
            <MoneyText value={summary.expense} privacyMode={privacyMode} />
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Arus Kas Bersih
          </p>
          <p className="text-lg font-bold text-slate-900 dark:text-slate-50 mt-1">
            <MoneyText value={summary.net} privacyMode={privacyMode} signed />
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Jumlah Transaksi
          </p>
          <p className="text-lg font-bold text-slate-900 dark:text-slate-50 mt-1 tabular-nums">
            {filtered.length}
          </p>
        </div>
      </section>

      {/* Filter & Export Bar */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Type segmented tabs */}
          <div
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 overflow-x-auto max-w-full"
            role="group"
            aria-label="Filter tipe transaksi"
          >
            {(
              [
                {id: 'all', label: 'Semua'},
                {id: 'income', label: 'Pemasukan'},
                {id: 'expense', label: 'Pengeluaran'},
                {id: 'transfer', label: 'Transfer'},
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  typeFilter === tab.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportCSV}
              disabled={filtered.length === 0}
              className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={onAddTransaction}
              className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah</span>
            </button>
          </div>
        </div>

        {/* Search & Dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
          <div className="relative lg:col-span-5">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari catatan, kategori, atau akun..."
              aria-label="Cari transaksi"
              className="w-full h-9 pl-9 pr-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
          </div>

          <select
            aria-label="Filter kategori"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className={`${SELECT_CLASS} lg:col-span-2`}
          >
            <option value="all">Semua Kategori</option>
            {ALL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter akun"
            value={accountFilter}
            onChange={(e) => setAccountFilter(e.target.value)}
            className={`${SELECT_CLASS} lg:col-span-3`}
          >
            <option value="all">Semua Dompet / Akun</option>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter bulan"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className={`${SELECT_CLASS} lg:col-span-2`}
          >
            <option value="all">Semua Bulan</option>
            {availableMonths.map((mk) => (
              <option key={mk} value={mk}>
                {formatMonthID(mk, 'long')}
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilters && (
          <div className="flex items-center justify-between pt-1">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Menampilkan {filtered.length} dari {transactions.length} transaksi
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline"
            >
              <X className="w-3.5 h-3.5" />
              Reset filter
            </button>
          </div>
        )}
      </section>

      {/* Transactions Table / List */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Tidak ada transaksi yang cocok
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Ubah kata kunci atau filter di atas, atau catat transaksi baru.
            </p>
            <div className="mt-4 flex items-center justify-center gap-2">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  Reset Filter
                </button>
              )}
              <button
                type="button"
                onClick={onAddTransaction}
                className="px-3.5 py-2 text-xs font-medium rounded-lg bg-teal-700 hover:bg-teal-800 text-white transition-colors"
              >
                Tambah Transaksi
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-800/40">
                    <th className="py-3 pl-5 pr-3">Tanggal</th>
                    <th className="py-3 px-3">Catatan</th>
                    <th className="py-3 px-3">Kategori</th>
                    <th className="py-3 px-3">Dompet / Akun</th>
                    <th className="py-3 px-3 text-right">Nominal</th>
                    <th className="py-3 pl-3 pr-5 text-right w-24">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                  {filtered.map((tx) => {
                    const isIncome = tx.type === 'income';
                    const isTransfer = tx.type === 'transfer';
                    const srcName = accountMap.get(tx.accountId) ?? '-';
                    const dstName = tx.toAccountId
                      ? accountMap.get(tx.toAccountId)
                      : undefined;

                    return (
                      <tr
                        key={tx.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-3 pl-5 pr-3 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                          {formatDateID(tx.date)}
                        </td>
                        <td className="py-3 px-3 text-slate-900 dark:text-slate-100 font-medium max-w-[260px] truncate">
                          {tx.note}
                        </td>
                        <td className="py-3 px-3 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {isTransfer ? 'Transfer' : tx.category}
                        </td>
                        <td className="py-3 px-3 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {isTransfer && dstName
                            ? `${srcName} → ${dstName}`
                            : srcName}
                        </td>
                        <td
                          className={`py-3 px-3 text-right font-semibold whitespace-nowrap tabular-nums ${
                            isIncome
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : isTransfer
                              ? 'text-slate-600 dark:text-slate-300'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          <MoneyText
                            value={
                              isIncome
                                ? tx.amount
                                : isTransfer
                                ? tx.amount
                                : -tx.amount
                            }
                            privacyMode={privacyMode}
                            signed={!isTransfer}
                          />
                        </td>
                        <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-0.5">
                            <button
                              type="button"
                              onClick={() => onEditTransaction(tx)}
                              aria-label="Edit transaksi"
                              title="Edit"
                              className="p-1.5 rounded-md text-slate-500 hover:text-teal-700 hover:bg-teal-50 dark:text-slate-400 dark:hover:text-teal-400 dark:hover:bg-teal-950/50 transition-colors"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <ConfirmDeleteButton
                              onConfirm={() => onDeleteTransaction(tx.id)}
                              label="Hapus transaksi"
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked List */}
            <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800/80">
              {filtered.map((tx) => {
                const isIncome = tx.type === 'income';
                const isTransfer = tx.type === 'transfer';
                const srcName = accountMap.get(tx.accountId) ?? '-';
                const dstName = tx.toAccountId
                  ? accountMap.get(tx.toAccountId)
                  : undefined;

                return (
                  <div key={tx.id} className="px-4 py-3.5 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                          {tx.note}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                          {isTransfer ? 'Transfer' : tx.category} ·{' '}
                          {isTransfer && dstName
                            ? `${srcName} → ${dstName}`
                            : srcName}
                        </p>
                      </div>
                      <p
                        className={`text-sm font-semibold shrink-0 tabular-nums ${
                          isIncome
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : isTransfer
                            ? 'text-slate-600 dark:text-slate-300'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        <MoneyText
                          value={
                            isIncome
                              ? tx.amount
                              : isTransfer
                              ? tx.amount
                              : -tx.amount
                          }
                          privacyMode={privacyMode}
                          signed={!isTransfer}
                        />
                      </p>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                        {formatDateID(tx.date)}
                      </span>
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditTransaction(tx)}
                          aria-label="Edit transaksi"
                          className="p-1.5 rounded-md text-slate-500 hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-400"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <ConfirmDeleteButton
                          onConfirm={() => onDeleteTransaction(tx.id)}
                          label="Hapus transaksi"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
