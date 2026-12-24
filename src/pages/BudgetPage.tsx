import {Check, Pencil, Plus, Target, X} from 'lucide-react';
import {useMemo, useState} from 'react';
import {ConfirmDeleteButton} from '../components/ui/ConfirmDeleteButton';
import {MoneyText} from '../components/ui/MoneyText';
import {
  BudgetLimit,
  EXPENSE_CATEGORIES,
  SavingsGoal,
  Transaction,
} from '../types/finance';
import {computeBudgetProgress} from '../utils/calculations';
import {
  formatDateID,
  formatMonthID,
  formatPercent,
  formatThousandInput,
  parseThousandInput,
} from '../utils/format';

interface BudgetPageProps {
  budgets: BudgetLimit[];
  transactions: Transaction[];
  savingsGoals: SavingsGoal[];
  selectedMonth: string;
  privacyMode: boolean;
  onSetBudgetLimit: (category: string, limit: number) => void;
  onDeleteBudget: (category: string) => void;
  onAddGoal: () => void;
  onEditGoal: (goal: SavingsGoal) => void;
  onDeleteGoal: (id: string) => void;
  onContributeGoal: (goal: SavingsGoal) => void;
}

export function BudgetPage({
  budgets,
  transactions,
  savingsGoals,
  selectedMonth,
  privacyMode,
  onSetBudgetLimit,
  onDeleteBudget,
  onAddGoal,
  onEditGoal,
  onDeleteGoal,
  onContributeGoal,
}: BudgetPageProps) {
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [limitInput, setLimitInput] = useState('');
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [newLimitInput, setNewLimitInput] = useState('');

  const budgetItems = useMemo(
    () => computeBudgetProgress(budgets, transactions, selectedMonth),
    [budgets, transactions, selectedMonth]
  );

  const totalBudget = useMemo(
    () => budgetItems.reduce((acc, b) => acc + b.limit, 0),
    [budgetItems]
  );
  const totalSpent = useMemo(
    () => budgetItems.reduce((acc, b) => acc + b.spent, 0),
    [budgetItems]
  );
  const totalRemaining = totalBudget - totalSpent;
  const totalPercent = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  const unbudgetedCategories = useMemo(
    () =>
      EXPENSE_CATEGORIES.filter(
        (cat) => !budgets.some((b) => b.category === cat)
      ),
    [budgets]
  );

  const totalGoalTarget = useMemo(
    () => savingsGoals.reduce((acc, g) => acc + g.targetAmount, 0),
    [savingsGoals]
  );
  const totalGoalSaved = useMemo(
    () => savingsGoals.reduce((acc, g) => acc + g.currentAmount, 0),
    [savingsGoals]
  );

  const startEdit = (category: string, currentLimit: number) => {
    setEditingCategory(category);
    setLimitInput(formatThousandInput(String(Math.round(currentLimit))));
  };

  const commitEdit = (category: string) => {
    const val = parseThousandInput(limitInput);
    if (val > 0) {
      onSetBudgetLimit(category, val);
    }
    setEditingCategory(null);
  };

  const handleAddBudgetCategory = () => {
    const chosen = newCategory || unbudgetedCategories[0];
    const val = parseThousandInput(newLimitInput);
    if (!chosen || val <= 0) return;
    onSetBudgetLimit(chosen, val);
    setAddingCategory(false);
    setNewCategory('');
    setNewLimitInput('');
  };

  return (
    <div className="space-y-8">
      {/* SECTION 1: Monthly Budgeting */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              Anggaran Bulanan · {formatMonthID(selectedMonth, 'long')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Tetapkan batas pengeluaran maksimal tiap kategori. Warna berubah kuning saat ≥80% dan merah saat &gt;100%.
            </p>
          </div>

          {unbudgetedCategories.length > 0 && !addingCategory && (
            <button
              type="button"
              onClick={() => {
                setNewCategory(unbudgetedCategories[0]);
                setNewLimitInput('');
                setAddingCategory(true);
              }}
              className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Kategori</span>
            </button>
          )}
        </div>

        {/* Overall Budget Summary Strip */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Total Batas Anggaran
              </p>
              <p className="text-xl font-bold text-slate-900 dark:text-slate-50 mt-1">
                <MoneyText value={totalBudget} privacyMode={privacyMode} />
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Terpakai Bulan Ini
              </p>
              <p className="text-xl font-bold text-slate-900 dark:text-slate-50 mt-1">
                <MoneyText value={totalSpent} privacyMode={privacyMode} />
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sisa Anggaran
              </p>
              <p
                className={`text-xl font-bold mt-1 ${
                  totalRemaining < 0
                    ? 'text-rose-700 dark:text-rose-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                <MoneyText value={totalRemaining} privacyMode={privacyMode} />
              </p>
            </div>
          </div>

          <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                totalPercent > 100
                  ? 'bg-rose-600 dark:bg-rose-500'
                  : totalPercent >= 80
                  ? 'bg-amber-500 dark:bg-amber-400'
                  : 'bg-teal-600 dark:bg-teal-500'
              }`}
              style={{width: `${Math.min(100, totalPercent)}%`}}
            />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 tabular-nums">
            {formatPercent(totalPercent)} dari total anggaran bulanan terpakai
          </p>
        </div>

        {/* Inline Add New Budget Category */}
        {addingCategory && (
          <div className="bg-white dark:bg-slate-900 border border-teal-200 dark:border-teal-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-end gap-3">
            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Kategori
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                {unbudgetedCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Batas Bulanan (Rp)
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={newLimitInput}
                onChange={(e) =>
                  setNewLimitInput(formatThousandInput(e.target.value))
                }
                placeholder="1.000.000"
                className="w-full h-9 px-3 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleAddBudgetCategory}
                className="h-9 px-4 text-xs font-medium rounded-lg bg-teal-700 hover:bg-teal-800 text-white transition-colors"
              >
                Simpan
              </button>
              <button
                type="button"
                onClick={() => setAddingCategory(false)}
                className="h-9 px-3 text-xs font-medium rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Batal
              </button>
            </div>
          </div>
        )}

        {/* Budget Category List */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800/80">
          {budgetItems.map((item) => {
            const isEditing = editingCategory === item.category;
            const barColor =
              item.status === 'danger'
                ? 'bg-rose-600 dark:bg-rose-500'
                : item.status === 'warning'
                ? 'bg-amber-500 dark:bg-amber-400'
                : 'bg-teal-600 dark:bg-teal-500';
            const statusColor =
              item.status === 'danger'
                ? 'text-rose-700 dark:text-rose-400'
                : item.status === 'warning'
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-emerald-700 dark:text-emerald-400';

            return (
              <div key={item.category} className="p-5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {item.category}
                    </h3>
                    <span
                      className={`text-xs font-medium whitespace-nowrap tabular-nums ${statusColor}`}
                    >
                      {item.statusLabel} · {formatPercent(item.percent, {decimals: 0})}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isEditing ? (
                      <div className="flex items-center gap-1.5">
                        <div className="relative">
                          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                            Rp
                          </span>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={limitInput}
                            onChange={(e) =>
                              setLimitInput(formatThousandInput(e.target.value))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') commitEdit(item.category);
                              if (e.key === 'Escape') setEditingCategory(null);
                            }}
                            aria-label={`Batas anggaran ${item.category}`}
                            className="w-32 h-8 pl-8 pr-2 text-xs font-mono tabular-nums rounded-md border border-teal-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                            autoFocus
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => commitEdit(item.category)}
                          aria-label="Simpan batas anggaran"
                          className="p-1.5 rounded-md bg-teal-700 text-white hover:bg-teal-800 transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCategory(null)}
                          aria-label="Batal edit batas anggaran"
                          className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => startEdit(item.category, item.limit)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Atur Batas</span>
                        </button>
                        <ConfirmDeleteButton
                          onConfirm={() => onDeleteBudget(item.category)}
                          label={`Hapus anggaran ${item.category}`}
                        />
                      </>
                    )}
                  </div>
                </div>

                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                    style={{width: `${Math.min(100, item.percent)}%`}}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>
                    Terpakai{' '}
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      <MoneyText value={item.spent} privacyMode={privacyMode} />
                    </span>{' '}
                    dari batas{' '}
                    <MoneyText value={item.limit} privacyMode={privacyMode} />
                  </span>
                  <span
                    className={`font-medium ${
                      item.remaining < 0
                        ? 'text-rose-700 dark:text-rose-400'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {item.remaining < 0 ? 'Lebih ' : 'Sisa '}
                    <MoneyText
                      value={Math.abs(item.remaining)}
                      privacyMode={privacyMode}
                    />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: Savings Goals */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              Target Tabungan
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              Total terkumpul{' '}
              <MoneyText value={totalGoalSaved} privacyMode={privacyMode} /> dari{' '}
              <MoneyText value={totalGoalTarget} privacyMode={privacyMode} />
            </p>
          </div>

          <button
            type="button"
            onClick={onAddGoal}
            className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Buat Target</span>
          </button>
        </div>

        {savingsGoals.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center">
            <Target className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              Belum ada target tabungan
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Buat target pertama seperti Dana Darurat atau Liburan.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {savingsGoals.map((goal) => {
              const pct =
                goal.targetAmount > 0
                  ? (goal.currentAmount / goal.targetAmount) * 100
                  : 0;
              const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
              const achieved = goal.currentAmount >= goal.targetAmount;

              return (
                <article
                  key={goal.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50 truncate">
                          {goal.name}
                        </h3>
                        {goal.targetDate && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                            Target: {formatDateID(goal.targetDate)}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onEditGoal(goal)}
                          aria-label={`Edit target ${goal.name}`}
                          className="p-1.5 rounded-md text-slate-400 hover:text-teal-700 hover:bg-teal-50 dark:hover:text-teal-400 dark:hover:bg-teal-950/50 transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <ConfirmDeleteButton
                          onConfirm={() => onDeleteGoal(goal.id)}
                          label={`Hapus target ${goal.name}`}
                        />
                      </div>
                    </div>

                    {goal.note && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">
                        {goal.note}
                      </p>
                    )}

                    <div className="mt-4 space-y-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-lg font-bold text-slate-900 dark:text-slate-50">
                          <MoneyText
                            value={goal.currentAmount}
                            privacyMode={privacyMode}
                          />
                        </p>
                        <span
                          className={`text-xs font-semibold tabular-nums ${
                            achieved
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-teal-700 dark:text-teal-400'
                          }`}
                        >
                          {formatPercent(pct, {decimals: 0})}
                        </span>
                      </div>

                      <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            achieved
                              ? 'bg-emerald-600 dark:bg-emerald-500'
                              : 'bg-teal-600 dark:bg-teal-500'
                          }`}
                          style={{width: `${Math.min(100, pct)}%`}}
                        />
                      </div>

                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        <span>
                          Target{' '}
                          <MoneyText
                            value={goal.targetAmount}
                            privacyMode={privacyMode}
                          />
                        </span>
                        <span>
                          {achieved ? (
                            'Tercapai'
                          ) : (
                            <>
                              Kurang{' '}
                              <MoneyText
                                value={remaining}
                                privacyMode={privacyMode}
                                compact
                              />
                            </>
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onContributeGoal(goal)}
                    className="w-full h-9 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Saldo</span>
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
