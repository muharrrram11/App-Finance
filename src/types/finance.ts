export type PageId = 'dashboard' | 'transactions' | 'budget' | 'investments' | 'reports';

export type TransactionType = 'income' | 'expense' | 'transfer';

export type AccountType = 'bank' | 'ewallet' | 'cash' | 'debt';

export interface Account {
  id: string;
  name: string;
  provider: string;
  type: AccountType;
  /** Saldo awal sebelum semua transaksi tercatat. Untuk 'debt', simpan nilai positif sebagai saldo hutang awal. */
  initialBalance: number;
  lastFour?: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  accountId: string;
  /** Hanya dipakai jika type === 'transfer' */
  toAccountId?: string;
  date: string; // YYYY-MM-DD
  note: string;
  createdAt: number;
}

export interface BudgetLimit {
  category: string;
  limit: number;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate?: string; // YYYY-MM-DD
  note?: string;
}

export type AssetCategory =
  | 'Saham'
  | 'Reksa Dana'
  | 'Kripto'
  | 'Emas'
  | 'Deposito/SBN';

export type AssetUnitLabel = 'lot' | 'unit' | 'koin' | 'gram' | 'lembar';

export interface InvestmentAsset {
  id: string;
  name: string;
  ticker: string;
  category: AssetCategory;
  units: number;
  unitLabel: AssetUnitLabel;
  /** Pengali per unit (contoh: 1 lot saham IDX = 100 lembar, unit lainnya = 1) */
  unitMultiplier: number;
  avgBuyPrice: number;
  currentPrice: number;
  notes?: string;
}

export interface FinanceState {
  accounts: Account[];
  transactions: Transaction[];
  budgets: BudgetLimit[];
  savingsGoals: SavingsGoal[];
  investments: InvestmentAsset[];
  theme: 'light' | 'dark';
  privacyMode: boolean;
}

export const INCOME_CATEGORIES = [
  'Gaji',
  'Bonus',
  'Freelance',
  'Dividen',
  'Lainnya',
] as const;

export const EXPENSE_CATEGORIES = [
  'Makan & Minum',
  'Transportasi',
  'Tagihan',
  'Hiburan',
  'Belanja',
  'Kesehatan',
  'Investasi',
  'Lainnya',
] as const;

export const ALL_CATEGORIES = Array.from(
  new Set([...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES, 'Transfer'])
);

export const ASSET_CATEGORIES: AssetCategory[] = [
  'Saham',
  'Reksa Dana',
  'Kripto',
  'Emas',
  'Deposito/SBN',
];

export const CATEGORY_COLORS: Record<string, string> = {
  'Makan & Minum': '#0D9488',
  Transportasi: '#3B82F6',
  Tagihan: '#6366F1',
  Hiburan: '#D97706',
  Belanja: '#E11D48',
  Kesehatan: '#10B981',
  Investasi: '#0891B2',
  Lainnya: '#64748B',
  Gaji: '#16A34A',
  Bonus: '#0D9488',
  Freelance: '#2563EB',
  Dividen: '#7C3AED',
  Transfer: '#64748B',
};

export const ASSET_COLORS: Record<AssetCategory, string> = {
  Saham: '#0D9488',
  'Reksa Dana': '#3B82F6',
  Kripto: '#D97706',
  Emas: '#CA8A04',
  'Deposito/SBN': '#6366F1',
};

export function getDefaultUnitConfig(category: AssetCategory): {
  unitLabel: AssetUnitLabel;
  unitMultiplier: number;
} {
  switch (category) {
    case 'Saham':
      return {unitLabel: 'lot', unitMultiplier: 100};
    case 'Reksa Dana':
      return {unitLabel: 'unit', unitMultiplier: 1};
    case 'Kripto':
      return {unitLabel: 'koin', unitMultiplier: 1};
    case 'Emas':
      return {unitLabel: 'gram', unitMultiplier: 1};
    case 'Deposito/SBN':
      return {unitLabel: 'unit', unitMultiplier: 1};
  }
}
