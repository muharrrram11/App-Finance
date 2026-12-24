import {FormEvent, useEffect, useState} from 'react';
import {Account, SavingsGoal} from '../../types/finance';
import {
  formatIDR,
  formatThousandInput,
  parseThousandInput,
  toDateKey,
} from '../../utils/format';
import {Modal} from '../ui/Modal';

const INPUT_CLASS =
  'w-full h-10 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors';

const LABEL_CLASS =
  'block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5';

interface SavingsGoalModalProps {
  open: boolean;
  onClose: () => void;
  editingGoal: SavingsGoal | null;
  onSave: (goal: Omit<SavingsGoal, 'id'>, id?: string) => void;
}

export function SavingsGoalModal({
  open,
  onClose,
  editingGoal,
  onSave,
}: SavingsGoalModalProps) {
  const [name, setName] = useState('');
  const [targetInput, setTargetInput] = useState('');
  const [currentInput, setCurrentInput] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingGoal) {
      setName(editingGoal.name);
      setTargetInput(formatThousandInput(String(Math.round(editingGoal.targetAmount))));
      setCurrentInput(formatThousandInput(String(Math.round(editingGoal.currentAmount))));
      setTargetDate(editingGoal.targetDate ?? '');
      setNote(editingGoal.note ?? '');
    } else {
      setName('');
      setTargetInput('');
      setCurrentInput('0');
      setTargetDate('');
      setNote('');
    }
  }, [open, editingGoal]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const targetAmount = parseThousandInput(targetInput);
    const currentAmount = parseThousandInput(currentInput);
    if (!name.trim()) {
      setError('Nama target tabungan wajib diisi.');
      return;
    }
    if (targetAmount <= 0) {
      setError('Target nominal harus lebih dari Rp 0.');
      return;
    }
    onSave(
      {
        name: name.trim(),
        targetAmount,
        currentAmount,
        targetDate: targetDate || undefined,
        note: note.trim() || undefined,
      },
      editingGoal?.id
    );
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingGoal ? 'Edit Target Tabungan' : 'Buat Target Tabungan'}
      description="Rencanakan dana darurat, liburan, atau pembelian besar lainnya."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="goal-name" className={LABEL_CLASS}>
            Nama Target
          </label>
          <input
            id="goal-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Dana Darurat, Liburan Bali"
            className={INPUT_CLASS}
            autoFocus
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="goal-target" className={LABEL_CLASS}>
              Target Nominal
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 dark:text-slate-400">
                Rp
              </span>
              <input
                id="goal-target"
                type="text"
                inputMode="numeric"
                value={targetInput}
                onChange={(e) => setTargetInput(formatThousandInput(e.target.value))}
                placeholder="0"
                className={`${INPUT_CLASS} pl-9 font-mono tabular-nums`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="goal-current" className={LABEL_CLASS}>
              Saldo Terkumpul Saat Ini
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 dark:text-slate-400">
                Rp
              </span>
              <input
                id="goal-current"
                type="text"
                inputMode="numeric"
                value={currentInput}
                onChange={(e) => setCurrentInput(formatThousandInput(e.target.value))}
                placeholder="0"
                className={`${INPUT_CLASS} pl-9 font-mono tabular-nums`}
              />
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="goal-date" className={LABEL_CLASS}>
            Target Tanggal (Opsional)
          </label>
          <input
            id="goal-date"
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className={`${INPUT_CLASS} tabular-nums`}
          />
        </div>

        <div>
          <label htmlFor="goal-note" className={LABEL_CLASS}>
            Catatan (Opsional)
          </label>
          <input
            id="goal-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Keterangan singkat tujuan dana ini"
            className={INPUT_CLASS}
          />
        </div>

        {error && (
          <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white transition-colors"
          >
            {editingGoal ? 'Simpan Perubahan' : 'Buat Target'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

interface ContributeGoalModalProps {
  goal: SavingsGoal | null;
  accounts: Account[];
  onClose: () => void;
  onContribute: (
    goalId: string,
    amount: number,
    deductAccountId?: string,
    date?: string
  ) => void;
}

export function ContributeGoalModal({
  goal,
  accounts,
  onClose,
  onContribute,
}: ContributeGoalModalProps) {
  const [amountInput, setAmountInput] = useState('');
  const [recordExpense, setRecordExpense] = useState(false);
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '');
  const [error, setError] = useState('');

  const liquidAccounts = accounts.filter((a) => a.type !== 'debt');

  useEffect(() => {
    if (!goal) return;
    setAmountInput('');
    setRecordExpense(false);
    setAccountId(liquidAccounts[0]?.id ?? '');
    setError('');
  }, [goal]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!goal) return;
    const amount = parseThousandInput(amountInput);
    if (amount <= 0) {
      setError('Masukkan nominal setoran lebih dari Rp 0.');
      return;
    }
    onContribute(
      goal.id,
      amount,
      recordExpense ? accountId : undefined,
      toDateKey(new Date())
    );
    onClose();
  };

  return (
    <Modal
      open={Boolean(goal)}
      onClose={onClose}
      title={goal ? `Tambah Saldo: ${goal.name}` : 'Tambah Saldo Target'}
      description={
        goal
          ? `Terkumpul ${formatIDR(goal.currentAmount)} dari target ${formatIDR(goal.targetAmount)}.`
          : undefined
      }
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="contrib-amount" className={LABEL_CLASS}>
            Nominal Setoran
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500 dark:text-slate-400">
              Rp
            </span>
            <input
              id="contrib-amount"
              type="text"
              inputMode="numeric"
              value={amountInput}
              onChange={(e) => {
                setAmountInput(formatThousandInput(e.target.value));
                setError('');
              }}
              placeholder="500.000"
              className={`${INPUT_CLASS} pl-10 font-mono text-base font-semibold tabular-nums`}
              autoFocus
            />
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {[250000, 500000, 1000000, 2500000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAmountInput(formatThousandInput(String(preset)))}
                className="px-2.5 py-1 text-xs font-medium rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors tabular-nums"
              >
                +{formatIDR(preset)}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-start gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={recordExpense}
            onChange={(e) => setRecordExpense(e.target.checked)}
            className="mt-0.5 rounded border-slate-300 dark:border-slate-600 text-teal-700 focus:ring-teal-600"
          />
          <span className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Catat juga sebagai transaksi pengeluaran kategori Investasi dan potong saldo dompet.
          </span>
        </label>

        {recordExpense && (
          <div>
            <label htmlFor="contrib-acc" className={LABEL_CLASS}>
              Sumber Dana
            </label>
            <select
              id="contrib-acc"
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className={INPUT_CLASS}
            >
              {liquidAccounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {error && (
          <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white transition-colors"
          >
            Tambahkan Saldo
          </button>
        </div>
      </form>
    </Modal>
  );
}
