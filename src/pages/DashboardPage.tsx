import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CreditCard,
  Landmark,
  Smartphone,
  Wallet,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {MoneyText} from '../components/ui/MoneyText';
import {
  Account,
  BudgetLimit,
  InvestmentAsset,
  PageId,
  Transaction,
} from '../types/finance';
import {
  AccountWithBalance,
  computeBudgetProgress,
  computeCashFlowSeries,
  computeExpenseByCategory,
  computeMonthComparison,
  computePortfolioSummary,
} from '../utils/calculations';
import {
  formatCompactIDR,
  formatDateShortID,
  formatIDR,
  formatMonthID,
  formatPercent,
  MASKED_IDR,
} from '../utils/format';

interface DashboardPageProps {
  accountsWithBalances: AccountWithBalance[];
  accounts: Account[];
  transactions: Transaction[];
  budgets: BudgetLimit[];
  investments: InvestmentAsset[];
  selectedMonth: string;
  netWorth: number;
  totalCash: number;
  totalDebt: number;
  privacyMode: boolean;
  theme: 'light' | 'dark';
  onNavigate: (page: PageId) => void;
  onEditTransaction: (tx: Transaction) => void;
  onAddTransaction: () => void;
}

function getAccountIcon(type: Account['type']) {
  switch (type) {
    case 'bank':
      return Landmark;
    case 'ewallet':
      return Smartphone;
    case 'cash':
      return Wallet;
    case 'debt':
      return CreditCard;
  }
}

export function DashboardPage({
  accountsWithBalances,
  accounts,
  transactions,
  budgets,
  investments,
  selectedMonth,
  netWorth,
  totalCash,
  totalDebt,
  privacyMode,
  theme,
  onNavigate,
  onEditTransaction,
  onAddTransaction,
}: DashboardPageProps) {
  const [chartType, setChartType] = useState<'bar' | 'area'>('bar');

  const isDark = theme === 'dark';
  const gridColor = isDark ? '#1E293B' : '#E2E8F0';
  const axisColor = isDark ? '#94A3B8' : '#64748B';
  const tooltipBg = isDark ? '#0F172A' : '#FFFFFF';
  const tooltipBorder = isDark ? '#334155' : '#E2E8F0';

  const accountMap = useMemo(
    () => new Map(accounts.map((a) => [a.id, a.name])),
    [accounts]
  );

  const monthComparison = useMemo(
    () => computeMonthComparison(transactions, selectedMonth),
    [transactions, selectedMonth]
  );

  const portfolio = useMemo(
    () => computePortfolioSummary(investments),
    [investments]
  );

  const cashFlowSeries = useMemo(
    () => computeCashFlowSeries(transactions, selectedMonth, 6),
    [transactions, selectedMonth]
  );

  const expenseByCategory = useMemo(
    () => computeExpenseByCategory(transactions, selectedMonth),
    [transactions, selectedMonth]
  );

  const totalMonthExpense = monthComparison.current.expense;

  const topBudgets = useMemo(
    () => computeBudgetProgress(budgets, transactions, selectedMonth).slice(0, 4),
    [budgets, transactions, selectedMonth]
  );

  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return b.createdAt - a.createdAt;
      })
      .slice(0, 5);
  }, [transactions]);

  const incomePct = monthComparison.incomeChangePct;
  const expensePct = monthComparison.expenseChangePct;
  const prevMonthShort = formatMonthID(monthComparison.prevMonthKey, 'short');

  return (
    <div className="space-y-6">
      {/* 4 KPI Summary Cards */}
      <section
        aria-label="Ringkasan metrik utama"
        className="grid grid-cols-2 xl:grid-cols-4 gap-px sm:gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-200 dark:bg-slate-800 overflow-hidden sm:rounded-none sm:border-0 sm:bg-transparent sm:dark:bg-transparent sm:overflow-visible"
      >
        {/* 1. Net Worth */}
        <div className="bg-[#ceffc6] dark:bg-slate-900 sm:border sm:border-slate-200 sm:dark:border-slate-800 sm:rounded-xl p-3 sm:p-5 flex flex-col justify-between min-w-0">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-medium text-slate-600 dark:text-slate-400 leading-tight truncate">
              Total Kekayaan
            </p>
            <p className="text-[14px] min-[400px]:text-[15px] sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-1 sm:mt-2 truncate">
              <MoneyText value={netWorth} privacyMode={privacyMode} />
            </p>
          </div>
          <p className="text-[10.5px] sm:text-xs text-slate-600 dark:text-slate-400 mt-2 sm:mt-3 pt-1.5 sm:pt-3 border-t border-slate-900/10 sm:border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-x-1 gap-y-0.5 tabular-nums leading-tight">
            <span>
              Kas{' '}
              <MoneyText value={totalCash} privacyMode={privacyMode} compact />
            </span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span>
              Hutang{' '}
              <MoneyText value={totalDebt} privacyMode={privacyMode} compact />
            </span>
          </p>
        </div>

        {/* 2. Income this month */}
        <div className="bg-[#8ec8ff] dark:bg-slate-900 sm:border sm:border-slate-200 sm:dark:border-slate-800 sm:rounded-xl p-3 sm:p-5 flex flex-col justify-between min-w-0">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-medium text-slate-600 dark:text-slate-400 leading-tight truncate">
              Pemasukan · {formatMonthID(selectedMonth, 'short')}
            </p>
            <p className="text-[14px] min-[400px]:text-[15px] sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-1 sm:mt-2 truncate">
              <MoneyText
                value={monthComparison.current.income}
                privacyMode={privacyMode}
              />
            </p>
          </div>
          <div className="mt-2 sm:mt-3 pt-1.5 sm:pt-3 border-t border-slate-900/10 sm:border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-x-1 gap-y-0.5 text-[10.5px] sm:text-xs leading-tight">
            {incomePct !== null ? (
              <>
                <span
                  className={`inline-flex items-center gap-0.5 font-medium tabular-nums ${
                    incomePct >= 0
                      ? 'text-emerald-800 dark:text-emerald-400'
                      : 'text-rose-800 dark:text-rose-400'
                  }`}
                >
                  {incomePct >= 0 ? (
                    <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  ) : (
                    <ArrowDownRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  )}
                  {formatPercent(incomePct, {signed: true})}
                </span>
                <span className="text-slate-600 dark:text-slate-400">
                  vs {prevMonthShort}
                </span>
              </>
            ) : (
              <span className="text-slate-600 dark:text-slate-400">
                Belum ada data lalu
              </span>
            )}
          </div>
        </div>

        {/* 3. Expense this month */}
        <div className="bg-[#ff9999] dark:bg-slate-900 sm:border sm:border-slate-200 sm:dark:border-slate-800 sm:rounded-xl p-3 sm:p-5 flex flex-col justify-between min-w-0">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-medium text-slate-700 dark:text-slate-400 leading-tight truncate">
              Pengeluaran · {formatMonthID(selectedMonth, 'short')}
            </p>
            <p className="text-[14px] min-[400px]:text-[15px] sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-1 sm:mt-2 truncate">
              <MoneyText
                value={monthComparison.current.expense}
                privacyMode={privacyMode}
              />
            </p>
          </div>
          <div className="mt-2 sm:mt-3 pt-1.5 sm:pt-3 border-t border-slate-900/10 sm:border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-x-1 gap-y-0.5 text-[10.5px] sm:text-xs leading-tight">
            {expensePct !== null ? (
              <>
                <span
                  className={`inline-flex items-center gap-0.5 font-medium tabular-nums ${
                    expensePct <= 0
                      ? 'text-emerald-800 dark:text-emerald-400'
                      : 'text-rose-900 dark:text-rose-400'
                  }`}
                >
                  {expensePct >= 0 ? (
                    <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  ) : (
                    <ArrowDownRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  )}
                  {formatPercent(expensePct, {signed: true})}
                </span>
                <span className="text-slate-700 dark:text-slate-400">
                  vs {prevMonthShort}
                </span>
              </>
            ) : (
              <span className="text-slate-700 dark:text-slate-400">
                Belum ada data lalu
              </span>
            )}
          </div>
        </div>

        {/* 4. Portfolio Value */}
        <div className="bg-[#e7ffa5] dark:bg-slate-900 sm:border sm:border-slate-200 sm:dark:border-slate-800 sm:rounded-xl p-3 sm:p-5 flex flex-col justify-between min-w-0">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-medium text-slate-600 dark:text-slate-400 leading-tight truncate">
              Nilai Portofolio
            </p>
            <p className="text-[14px] min-[400px]:text-[15px] sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-1 sm:mt-2 truncate">
              <MoneyText value={portfolio.totalValue} privacyMode={privacyMode} />
            </p>
          </div>
          <div className="mt-2 sm:mt-3 pt-1.5 sm:pt-3 border-t border-slate-900/10 sm:border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-x-1 gap-y-0.5 text-[10.5px] sm:text-xs leading-tight">
            <span
              className={`inline-flex flex-wrap items-center gap-x-1 font-medium tabular-nums ${
                portfolio.totalPnl >= 0
                  ? 'text-emerald-800 dark:text-emerald-400'
                  : 'text-rose-800 dark:text-rose-400'
              }`}
            >
              <span className="inline-flex items-center gap-0.5">
                {portfolio.totalPnl >= 0 ? (
                  <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                ) : (
                  <ArrowDownRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                )}
                <MoneyText
                  value={portfolio.totalPnl}
                  privacyMode={privacyMode}
                  signed
                  compact
                />
              </span>
              <span>
                ({formatPercent(portfolio.totalPnlPercent, {signed: true})})
              </span>
            </span>
          </div>
        </div>
      </section>

      {/* Saldo Dompet / Akun strip (clean hairline dividers, no card clutter) */}
      <section
        aria-label="Saldo dompet dan akun"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl"
      >
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
            Saldo Dompet & Akun
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {accountsWithBalances.length} akun aktif
          </span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 divide-y md:divide-y-0 md:divide-x divide-slate-100 dark:divide-slate-800/80">
          {accountsWithBalances.map((acc) => {
            const Icon = getAccountIcon(acc.type);
            const isDebt = acc.type === 'debt';
            return (
              <div key={acc.id} className="px-5 py-3.5 min-w-0">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{acc.name}</span>
                </div>
                <p
                  className={`text-sm font-semibold mt-1 truncate ${
                    isDebt && acc.balance > 0
                      ? 'text-rose-700 dark:text-rose-400'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  <MoneyText
                    value={isDebt && acc.balance > 0 ? -acc.balance : acc.balance}
                    privacyMode={privacyMode}
                  />
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main Charts Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Cash Flow 6 Months */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                Arus Kas 6 Bulan Terakhir
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Perbandingan pemasukan dan pengeluaran bulanan
              </p>
            </div>
            <div
              className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800"
              role="group"
              aria-label="Jenis grafik arus kas"
            >
              <button
                type="button"
                onClick={() => setChartType('bar')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  chartType === 'bar'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Batang
              </button>
              <button
                type="button"
                onClick={() => setChartType('area')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  chartType === 'area'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Area
              </button>
            </div>
          </div>

          <div className="h-[270px] w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'bar' ? (
                <BarChart
                  data={cashFlowSeries}
                  margin={{top: 8, right: 8, left: -8, bottom: 0}}
                  barGap={4}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={gridColor}
                  />
                  <XAxis
                    dataKey="label"
                    tick={{fill: axisColor, fontSize: 12}}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(v) =>
                      privacyMode ? '•••' : formatCompactIDR(v).replace('Rp ', '')
                    }
                    tick={{fill: axisColor, fontSize: 11}}
                    axisLine={false}
                    tickLine={false}
                    width={56}
                  />
                  <Tooltip
                    cursor={{fill: isDark ? 'rgba(51,65,85,0.28)' : 'rgba(226,232,240,0.45)'}}
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: 10,
                      fontSize: 12,
                      color: isDark ? '#F8FAFC' : '#0F172A',
                    }}
                    formatter={(value: unknown, name: unknown) => [
                      privacyMode ? MASKED_IDR : formatIDR(Number(value ?? 0)),
                      name === 'pemasukan' ? 'Pemasukan' : 'Pengeluaran',
                    ]}
                  />
                  <Bar
                    dataKey="pemasukan"
                    name="pemasukan"
                    fill="#0D9488"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                  />
                  <Bar
                    dataKey="pengeluaran"
                    name="pengeluaran"
                    fill={isDark ? '#F43F5E' : '#E11D48'}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                  />
                </BarChart>
              ) : (
                <AreaChart
                  data={cashFlowSeries}
                  margin={{top: 8, right: 8, left: -8, bottom: 0}}
                >
                  <defs>
                    <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0D9488" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#0D9488" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E11D48" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#E11D48" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={gridColor}
                  />
                  <XAxis
                    dataKey="label"
                    tick={{fill: axisColor, fontSize: 12}}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(v) =>
                      privacyMode ? '•••' : formatCompactIDR(v).replace('Rp ', '')
                    }
                    tick={{fill: axisColor, fontSize: 11}}
                    axisLine={false}
                    tickLine={false}
                    width={56}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: 10,
                      fontSize: 12,
                      color: isDark ? '#F8FAFC' : '#0F172A',
                    }}
                    formatter={(value: unknown, name: unknown) => [
                      privacyMode ? MASKED_IDR : formatIDR(Number(value ?? 0)),
                      name === 'pemasukan' ? 'Pemasukan' : 'Pengeluaran',
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="pemasukan"
                    name="pemasukan"
                    stroke="#0D9488"
                    strokeWidth={2}
                    fill="url(#incomeGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="pengeluaran"
                    name="pengeluaran"
                    stroke="#E11D48"
                    strokeWidth={2}
                    fill="url(#expenseGrad)"
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>

          <div className="flex items-center gap-5 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-xs bg-teal-600 shrink-0" />
              Pemasukan
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-xs bg-rose-600 shrink-0" />
              Pengeluaran
            </span>
          </div>
        </div>

        {/* Expense Allocation Donut */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Alokasi Pengeluaran
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Persentase per kategori · {formatMonthID(selectedMonth, 'long')}
            </p>
          </div>

          {expenseByCategory.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Belum ada pengeluaran bulan ini
              </p>
              <button
                type="button"
                onClick={onAddTransaction}
                className="mt-3 px-3.5 py-2 text-xs font-medium rounded-lg bg-teal-700 hover:bg-teal-800 text-white transition-colors"
              >
                Catat Pengeluaran
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-between gap-4">
              <div className="relative h-[190px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseByCategory}
                      dataKey="amount"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      innerRadius={58}
                      outerRadius={84}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {expenseByCategory.map((entry) => (
                        <Cell key={entry.category} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: tooltipBg,
                        borderColor: tooltipBorder,
                        borderRadius: 10,
                        fontSize: 12,
                        color: isDark ? '#F8FAFC' : '#0F172A',
                      }}
                      formatter={(value: unknown, name: unknown) => [
                        privacyMode ? MASKED_IDR : formatIDR(Number(value ?? 0)),
                        String(name ?? ''),
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Total
                  </span>
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-50 mt-0.5">
                    <MoneyText
                      value={totalMonthExpense}
                      privacyMode={privacyMode}
                      compact
                    />
                  </span>
                </div>
              </div>

              <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                {expenseByCategory.map((item) => (
                  <div
                    key={item.category}
                    className="flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{backgroundColor: item.color}}
                      />
                      <span className="text-slate-700 dark:text-slate-300 truncate">
                        {item.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 tabular-nums">
                      <MoneyText
                        value={item.amount}
                        privacyMode={privacyMode}
                        compact
                        className="text-slate-500 dark:text-slate-400"
                      />
                      <span className="w-11 text-right font-medium text-slate-900 dark:text-slate-100">
                        {formatPercent(item.percent)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Bottom Row: Budget Progress & Recent Transactions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Budget Progress */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                Ringkasan Anggaran
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                4 kategori pemakaian tertinggi
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('budget')}
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap shrink-0"
            >
              Kelola
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {topBudgets.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
              Belum ada anggaran bulanan yang ditetapkan.
            </p>
          ) : (
            <div className="space-y-4 flex-1">
              {topBudgets.map((b) => {
                const barColor =
                  b.status === 'danger'
                    ? 'bg-rose-600 dark:bg-rose-500'
                    : b.status === 'warning'
                    ? 'bg-amber-500 dark:bg-amber-400'
                    : 'bg-teal-600 dark:bg-teal-500';
                const statusColor =
                  b.status === 'danger'
                    ? 'text-rose-700 dark:text-rose-400'
                    : b.status === 'warning'
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-emerald-700 dark:text-emerald-400';

                return (
                  <div key={b.category} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {b.category}
                      </span>
                      <span
                        className={`text-xs font-medium whitespace-nowrap tabular-nums ${statusColor}`}
                      >
                        {b.statusLabel} · {Math.round(b.percent)}%
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                        style={{width: `${Math.min(100, b.percent)}%`}}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>
                        Terpakai{' '}
                        <MoneyText value={b.spent} privacyMode={privacyMode} />
                      </span>
                      <span>
                        dari{' '}
                        <MoneyText value={b.limit} privacyMode={privacyMode} />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent 5 Transactions */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col">
          <div className="px-5 pt-5 pb-3 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                Transaksi Terbaru
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                5 aktivitas keuangan terakhir
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap shrink-0"
            >
              Lihat Semua
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 px-5 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Belum ada transaksi tercatat.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80 flex-1">
              {recentTransactions.map((tx) => {
                const isIncome = tx.type === 'income';
                const isTransfer = tx.type === 'transfer';
                const accName = accountMap.get(tx.accountId) ?? '-';
                const toAccName = tx.toAccountId
                  ? accountMap.get(tx.toAccountId)
                  : undefined;

                return (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => onEditTransaction(tx)}
                    className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {tx.note}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        <span>{isTransfer ? 'Transfer' : tx.category}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>
                          {isTransfer && toAccName
                            ? `${accName} → ${toAccName}`
                            : accName}
                        </span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {formatDateShortID(tx.date)}
                        </span>
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p
                        className={`text-sm font-semibold tabular-nums ${
                          isIncome
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : isTransfer
                            ? 'text-slate-700 dark:text-slate-300'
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
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
