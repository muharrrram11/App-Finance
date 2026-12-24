import {FormEvent, useEffect, useState} from 'react';
import {
  ASSET_CATEGORIES,
  AssetCategory,
  getDefaultUnitConfig,
  InvestmentAsset,
} from '../../types/finance';
import {
  formatIDR,
  formatThousandInput,
  parseThousandInput,
} from '../../utils/format';
import {Modal} from '../ui/Modal';

interface InvestmentModalProps {
  open: boolean;
  onClose: () => void;
  editingAsset: InvestmentAsset | null;
  onSave: (asset: Omit<InvestmentAsset, 'id'>, id?: string) => void;
}

const INPUT_CLASS =
  'w-full h-10 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors';

const LABEL_CLASS =
  'block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5';

export function InvestmentModal({
  open,
  onClose,
  editingAsset,
  onSave,
}: InvestmentModalProps) {
  const [name, setName] = useState('');
  const [ticker, setTicker] = useState('');
  const [category, setCategory] = useState<AssetCategory>('Saham');
  const [unitsInput, setUnitsInput] = useState('');
  const [avgBuyInput, setAvgBuyInput] = useState('');
  const [currentPriceInput, setCurrentPriceInput] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingAsset) {
      setName(editingAsset.name);
      setTicker(editingAsset.ticker);
      setCategory(editingAsset.category);
      setUnitsInput(String(editingAsset.units));
      setAvgBuyInput(formatThousandInput(String(Math.round(editingAsset.avgBuyPrice))));
      setCurrentPriceInput(
        formatThousandInput(String(Math.round(editingAsset.currentPrice)))
      );
      setNotes(editingAsset.notes ?? '');
    } else {
      setName('');
      setTicker('');
      setCategory('Saham');
      setUnitsInput('');
      setAvgBuyInput('');
      setCurrentPriceInput('');
      setNotes('');
    }
  }, [open, editingAsset]);

  const unitConfig = getDefaultUnitConfig(category);
  const parsedUnits = parseFloat(unitsInput.replace(',', '.')) || 0;
  const parsedAvgBuy = parseThousandInput(avgBuyInput);
  const parsedCurrent = parseThousandInput(currentPriceInput);
  const previewCost = parsedUnits * unitConfig.unitMultiplier * parsedAvgBuy;
  const previewValue = parsedUnits * unitConfig.unitMultiplier * parsedCurrent;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Nama aset wajib diisi.');
      return;
    }
    if (!ticker.trim()) {
      setError('Kode/ticker aset wajib diisi.');
      return;
    }
    if (parsedUnits <= 0) {
      setError(`Jumlah ${unitConfig.unitLabel} harus lebih dari 0.`);
      return;
    }
    if (parsedAvgBuy <= 0 || parsedCurrent <= 0) {
      setError('Harga beli rata-rata dan harga saat ini harus lebih dari Rp 0.');
      return;
    }

    onSave(
      {
        name: name.trim(),
        ticker: ticker.trim().toUpperCase(),
        category,
        units: parsedUnits,
        unitLabel: unitConfig.unitLabel,
        unitMultiplier: unitConfig.unitMultiplier,
        avgBuyPrice: parsedAvgBuy,
        currentPrice: parsedCurrent,
        notes: notes.trim() || undefined,
      },
      editingAsset?.id
    );
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingAsset ? 'Update Aset Investasi' : 'Tambah Aset Investasi'}
      description="Pantau posisi Saham, Reksa Dana, Kripto, Emas, dan Deposito/SBN."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label htmlFor="inv-name" className={LABEL_CLASS}>
              Nama Aset
            </label>
            <input
              id="inv-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Bank Rakyat Indonesia Tbk"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="inv-ticker" className={LABEL_CLASS}>
              Ticker / Kode
            </label>
            <input
              id="inv-ticker"
              type="text"
              value={ticker}
              onChange={(e) => setTicker(e.target.value.toUpperCase())}
              placeholder="BBRI"
              className={`${INPUT_CLASS} font-mono uppercase`}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="inv-category" className={LABEL_CLASS}>
              Kategori Aset
            </label>
            <select
              id="inv-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as AssetCategory)}
              className={INPUT_CLASS}
            >
              {ASSET_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="inv-units" className={LABEL_CLASS}>
              Jumlah ({unitConfig.unitLabel})
              {category === 'Saham' ? ' · 1 lot = 100 lembar' : ''}
            </label>
            <input
              id="inv-units"
              type="text"
              inputMode="decimal"
              value={unitsInput}
              onChange={(e) => {
                const v = e.target.value.replace(/[^0-9.,]/g, '');
                setUnitsInput(v);
              }}
              placeholder={category === 'Kripto' ? '0.025' : '10'}
              className={`${INPUT_CLASS} font-mono tabular-nums`}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="inv-avg" className={LABEL_CLASS}>
              Harga Beli Rata-rata {category === 'Saham' ? '(per lembar)' : `(per ${unitConfig.unitLabel})`}
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 dark:text-slate-400">
                Rp
              </span>
              <input
                id="inv-avg"
                type="text"
                inputMode="numeric"
                value={avgBuyInput}
                onChange={(e) => setAvgBuyInput(formatThousandInput(e.target.value))}
                placeholder="0"
                className={`${INPUT_CLASS} pl-9 font-mono tabular-nums`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="inv-current" className={LABEL_CLASS}>
              Harga Saat Ini {category === 'Saham' ? '(per lembar)' : `(per ${unitConfig.unitLabel})`}
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 dark:text-slate-400">
                Rp
              </span>
              <input
                id="inv-current"
                type="text"
                inputMode="numeric"
                value={currentPriceInput}
                onChange={(e) =>
                  setCurrentPriceInput(formatThousandInput(e.target.value))
                }
                placeholder="0"
                className={`${INPUT_CLASS} pl-9 font-mono tabular-nums`}
              />
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="inv-notes" className={LABEL_CLASS}>
            Catatan (Opsional)
          </label>
          <input
            id="inv-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Strategi jangka panjang, dividen, dll."
            className={INPUT_CLASS}
          />
        </div>

        {/* Live Calculation Preview */}
        {previewCost > 0 && previewValue > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 py-3 px-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 text-xs">
            <div>
              <span className="text-slate-500 dark:text-slate-400">Total Modal: </span>
              <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {formatIDR(previewCost)}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Nilai Pasar: </span>
              <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {formatIDR(previewValue)}
              </span>
            </div>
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
            {editingAsset ? 'Simpan Perubahan' : 'Simpan Aset'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
