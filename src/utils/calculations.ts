import {
  Account,
  ASSET_CATEGORIES,
  ASSET_COLORS,
  AssetCategory,
  BudgetLimit,
  CATEGORY_COLORS,
  InvestmentAsset,
  Transaction,
} from '../types/finance';
import {
  formatMonthID,
  getElapsedDaysInMonth,
  getLastNMonths,
  getPreviousMonthKey,
} from './format';

export interface AccountWithBalance extends Account {
  balance: number;
}

export function computeAccountBalances(
  accounts: Account[],
  transactions: Transaction[]
): AccountWithBalance[] {
  const balances = new Map<string, number>();
  for (const acc of accounts) {
    balances.set(acc.id, acc.initialBalance);
  }
  const typeMap = new Map<string, Account['type']>();
  for (const acc of accounts) {
    typeMap.set(acc.id, acc.type);
  }

  for (const tx of transactions) {
    const srcType = typeMap.get(tx.accountId);
    if (tx.type === 'income') {
      if (srcType === 'debt') {
        balances.set(tx.accountId, (balances.get(tx.accountId) ?? 0) - tx.amount);
      } else {
        balances.set(tx.accountId, (balances.get(tx.accountId) ?? 0) + tx.amount);
      }
    } else if (tx.type === 'expense') {
      if (srcType === 'debt') {
        balances.set(tx.accountId, (balances.get(tx.accountId) ?? 0) + tx.amount);
      } else {
        balances.set(tx.accountId, (balances.get(tx.accountId) ?? 0) - tx.amount);
      }
    } else if (tx.type === 'transfer' && tx.toAccountId) {
      if (srcType === 'debt') {
        balances.set(tx.accountId, (balances.get(tx.accountId) ?? 0) + tx.amount);
      } else {
        balances.set(tx.accountId, (balances.get(tx.accountId) ?? 0) - tx.amount);
      }
      const dstType = typeMap.get(tx.toAccountId);
      if (dstType === 'debt') {
        balances.set(tx.toAccountId, (balances.get(tx.toAccountId) ?? 0) - tx.amount);
      } else {
        balances.set(tx.toAccountId, (balances.get(tx.toAccountId) ?? 0) + tx.amount);
      }
    }
  }

  return accounts.map((acc) => ({
    ...acc,
    balance: balances.get(acc.id) ?? acc.initialBalance,
  }));
}

export function computeAssetTotals(asset: InvestmentAsset) {
  const cost = asset.units * asset.unitMultiplier * asset.avgBuyPrice;
  const value = asset.units * asset.unitMultiplier * asset.currentPrice;
  const pnl = value - cost;
  const pnlPercent = cost > 0 ? (pnl / cost) * 100 : 0;
  return {cost, value, pnl, pnlPercent};
}

export function computePortfolioSummary(investments: InvestmentAsset[]) {
  let totalCost = 0;
  let totalValue = 0;
  for (const inv of investments) {
    const t = computeAssetTotals(inv);
    totalCost += t.cost;
    totalValue += t.value;
  }
  const totalPnl = totalValue - totalCost;
  const totalPnlPercent = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0;
  return {totalCost, totalValue, totalPnl, totalPnlPercent};
}

export function computeAssetAllocation(investments: InvestmentAsset[]) {
  const sums = new Map<AssetCategory, number>();
  for (const cat of ASSET_CATEGORIES) {
    sums.set(cat, 0);
  }
  let total = 0;
  for (const inv of investments) {
    const {value} = computeAssetTotals(inv);
    sums.set(inv.category, (sums.get(inv.category) ?? 0) + value);
    total += value;
  }
  return ASSET_CATEGORIES.map((category) => {
    const value = sums.get(category) ?? 0;
    return {
      category,
      value,
      percent: total > 0 ? (value / total) * 100 : 0,
      color: ASSET_COLORS[category],
    };
  }).filter((item) => item.value > 0);
}

export function computeCashAndDebtTotals(accountsWithBalances: AccountWithBalance[]) {
  let totalCash = 0;
  let totalDebt = 0;
  for (const acc of accountsWithBalances) {
    if (acc.type === 'debt') {
      totalDebt += Math.max(0, acc.balance);
    } else {
      totalCash += acc.balance;
    }
  }
  return {totalCash, totalDebt};
}

export function computeMonthTotals(transactions: Transaction[], monthKey: string) {
  let income = 0;
  let expense = 0;
  for (const tx of transactions) {
    if (!tx.date.startsWith(monthKey)) continue;
    if (tx.type === 'income') income += tx.amount;
    if (tx.type === 'expense') expense += tx.amount;
  }
  const net = income - expense;
  const savingsRate = income > 0 ? (net / income) * 100 : 0;
  return {income, expense, net, savingsRate};
}

export function computePercentChange(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return ((current - previous) / previous) * 100;
}

export function computeMonthComparison(transactions: Transaction[], monthKey: string) {
  const prevKey = getPreviousMonthKey(monthKey);
  const current = computeMonthTotals(transactions, monthKey);
  const previous = computeMonthTotals(transactions, prevKey);
  return {
    current,
    previous,
    incomeChangePct: computePercentChange(current.income, previous.income),
    expenseChangePct: computePercentChange(current.expense, previous.expense),
    prevMonthKey: prevKey,
  };
}

export function computeCashFlowSeries(
  transactions: Transaction[],
  anchorMonthKey: string,
  monthsCount = 6
) {
  const months = getLastNMonths(monthsCount, anchorMonthKey);
  return months.map((key) => {
    const totals = computeMonthTotals(transactions, key);
    return {
      monthKey: key,
      label: formatMonthID(key, 'short'),
      pemasukan: totals.income,
      pengeluaran: totals.expense,
      surplus: totals.net,
      savingsRate: Number(totals.savingsRate.toFixed(1)),
    };
  });
}

export function computeExpenseByCategory(transactions: Transaction[], monthKey: string) {
  const sums = new Map<string, number>();
  let total = 0;
  for (const tx of transactions) {
    if (tx.type !== 'expense' || !tx.date.startsWith(monthKey)) continue;
    sums.set(tx.category, (sums.get(tx.category) ?? 0) + tx.amount);
    total += tx.amount;
  }
  return Array.from(sums.entries())
    .map(([category, amount]) => ({
      category,
      amount,
      percent: total > 0 ? (amount / total) * 100 : 0,
      color: CATEGORY_COLORS[category] ?? '#64748B',
    }))
    .sort((a, b) => b.amount - a.amount);
}

export type BudgetStatus = 'safe' | 'warning' | 'danger';

export interface BudgetProgressItem {
  category: string;
  limit: number;
  spent: number;
  remaining: number;
  percent: number;
  status: BudgetStatus;
  statusLabel: string;
}

export function computeBudgetProgress(
  budgets: BudgetLimit[],
  transactions: Transaction[],
  monthKey: string
): BudgetProgressItem[] {
  const spentMap = new Map<string, number>();
  for (const tx of transactions) {
    if (tx.type !== 'expense' || !tx.date.startsWith(monthKey)) continue;
    spentMap.set(tx.category, (spentMap.get(tx.category) ?? 0) + tx.amount);
  }

  return budgets
    .map((b) => {
      const spent = spentMap.get(b.category) ?? 0;
      const percent = b.limit > 0 ? (spent / b.limit) * 100 : 0;
      const remaining = b.limit - spent;
      let status: BudgetStatus = 'safe';
      let statusLabel = 'Aman';
      if (percent > 100) {
        status = 'danger';
        statusLabel = 'Melebihi Batas';
      } else if (percent >= 80) {
        status = 'warning';
        statusLabel = 'Hampir Habis';
      }
      return {
        category: b.category,
        limit: b.limit,
        spent,
        remaining,
        percent,
        status,
        statusLabel,
      };
    })
    .sort((a, b) => b.percent - a.percent);
}

export function computeReportStats(transactions: Transaction[], monthKey: string) {
  const {income, expense, net, savingsRate} = computeMonthTotals(transactions, monthKey);
  const elapsedDays = getElapsedDaysInMonth(monthKey);
  const avgDailyExpense = expense / elapsedDays;
  const avgWeeklyExpense = avgDailyExpense * 7;
  const categories = computeExpenseByCategory(transactions, monthKey);
  const top5 = categories.slice(0, 5);

  return {
    income,
    expense,
    net,
    savingsRate,
    elapsedDays,
    avgDailyExpense,
    avgWeeklyExpense,
    top5,
    allCategories: categories,
  };
}
