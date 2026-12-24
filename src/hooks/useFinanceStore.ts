import {useCallback, useEffect, useState} from 'react';
import {createSeedData} from '../data/seedData';
import {
  FinanceState,
  InvestmentAsset,
  SavingsGoal,
  Transaction,
} from '../types/finance';

const STORAGE_KEY = 'arthaku_finance_state_v1';

function loadInitialState(): FinanceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedData();
    const parsed = JSON.parse(raw) as Partial<FinanceState>;
    if (
      !Array.isArray(parsed.accounts) ||
      !Array.isArray(parsed.transactions) ||
      !Array.isArray(parsed.budgets) ||
      !Array.isArray(parsed.savingsGoals) ||
      !Array.isArray(parsed.investments)
    ) {
      return createSeedData();
    }
    return {
      accounts: parsed.accounts,
      transactions: parsed.transactions,
      budgets: parsed.budgets,
      savingsGoals: parsed.savingsGoals,
      investments: parsed.investments,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      privacyMode: Boolean(parsed.privacyMode),
    };
  } catch {
    return createSeedData();
  }
}

export function useFinanceStore() {
  const [state, setState] = useState<FinanceState>(loadInitialState);

  // Sync to localStorage on every state update
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [state]);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const togglePrivacyMode = useCallback(() => {
    setState((prev) => ({
      ...prev,
      privacyMode: !prev.privacyMode,
    }));
  }, []);

  // Transactions CRUD
  const addTransaction = useCallback((tx: Omit<Transaction, 'id' | 'createdAt'>) => {
    const newTx: Transaction = {
      ...tx,
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      transactions: [newTx, ...prev.transactions],
    }));
    return newTx;
  }, []);

  const updateTransaction = useCallback(
    (id: string, updates: Omit<Transaction, 'id' | 'createdAt'>) => {
      setState((prev) => ({
        ...prev,
        transactions: prev.transactions.map((tx) =>
          tx.id === id ? {...tx, ...updates} : tx
        ),
      }));
    },
    []
  );

  const deleteTransaction = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((tx) => tx.id !== id),
    }));
  }, []);

  // Budgets CRUD
  const setBudgetLimit = useCallback((category: string, limit: number) => {
    setState((prev) => {
      const exists = prev.budgets.some((b) => b.category === category);
      if (exists) {
        return {
          ...prev,
          budgets: prev.budgets.map((b) =>
            b.category === category ? {...b, limit} : b
          ),
        };
      }
      return {
        ...prev,
        budgets: [...prev.budgets, {category, limit}],
      };
    });
  }, []);

  const deleteBudget = useCallback((category: string) => {
    setState((prev) => ({
      ...prev,
      budgets: prev.budgets.filter((b) => b.category !== category),
    }));
  }, []);

  // Savings Goals CRUD
  const addSavingsGoal = useCallback((goal: Omit<SavingsGoal, 'id'>) => {
    const newGoal: SavingsGoal = {
      ...goal,
      id: `goal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setState((prev) => ({
      ...prev,
      savingsGoals: [...prev.savingsGoals, newGoal],
    }));
  }, []);

  const updateSavingsGoal = useCallback(
    (id: string, updates: Omit<SavingsGoal, 'id'>) => {
      setState((prev) => ({
        ...prev,
        savingsGoals: prev.savingsGoals.map((g) =>
          g.id === id ? {...g, ...updates} : g
        ),
      }));
    },
    []
  );

  const deleteSavingsGoal = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      savingsGoals: prev.savingsGoals.filter((g) => g.id !== id),
    }));
  }, []);

  const contributeToGoal = useCallback(
    (
      goalId: string,
      amount: number,
      deductAccountId?: string,
      date?: string
    ) => {
      setState((prev) => {
        const targetGoal = prev.savingsGoals.find((g) => g.id === goalId);
        if (!targetGoal || amount <= 0) return prev;
        const updatedGoals = prev.savingsGoals.map((g) =>
          g.id === goalId
            ? {...g, currentAmount: g.currentAmount + amount}
            : g
        );
        let updatedTransactions = prev.transactions;
        if (deductAccountId) {
          const newTx: Transaction = {
            id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            type: 'expense',
            amount,
            category: 'Investasi',
            accountId: deductAccountId,
            date: date ?? new Date().toISOString().slice(0, 10),
            note: `Alokasi tabungan: ${targetGoal.name}`,
            createdAt: Date.now(),
          };
          updatedTransactions = [newTx, ...prev.transactions];
        }
        return {
          ...prev,
          savingsGoals: updatedGoals,
          transactions: updatedTransactions,
        };
      });
    },
    []
  );

  // Investments CRUD
  const addInvestment = useCallback((asset: Omit<InvestmentAsset, 'id'>) => {
    const newAsset: InvestmentAsset = {
      ...asset,
      id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setState((prev) => ({
      ...prev,
      investments: [...prev.investments, newAsset],
    }));
  }, []);

  const updateInvestment = useCallback(
    (id: string, updates: Partial<Omit<InvestmentAsset, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        investments: prev.investments.map((inv) =>
          inv.id === id ? {...inv, ...updates} : inv
        ),
      }));
    },
    []
  );

  const deleteInvestment = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      investments: prev.investments.filter((inv) => inv.id !== id),
    }));
  }, []);

  const resetToSampleData = useCallback(() => {
    const fresh = createSeedData();
    setState((prev) => ({
      ...fresh,
      theme: prev.theme,
      privacyMode: false,
    }));
  }, []);

  return {
    state,
    toggleTheme,
    togglePrivacyMode,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    setBudgetLimit,
    deleteBudget,
    addSavingsGoal,
    updateSavingsGoal,
    deleteSavingsGoal,
    contributeToGoal,
    addInvestment,
    updateInvestment,
    deleteInvestment,
    resetToSampleData,
  };
}
