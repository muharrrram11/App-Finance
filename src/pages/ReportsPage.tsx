import {useMemo} from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {MoneyText} from '../components/ui/MoneyText';
import {Transaction} from '../types/finance';
import {
  computeCashFlowSeries,
  computeReportStats,
} from '../utils/calculations';
import {
  formatCompactIDR,
  formatIDR,
  formatMonthID,
  formatPercent,
  MASKED_IDR,
} from '../utils/format';

interface ReportsPageProps {
  transactions: Transaction[];
  selectedMonth: string;
  privacyMode: boolean;
  theme: 'light' | 'dark';
}

export function ReportsPage({
  transactions,
  selectedMonth,
  privacyMode,
  theme,
}: ReportsPageProps) {
  const isDark = theme === 'dark';
  const gridColor = isDark ? '#1E293B' : '#E2E8F0';
  const axisColor = isDark ? '#94A3B8' : '#64748B';
  const tooltipBg = isDark ? '#0F172A' : '#FFFFFF';
  const tooltipBorder = isDark ? '#334155' : '#E2E8F0';

  const stats = useMemo(
    () => computeReportStats(transactions, selectedMonth),
    [transactions, selectedMonth]
  );

  const trendSeries = useMemo(
    () => computeCashFlowSeries(transactions, selectedMonth, 6),
    [transactions, selectedMonth]
  );

  const savingsHealth =
    stats.savingsRate >= 20
      ? {label: 'Sangat Sehat', color: 'text-emerald-700 dark:text-emerald-400'}
      : stats.savingsRate >= 10
      ? {label: 'Cukup Baik', color: 'text-amber-700 dark:text-amber-400'}
      : stats.savingsRate >= 0
      ? {label: 'Perlu Ditingkatkan', color: 'text-amber-700 dark:text-amber-400'}
      : {label: 'Defisit', color: 'text-rose-700 dark:text-rose-400'};

  return (
    <div className="space-y-6">
      {/* Header Context */}
      <div>
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
          Analisis Keuangan · {formatMonthID(selectedMonth, 'long')}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Ringkasan rasio tabungan, laju pengeluaran, dan kategori terbesar bulan ini
        </p>
      </div>

      {/* 4 Key Report Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Rasio Tabungan (Savings Rate)
          </p>
          <p
            className={`text-2xl font-bold tracking-tight mt-2 tabular-nums ${savingsHealth.color}`}
          >
            {stats.income > 0 ? formatPercent(stats.savingsRate) : '0,0%'}
          </p>
          <p className={`text-xs font-medium mt-2 ${savingsHealth.color}`}>
            {stats.income > 0 ? savingsHealth.label : 'Belum ada pemasukan'}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Rata-rata Pengeluaran Harian
          </p>
          <p className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-2">
            <MoneyText
              value={stats.avgDailyExpense}
              privacyMode={privacyMode}
            />
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 tabular-nums">
            Dihitung dari {stats.elapsedDays} hari berjalan
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Rata-rata Pengeluaran Mingguan
          </p>
          <p className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-2">
            <MoneyText
              value={stats.avgWeeklyExpense}
              privacyMode={privacyMode}
            />
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            Proyeksi 7 hari berdasarkan pola harian
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Surplus / Defisit Bersih
          </p>
          <p
            className={`text-2xl font-bold tracking-tight mt-2 ${
              stats.net >= 0
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-rose-700 dark:text-rose-400'
            }`}
          >
            <MoneyText value={stats.net} privacyMode={privacyMode} signed />
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            Pemasukan dikurangi pengeluaran
          </p>
        </div>
      </section>

      {/* Formula Callout (Quiet surface contrast, no border-l-4) */}
      <div className="bg-slate-100/70 dark:bg-slate-800/40 rounded-xl px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center justify-between gap-2">
        <span>
          Rumus Rasio Tabungan:{' '}
          <span className="font-mono text-slate-800 dark:text-slate-100">
            (Pemasukan − Pengeluaran) ÷ Pemasukan × 100%
          </span>
        </span>
        <span className="tabular-nums text-slate-500 dark:text-slate-400">
          (<MoneyText value={stats.income} privacyMode={privacyMode} compact /> −{' '}
          <MoneyText value={stats.expense} privacyMode={privacyMode} compact />)
          {stats.income > 0 && (
            <>
              {' '}={' '}
              <span className="font-semibold text-slate-800 dark:text-slate-100">
                {formatPercent(stats.savingsRate)}
              </span>
            </>
          )}
        </span>
      </div>

      {/* Top 5 Categories & Savings Rate Trend */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Top 5 Categories */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Top 5 Kategori Pengeluaran Terbesar
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Porsi terbesar pengeluaran pada {formatMonthID(selectedMonth, 'long')}
            </p>
          </div>

          {stats.top5.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-12 text-center flex-1">
              Belum ada data pengeluaran pada bulan ini.
            </p>
          ) : (
            <div className="space-y-4 flex-1">
              <div className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stats.top5}
                    layout="vertical"
                    margin={{top: 4, right: 16, left: 8, bottom: 4}}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      horizontal={false}
                      stroke={gridColor}
                    />
                    <XAxis
                      type="number"
                      tickFormatter={(v) =>
                        privacyMode ? '•••' : formatCompactIDR(v).replace('Rp ', '')
                      }
                      tick={{fill: axisColor, fontSize: 11}}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="category"
                      width={110}
                      tick={{fill: isDark ? '#CBD5E1' : '#334155', fontSize: 12}}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{
                        fill: isDark
                          ? 'rgba(51,65,85,0.28)'
                          : 'rgba(226,232,240,0.45)',
                      }}
                      contentStyle={{
                        backgroundColor: tooltipBg,
                        borderColor: tooltipBorder,
                        borderRadius: 10,
                        fontSize: 12,
                        color: isDark ? '#F8FAFC' : '#0F172A',
                      }}
                      formatter={(value: unknown) => [
                        privacyMode ? MASKED_IDR : formatIDR(Number(value ?? 0)),
                        'Pengeluaran',
                      ]}
                    />
                    <Bar dataKey="amount" radius={[0, 4, 4, 0]} maxBarSize={26}>
                      {stats.top5.map((entry) => (
                        <Cell key={entry.category} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800/80 pt-2">
                {stats.top5.map((item, idx) => (
                  <div
                    key={item.category}
                    className="py-2.5 flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xs font-mono text-slate-400 w-5 shrink-0 tabular-nums">
                        {idx + 1}.
                      </span>
                      <span className="text-slate-900 dark:text-slate-100 font-medium truncate">
                        {item.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 shrink-0 tabular-nums">
                      <MoneyText
                        value={item.amount}
                        privacyMode={privacyMode}
                        className="font-semibold text-slate-900 dark:text-slate-100"
                      />
                      <span className="w-12 text-right text-xs text-slate-500 dark:text-slate-400">
                        {formatPercent(item.percent)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 6-Month Surplus & Savings Rate Trend */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Tren Surplus & Rasio Tabungan (6 Bulan)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Konsistensi sisa arus kas dan persentase tabungan bulanan
            </p>
          </div>

          <div className="h-[260px] w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={trendSeries}
                margin={{top: 8, right: 8, left: -8, bottom: 0}}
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
                  yAxisId="left"
                  tickFormatter={(v) =>
                    privacyMode ? '•••' : formatCompactIDR(v).replace('Rp ', '')
                  }
                  tick={{fill: axisColor, fontSize: 11}}
                  axisLine={false}
                  tickLine={false}
                  width={56}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tickFormatter={(v) => `${v}%`}
                  tick={{fill: axisColor, fontSize: 11}}
                  axisLine={false}
                  tickLine={false}
                  width={42}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: 10,
                    fontSize: 12,
                    color: isDark ? '#F8FAFC' : '#0F172A',
                  }}
                  formatter={(value: unknown, name: unknown) => {
                    if (name === 'savingsRate') {
                      return [formatPercent(Number(value ?? 0)), 'Rasio Tabungan'];
                    }
                    return [
                      privacyMode ? MASKED_IDR : formatIDR(Number(value ?? 0)),
                      'Surplus Bersih',
                    ];
                  }}
                />
                <Bar
                  yAxisId="left"
                  dataKey="surplus"
                  name="surplus"
                  fill="#0D9488"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="savingsRate"
                  name="savingsRate"
                  stroke="#3B82F6"
                  strokeWidth={2.5}
                  dot={{r: 4, fill: '#3B82F6', strokeWidth: 0}}
                  activeDot={{r: 6}}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center gap-5 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-xs bg-teal-600 shrink-0" />
              Surplus Bersih (Rp)
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-2.5 h-0.5 bg-blue-500 shrink-0" />
              Rasio Tabungan (%)
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
