import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Pencil,
  Plus,
  X,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import {ConfirmDeleteButton} from '../components/ui/ConfirmDeleteButton';
import {MoneyText} from '../components/ui/MoneyText';
import {
  ASSET_CATEGORIES,
  AssetCategory,
  InvestmentAsset,
} from '../types/finance';
import {
  computeAssetAllocation,
  computeAssetTotals,
  computePortfolioSummary,
} from '../utils/calculations';
import {
  formatIDR,
  formatPercent,
  formatThousandInput,
  formatUnits,
  MASKED_IDR,
  parseThousandInput,
} from '../utils/format';

interface InvestmentsPageProps {
  investments: InvestmentAsset[];
  privacyMode: boolean;
  theme: 'light' | 'dark';
  onAddInvestment: () => void;
  onEditInvestment: (asset: InvestmentAsset) => void;
  onUpdatePrice: (id: string, newPrice: number) => void;
  onDeleteInvestment: (id: string) => void;
}

export function InvestmentsPage({
  investments,
  privacyMode,
  theme,
  onAddInvestment,
  onEditInvestment,
  onUpdatePrice,
  onDeleteInvestment,
}: InvestmentsPageProps) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | AssetCategory>(
    'all'
  );
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceInput, setPriceInput] = useState('');

  const isDark = theme === 'dark';
  const tooltipBg = isDark ? '#0F172A' : '#FFFFFF';
  const tooltipBorder = isDark ? '#334155' : '#E2E8F0';

  const summary = useMemo(
    () => computePortfolioSummary(investments),
    [investments]
  );

  const allocation = useMemo(
    () => computeAssetAllocation(investments),
    [investments]
  );

  const filteredHoldings = useMemo(() => {
    const list =
      categoryFilter === 'all'
        ? investments
        : investments.filter((inv) => inv.category === categoryFilter);
    return [...list].sort(
      (a, b) => computeAssetTotals(b).value - computeAssetTotals(a).value
    );
  }, [investments, categoryFilter]);

  const startPriceEdit = (asset: InvestmentAsset) => {
    setEditingPriceId(asset.id);
    setPriceInput(formatThousandInput(String(Math.round(asset.currentPrice))));
  };

  const commitPriceEdit = (id: string) => {
    const val = parseThousandInput(priceInput);
    if (val > 0) {
      onUpdatePrice(id, val);
    }
    setEditingPriceId(null);
  };

  const isProfit = summary.totalPnl >= 0;

  return (
    <div className="space-y-6">
      {/* Portfolio Summary Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Modal Investasi
          </p>
          <p className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-2">
            <MoneyText value={summary.totalCost} privacyMode={privacyMode} />
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 tabular-nums">
            {investments.length} instrumen aktif
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Nilai Pasar Saat Ini
          </p>
          <p className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-2">
            <MoneyText value={summary.totalValue} privacyMode={privacyMode} />
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            Klik harga pasar di tabel untuk simulasi
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Keuntungan / Kerugian
          </p>
          <p
            className={`text-2xl font-bold tracking-tight mt-2 ${
              isProfit
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-rose-700 dark:text-rose-400'
            }`}
          >
            <MoneyText
              value={summary.totalPnl}
              privacyMode={privacyMode}
              signed
            />
          </p>
          <p
            className={`inline-flex items-center gap-0.5 text-xs font-medium mt-2 tabular-nums ${
              isProfit
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-rose-700 dark:text-rose-400'
            }`}
          >
            {isProfit ? (
              <ArrowUpRight className="w-3.5 h-3.5" />
            ) : (
              <ArrowDownRight className="w-3.5 h-3.5" />
            )}
            <span>
              {formatPercent(summary.totalPnlPercent, {signed: true})} belum direalisasi
            </span>
          </p>
        </div>
      </section>

      {/* Asset Allocation Pie Chart & Breakdown */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Alokasi Aset Investasi
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Diversifikasi lintas Saham, Reksa Dana, Kripto, Emas, dan Deposito/SBN
            </p>
          </div>
          <button
            type="button"
            onClick={onAddInvestment}
            className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Aset</span>
          </button>
        </div>

        {allocation.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 py-10 text-center">
            Belum ada aset di portofolio Anda.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-5 h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={allocation}
                    dataKey="value"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={88}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {allocation.map((entry) => (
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
            </div>

            <div className="md:col-span-7 divide-y divide-slate-100 dark:divide-slate-800/80">
              {allocation.map((item) => (
                <div
                  key={item.category}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span
                      className="w-3 h-3 rounded-xs shrink-0"
                      style={{backgroundColor: item.color}}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          {item.category}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {formatPercent(item.percent)}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mt-1.5">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(100, item.percent)}%`,
                            backgroundColor: item.color,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0 w-32 sm:w-36">
                    <MoneyText
                      value={item.value}
                      privacyMode={privacyMode}
                      className="text-sm font-semibold text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Holdings Table */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Daftar Aset (Holdings)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Harga saat ini dapat diedit langsung untuk simulasi nilai portofolio
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === 'all'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Semua
            </button>
            {ASSET_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  categoryFilter === cat
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filteredHoldings.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Belum ada aset pada kategori ini
            </p>
            <button
              type="button"
              onClick={onAddInvestment}
              className="mt-3 px-3.5 py-2 text-xs font-medium rounded-lg bg-teal-700 hover:bg-teal-800 text-white transition-colors"
            >
              Tambah Aset Investasi
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-800/40">
                  <th className="py-3 pl-5 pr-3">Nama Aset / Ticker</th>
                  <th className="py-3 px-3">Kategori</th>
                  <th className="py-3 px-3 text-right">Jumlah</th>
                  <th className="py-3 px-3 text-right">Avg Buy</th>
                  <th className="py-3 px-3 text-right">Harga Saat Ini</th>
                  <th className="py-3 px-3 text-right">Total Nilai</th>
                  <th className="py-3 px-3 text-right">Profit / Loss</th>
                  <th className="py-3 pl-3 pr-5 text-right w-24">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                {filteredHoldings.map((asset) => {
                  const totals = computeAssetTotals(asset);
                  const gain = totals.pnl >= 0;
                  const isEditingPrice = editingPriceId === asset.id;

                  return (
                    <tr
                      key={asset.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3.5 pl-5 pr-3 min-w-[200px]">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          <span className="font-mono">{asset.ticker}</span>
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[230px]">
                          {asset.name}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {asset.category}
                      </td>
                      <td className="py-3.5 px-3 text-right text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap tabular-nums">
                        {formatUnits(asset.units)} {asset.unitLabel}
                      </td>
                      <td className="py-3.5 px-3 text-right text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        <MoneyText
                          value={asset.avgBuyPrice}
                          privacyMode={privacyMode}
                        />
                      </td>
                      <td className="py-3.5 px-3 text-right whitespace-nowrap">
                        {isEditingPrice ? (
                          <div className="inline-flex items-center justify-end gap-1">
                            <input
                              type="text"
                              inputMode="numeric"
                              value={priceInput}
                              onChange={(e) =>
                                setPriceInput(formatThousandInput(e.target.value))
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') commitPriceEdit(asset.id);
                                if (e.key === 'Escape') setEditingPriceId(null);
                              }}
                              aria-label={`Harga saat ini ${asset.ticker}`}
                              className="w-28 h-8 px-2 text-right text-xs font-mono tabular-nums rounded-md border border-teal-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                              autoFocus
                            />
                            <button
                              type="button"
                              onClick={() => commitPriceEdit(asset.id)}
                              aria-label="Simpan harga"
                              className="p-1 rounded bg-teal-700 text-white hover:bg-teal-800"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingPriceId(null)}
                              aria-label="Batal edit harga"
                              className="p-1 rounded text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startPriceEdit(asset)}
                            title="Klik untuk edit harga pasar (simulasi)"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-900 dark:text-slate-100 border-b border-dashed border-slate-300 dark:border-slate-600 hover:border-teal-600 dark:hover:border-teal-400 transition-colors pb-0.5"
                          >
                            <MoneyText
                              value={asset.currentPrice}
                              privacyMode={privacyMode}
                            />
                          </button>
                        )}
                      </td>
                      <td className="py-3.5 px-3 text-right font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        <MoneyText
                          value={totals.value}
                          privacyMode={privacyMode}
                        />
                      </td>
                      <td className="py-3.5 px-3 text-right whitespace-nowrap">
                        <p
                          className={`text-xs font-semibold tabular-nums ${
                            gain
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-rose-700 dark:text-rose-400'
                          }`}
                        >
                          <MoneyText
                            value={totals.pnl}
                            privacyMode={privacyMode}
                            signed
                          />
                        </p>
                        <p
                          className={`text-[11px] tabular-nums ${
                            gain
                              ? 'text-emerald-700/80 dark:text-emerald-400/80'
                              : 'text-rose-700/80 dark:text-rose-400/80'
                          }`}
                        >
                          {formatPercent(totals.pnlPercent, {signed: true})}
                        </p>
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-0.5">
                          <button
                            type="button"
                            onClick={() => onEditInvestment(asset)}
                            aria-label={`Edit aset ${asset.ticker}`}
                            title="Edit aset"
                            className="p-1.5 rounded-md text-slate-500 hover:text-teal-700 hover:bg-teal-50 dark:text-slate-400 dark:hover:text-teal-400 dark:hover:bg-teal-950/50 transition-colors"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <ConfirmDeleteButton
                            onConfirm={() => onDeleteInvestment(asset.id)}
                            label={`Hapus aset ${asset.ticker}`}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
