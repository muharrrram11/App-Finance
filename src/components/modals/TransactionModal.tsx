import {FormEvent, useEffect, useState} from 'react';
import {
  Account,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  Transaction,
  TransactionType,
} from '../../types/finance';
import {
  formatThousandInput,
  parseThousandInput,
  toDateKey,
} from '../../utils/format';
import {Modal} from '../ui/Modal';

interface TransactionModalProps {
  open: boolean;
  onClose: () => void;
  accounts: Account[];
  editingTransaction: Transaction | null;
  onSave: (tx: Omit<Transaction, 'id' | 'createdAt'>, id?: string) => void;
}

const INPUT_CLASS =
  'w-full h-10 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors';

const LABEL_CLASS =
  'block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5';

export function TransactionModal({
  open,
  onClose,
  accounts,
  editingTransaction,
  onSave,
}: TransactionModalProps) {
  const [type, setType] = useState<TransactionType>('expense');
  const [amountInput, setAmountInput] = useState('');
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[0]);
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '');
  const [toAccountId, setToAccountId] = useState(accounts[1]?.id ?? '');
  const [date, setDate] = useState(toDateKey(new Date()));
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmountInput(formatThousandInput(String(Math.round(editingTransaction.amount))));
      setCategory(editingTransaction.category);
      setAccountId(editingTransaction.accountId);
      setToAccountId(
        editingTransaction.toAccountId ??
          accounts.find((a) => a.id !== editingTransaction.accountId)?.id ??
          ''
      );
      setDate(editingTransaction.date);
      setNote(editingTransaction.note);
    } else {
      setType('expense');
      setAmountInput('');
      setCategory(EXPENSE_CATEGORIES[0]);
      setAccountId(accounts[0]?.id ?? '');
      setToAccountId(accounts[1]?.id ?? accounts[0]?.id ?? '');
      setDate(toDateKey(new Date()));
      setNote('');
    }
  }, [open, editingTransaction, accounts]);

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    setError('');
    if (nextType === 'income') {
      if (!(INCOME_CATEGORIES as readonly string[]).includes(category)) {
        setCategory(INCOME_CATEGORIES[0]);
      }
    } else if (nextType === 'expense') {
      if (!(EXPENSE_CATEGORIES as readonly string[]).includes(category)) {
        setCategory(EXPENSE_CATEGORIES[0]);
      }
    } else {
      setCategory('Transfer');
      if (toAccountId === accountId) {
        const alt = accounts.find((a) => a.id !== accountId);
        if (alt) setToAccountId(alt.id);
      }
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const amount = parseThousandInput(amountInput);
    if (amount <= 0) {
      setError('Masukkan nominal lebih dari Rp 0.');
      return;
    }
    if (!accountId) {
      setError('Pilih dompet atau akun terlebih dahulu.');
      return;
    }
    if (type === 'transfer') {
      if (!toAccountId) {
        setError('Pilih akun tujuan transfer.');
        return;
      }
      if (toAccountId === accountId) {
        setError('Akun asal dan akun tujuan transfer tidak boleh sama.');
        return;
      }
    }
    if (!date) {
      setError('Pilih tanggal transaksi.');
      return;
    }

    onSave(
      {
        type,
        amount,
        category: type === 'transfer' ? 'Transfer' : category,
        accountId,
        toAccountId: type === 'transfer' ? toAccountId : undefined,
        date,
        note: note.trim() || (type === 'transfer' ? 'Transfer antar akun' : category),
      },
      editingTransaction?.id
    );
    onClose();
  };

  const categoryOptions =
    type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingTransaction ? 'Edit Transaksi' : 'Tambah Transaksi'}
      description="Catat pemasukan, pengeluaran, atau pemindahan dana antar akun."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Segmented Type Selector */}
        <div
          className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800"
          role="group"
          aria-label="Tipe transaksi"
        >
          {(
            [
              {id: 'expense', label: 'Pengeluaran'},
              {id: 'income', label: 'Pemasukan'},
              {id: 'transfer', label: 'Transfer'},
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleTypeChange(item.id)}
              className={`py-2 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                type === item.id
                  ? item.id === 'expense'
                    ? 'bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-400 shadow-xs'
                    : item.id === 'income'
                    ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Nominal */}
        <div>
          <label htmlFor="tx-amount" className={LABEL_CLASS}>
            Nominal (Rupiah)
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500 dark:text-slate-400 select-none">
              Rp
            </span>
            <input
              id="tx-amount"
              type="text"
              inputMode="numeric"
              value={amountInput}
              onChange={(e) => {
                setAmountInput(formatThousandInput(e.target.value));
                setError('');
              }}
              placeholder="0"
              className={`${INPUT_CLASS} pl-10 font-mono text-base font-semibold tabular-nums`}
              autoFocus
            />
          </div>
        </div>

        {/* Category & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {type !== 'transfer' ? (
            <div>
              <label htmlFor="tx-category" className={LABEL_CLASS}>
                Kategori
              </label>
              <select
                id="tx-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={INPUT_CLASS}
              >
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label htmlFor="tx-category-static" className={LABEL_CLASS}>
                Kategori
              </label>
              <input
                id="tx-category-static"
                type="text"
                value="Transfer Antar Akun"
                disabled
                className={`${INPUT_CLASS} opacity-70 cursor-not-allowed`}
              />
            </div>
          )}

          <div>
            <label htmlFor="tx-date" className={LABEL_CLASS}>
              Tanggal
            </label>
            <input
              id="tx-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>
        </div>

        {/* Accounts */}
        <div
          className={`grid grid-cols-1 gap-3 ${
            type === 'transfer' ? 'sm:grid-cols-2' : ''
          }`}
        >
          <div>
            <label htmlFor="tx-account" className={LABEL_CLASS}>
              {type === 'transfer' ? 'Dari Akun' : 'Dompet / Akun'}
            </label>
            <select
              id="tx-account"
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className={INPUT_CLASS}
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                  {acc.type === 'debt' ? ' (Hutang)' : ''}
                </option>
              ))}
            </select>
          </div>

          {type === 'transfer' && (
            <div>
              <label htmlFor="tx-to-account" className={LABEL_CLASS}>
                Ke Akun
              </label>
              <select
                id="tx-to-account"
                value={toAccountId}
                onChange={(e) => setToAccountId(e.target.value)}
                className={INPUT_CLASS}
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name}
                    {acc.type === 'debt' ? ' (Bayar Tagihan)' : ''}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Note */}
        <div>
          <label htmlFor="tx-note" className={LABEL_CLASS}>
            Catatan Singkat
          </label>
          <input
            id="tx-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={
              type === 'income'
                ? 'Contoh: Gaji bulanan atau fee proyek'
                : type === 'transfer'
                ? 'Contoh: Top up GoPay bulanan'
                : 'Contoh: Makan siang bersama tim'
            }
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
            {editingTransaction ? 'Simpan Perubahan' : 'Simpan Transaksi'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
