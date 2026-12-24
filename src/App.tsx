import {useMemo, useState} from 'react';
import {Header} from './components/layout/Header';
import {MobileNav} from './components/layout/MobileNav';
import {Sidebar} from './components/layout/Sidebar';
import {InvestmentModal} from './components/modals/InvestmentModal';
import {
  ContributeGoalModal,
  SavingsGoalModal,
} from './components/modals/SavingsGoalModal';
import {TransactionModal} from './components/modals/TransactionModal';
import {useFinanceStore} from './hooks/useFinanceStore';
import {BudgetPage} from './pages/BudgetPage';
import {DashboardPage} from './pages/DashboardPage';
import {InvestmentsPage} from './pages/InvestmentsPage';
import {ReportsPage} from './pages/ReportsPage';
import {TransactionsPage} from './pages/TransactionsPage';
import {
  InvestmentAsset,
  PageId,
  SavingsGoal,
  Transaction,
} from './types/finance';
import {
  computeAccountBalances,
  computeCashAndDebtTotals,
  computePortfolioSummary,
} from './utils/calculations';
import {
  formatMonthID,
  getCurrentMonthKey,
  getLastNMonths,
} from './utils/format';

export default function App() {
  const store = useFinanceStore();
  const {state} = store;

  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [selectedMonth, setSelectedMonth] = useState<string>(() =>
    getCurrentMonthKey()
  );

  // Modal states
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  const [invModalOpen, setInvModalOpen] = useState(false);
  const [editingInv, setEditingInv] = useState<InvestmentAsset | null>(null);

  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const [contributingGoal, setContributingGoal] = useState<SavingsGoal | null>(
    null
  );

  // Available months (union of last 6 months + any month present in transactions)
  const availableMonths = useMemo(() => {
    const set = new Set<string>(getLastNMonths(6));
    set.add(getCurrentMonthKey());
    for (const tx of state.transactions) {
      if (tx.date.length >= 7) set.add(tx.date.slice(0, 7));
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [state.transactions]);

  // Derived real-time financial totals
  const accountsWithBalances = useMemo(
    () => computeAccountBalances(state.accounts, state.transactions),
    [state.accounts, state.transactions]
  );

  const {totalCash, totalDebt} = useMemo(
    () => computeCashAndDebtTotals(accountsWithBalances),
    [accountsWithBalances]
  );

  const portfolioSummary = useMemo(
    () => computePortfolioSummary(state.investments),
    [state.investments]
  );

  const netWorth = totalCash + portfolioSummary.totalValue - totalDebt;

  const handleOpenAddTx = () => {
    setEditingTx(null);
    setTxModalOpen(true);
  };

  const handleOpenEditTx = (tx: Transaction) => {
    setEditingTx(tx);
    setTxModalOpen(true);
  };

  const handleSaveTx = (
    tx: Omit<Transaction, 'id' | 'createdAt'>,
    id?: string
  ) => {
    if (id) {
      store.updateTransaction(id, tx);
    } else {
      store.addTransaction(tx);
    }
  };

  const handleSaveInv = (asset: Omit<InvestmentAsset, 'id'>, id?: string) => {
    if (id) {
      store.updateInvestment(id, asset);
    } else {
      store.addInvestment(asset);
    }
  };

  const handleSaveGoal = (goal: Omit<SavingsGoal, 'id'>, id?: string) => {
    if (id) {
      store.updateSavingsGoal(id, goal);
    } else {
      store.addSavingsGoal(goal);
    }
  };

  const showMobileMonthPicker =
    activePage === 'dashboard' || activePage === 'budget' || activePage === 'reports';

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        netWorth={netWorth}
        privacyMode={state.privacyMode}
        onResetData={store.resetToSampleData}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          activePage={activePage}
          selectedMonth={selectedMonth}
          availableMonths={availableMonths}
          onMonthChange={setSelectedMonth}
          theme={state.theme}
          onToggleTheme={store.toggleTheme}
          privacyMode={state.privacyMode}
          onTogglePrivacy={store.togglePrivacyMode}
          onAddTransaction={handleOpenAddTx}
        />

        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-5 pb-24 lg:pb-10">
          {showMobileMonthPicker && (
            <div className="sm:hidden mb-4">
              <select
                aria-label="Pilih bulan"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full h-9 px-3 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
              >
                {availableMonths.map((mk) => (
                  <option key={mk} value={mk}>
                    {formatMonthID(mk, 'long')}
                  </option>
                ))}
              </select>
            </div>
          )}

          {activePage === 'dashboard' && (
            <DashboardPage
              accountsWithBalances={accountsWithBalances}
              accounts={state.accounts}
              transactions={state.transactions}
              budgets={state.budgets}
              investments={state.investments}
              selectedMonth={selectedMonth}
              netWorth={netWorth}
              totalCash={totalCash}
              totalDebt={totalDebt}
              privacyMode={state.privacyMode}
              theme={state.theme}
              onNavigate={setActivePage}
              onEditTransaction={handleOpenEditTx}
              onAddTransaction={handleOpenAddTx}
            />
          )}

          {activePage === 'transactions' && (
            <TransactionsPage
              transactions={state.transactions}
              accounts={state.accounts}
              availableMonths={availableMonths}
              privacyMode={state.privacyMode}
              onAddTransaction={handleOpenAddTx}
              onEditTransaction={handleOpenEditTx}
              onDeleteTransaction={store.deleteTransaction}
            />
          )}

          {activePage === 'budget' && (
            <BudgetPage
              budgets={state.budgets}
              transactions={state.transactions}
              savingsGoals={state.savingsGoals}
              selectedMonth={selectedMonth}
              privacyMode={state.privacyMode}
              onSetBudgetLimit={store.setBudgetLimit}
              onDeleteBudget={store.deleteBudget}
              onAddGoal={() => {
                setEditingGoal(null);
                setGoalModalOpen(true);
              }}
              onEditGoal={(goal) => {
                setEditingGoal(goal);
                setGoalModalOpen(true);
              }}
              onDeleteGoal={store.deleteSavingsGoal}
              onContributeGoal={(goal) => setContributingGoal(goal)}
            />
          )}

          {activePage === 'investments' && (
            <InvestmentsPage
              investments={state.investments}
              privacyMode={state.privacyMode}
              theme={state.theme}
              onAddInvestment={() => {
                setEditingInv(null);
                setInvModalOpen(true);
              }}
              onEditInvestment={(asset) => {
                setEditingInv(asset);
                setInvModalOpen(true);
              }}
              onUpdatePrice={(id, newPrice) =>
                store.updateInvestment(id, {currentPrice: newPrice})
              }
              onDeleteInvestment={store.deleteInvestment}
            />
          )}

          {activePage === 'reports' && (
            <ReportsPage
              transactions={state.transactions}
              selectedMonth={selectedMonth}
              privacyMode={state.privacyMode}
              theme={state.theme}
            />
          )}
        </main>
      </div>

      <MobileNav activePage={activePage} onNavigate={setActivePage} />

      {/* Modals */}
      <TransactionModal
        open={txModalOpen}
        onClose={() => setTxModalOpen(false)}
        accounts={state.accounts}
        editingTransaction={editingTx}
        onSave={handleSaveTx}
      />

      <InvestmentModal
        open={invModalOpen}
        onClose={() => setInvModalOpen(false)}
        editingAsset={editingInv}
        onSave={handleSaveInv}
      />

      <SavingsGoalModal
        open={goalModalOpen}
        onClose={() => setGoalModalOpen(false)}
        editingGoal={editingGoal}
        onSave={handleSaveGoal}
      />

      <ContributeGoalModal
        goal={contributingGoal}
        accounts={state.accounts}
        onClose={() => setContributingGoal(null)}
        onContribute={store.contributeToGoal}
      />
    </div>
  );
}
