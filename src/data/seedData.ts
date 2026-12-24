import {FinanceState, Transaction} from '../types/finance';
import {getDaysInMonth, getLastNMonths, toDateKey} from '../utils/format';

function clampDay(monthKey: string, day: number): string {
  const maxDay = getDaysInMonth(monthKey);
  const now = new Date();
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const effectiveMax = monthKey === currentMonthKey ? Math.min(maxDay, now.getDate()) : maxDay;
  const d = Math.max(1, Math.min(day, effectiveMax));
  return `${monthKey}-${String(d).padStart(2, '0')}`;
}

export function createSeedData(): FinanceState {
  const months = getLastNMonths(6);
  const [m0, m1, m2, m3, m4, m5] = months; // m5 = current month, m4 = previous month
  const nowTs = Date.now();

  const rawTransactions: Omit<Transaction, 'createdAt'>[] = [
    // --- Bulan 1 (5 bulan lalu) ---
    {id: 'tx-m0-1', type: 'income', amount: 18500000, category: 'Gaji', accountId: 'acc-bca', date: clampDay(m0, 25), note: 'Gaji Bulanan PT Nusantara Digital'},
    {id: 'tx-m0-2', type: 'income', amount: 2200000, category: 'Freelance', accountId: 'acc-mandiri', date: clampDay(m0, 14), note: 'Konsultasi desain UI aplikasi'},
    {id: 'tx-m0-3', type: 'expense', amount: 2950000, category: 'Makan & Minum', accountId: 'acc-gopay', date: clampDay(m0, 18), note: 'Makan siang & kopi bulanan'},
    {id: 'tx-m0-4', type: 'expense', amount: 1180000, category: 'Transportasi', accountId: 'acc-ovo', date: clampDay(m0, 11), note: 'BBM, tol, & ojek online'},
    {id: 'tx-m0-5', type: 'expense', amount: 2450000, category: 'Tagihan', accountId: 'acc-bca', date: clampDay(m0, 5), note: 'Listrik PLN, WiFi, & air'},
    {id: 'tx-m0-6', type: 'expense', amount: 1650000, category: 'Belanja', accountId: 'acc-cc', date: clampDay(m0, 20), note: 'Kebutuhan rumah tangga bulanan'},
    {id: 'tx-m0-7', type: 'expense', amount: 850000, category: 'Hiburan', accountId: 'acc-gopay', date: clampDay(m0, 22), note: 'Nonton bioskop & langganan streaming'},
    {id: 'tx-m0-8', type: 'expense', amount: 3500000, category: 'Investasi', accountId: 'acc-mandiri', date: clampDay(m0, 27), note: 'Top up Reksa Dana rutin'},

    // --- Bulan 2 (4 bulan lalu) ---
    {id: 'tx-m1-1', type: 'income', amount: 18500000, category: 'Gaji', accountId: 'acc-bca', date: clampDay(m1, 25), note: 'Gaji Bulanan PT Nusantara Digital'},
    {id: 'tx-m1-2', type: 'income', amount: 1350000, category: 'Dividen', accountId: 'acc-mandiri', date: clampDay(m1, 12), note: 'Dividen interim saham perbankan'},
    {id: 'tx-m1-3', type: 'expense', amount: 3200000, category: 'Makan & Minum', accountId: 'acc-gopay', date: clampDay(m1, 19), note: 'Makan harian & makan malam keluarga'},
    {id: 'tx-m1-4', type: 'expense', amount: 1420000, category: 'Transportasi', accountId: 'acc-ovo', date: clampDay(m1, 9), note: 'Transportasi kerja & parkir'},
    {id: 'tx-m1-5', type: 'expense', amount: 2520000, category: 'Tagihan', accountId: 'acc-bca', date: clampDay(m1, 5), note: 'PLN, IndiHome, & BPJS'},
    {id: 'tx-m1-6', type: 'expense', amount: 2150000, category: 'Belanja', accountId: 'acc-cc', date: clampDay(m1, 16), note: 'Belanja bulanan Superindo & baju'},
    {id: 'tx-m1-7', type: 'expense', amount: 720000, category: 'Kesehatan', accountId: 'acc-cash', date: clampDay(m1, 21), note: 'Check-up gigi & vitamin'},
    {id: 'tx-m1-8', type: 'expense', amount: 3000000, category: 'Investasi', accountId: 'acc-mandiri', date: clampDay(m1, 26), note: 'DCA saham BBCA & BBRI'},

    // --- Bulan 3 (3 bulan lalu) ---
    {id: 'tx-m2-1', type: 'income', amount: 18500000, category: 'Gaji', accountId: 'acc-bca', date: clampDay(m2, 25), note: 'Gaji Bulanan PT Nusantara Digital'},
    {id: 'tx-m2-2', type: 'income', amount: 4500000, category: 'Freelance', accountId: 'acc-mandiri', date: clampDay(m2, 17), note: 'Proyek dashboard analitik klien'},
    {id: 'tx-m2-3', type: 'expense', amount: 2880000, category: 'Makan & Minum', accountId: 'acc-gopay', date: clampDay(m2, 14), note: 'Groceries & kuliner akhir pekan'},
    {id: 'tx-m2-4', type: 'expense', amount: 1090000, category: 'Transportasi', accountId: 'acc-ovo', date: clampDay(m2, 11), note: 'KRL, MRT, & ojek online'},
    {id: 'tx-m2-5', type: 'expense', amount: 2490000, category: 'Tagihan', accountId: 'acc-bca', date: clampDay(m2, 4), note: 'Listrik, internet, & iuran lingkungan'},
    {id: 'tx-m2-6', type: 'expense', amount: 1950000, category: 'Belanja', accountId: 'acc-bca', date: clampDay(m2, 22), note: 'Perlengkapan rumah & sepatu olahraga'},
    {id: 'tx-m2-7', type: 'expense', amount: 1120000, category: 'Hiburan', accountId: 'acc-cc', date: clampDay(m2, 19), note: 'Konser musik & makan malam'},
    {id: 'tx-m2-8', type: 'expense', amount: 4000000, category: 'Investasi', accountId: 'acc-mandiri', date: clampDay(m2, 27), note: 'Pembelian emas logam mulia'},

    // --- Bulan 4 (2 bulan lalu) ---
    {id: 'tx-m3-1', type: 'income', amount: 18500000, category: 'Gaji', accountId: 'acc-bca', date: clampDay(m3, 25), note: 'Gaji Bulanan PT Nusantara Digital'},
    {id: 'tx-m3-2', type: 'income', amount: 1800000, category: 'Lainnya', accountId: 'acc-bca', date: clampDay(m3, 8), note: 'Cashback & kupon SBR014'},
    {id: 'tx-m3-3', type: 'expense', amount: 3150000, category: 'Makan & Minum', accountId: 'acc-gopay', date: clampDay(m3, 18), note: 'Katering sehat & kopi'},
    {id: 'tx-m3-4', type: 'expense', amount: 1350000, category: 'Transportasi', accountId: 'acc-ovo', date: clampDay(m3, 12), note: 'Servis ringan motor & BBM'},
    {id: 'tx-m3-5', type: 'expense', amount: 2560000, category: 'Tagihan', accountId: 'acc-bca', date: clampDay(m3, 5), note: 'PLN, WiFi, & asuransi kesehatan'},
    {id: 'tx-m3-6', type: 'expense', amount: 2800000, category: 'Belanja', accountId: 'acc-cc', date: clampDay(m3, 20), note: 'Promo belanja kebutuhan dapur'},
    {id: 'tx-m3-7', type: 'expense', amount: 940000, category: 'Hiburan', accountId: 'acc-gopay', date: clampDay(m3, 26), note: 'Staycation singkat & langganan'},
    {id: 'tx-m3-8', type: 'expense', amount: 3200000, category: 'Investasi', accountId: 'acc-mandiri', date: clampDay(m3, 28), note: 'Top up Reksa Dana saham'},

    // --- Bulan 5 (Bulan Lalu / m4) ---
    {id: 'tx-m4-1', type: 'income', amount: 19200000, category: 'Gaji', accountId: 'acc-bca', date: clampDay(m4, 25), note: 'Gaji Bulanan PT Nusantara Digital'},
    {id: 'tx-m4-2', type: 'income', amount: 2800000, category: 'Freelance', accountId: 'acc-mandiri', date: clampDay(m4, 15), note: 'Audit UX landing page fintech'},
    {id: 'tx-m4-3', type: 'expense', amount: 2850000, category: 'Makan & Minum', accountId: 'acc-gopay', date: clampDay(m4, 19), note: 'Belanja sayur & makan di luar'},
    {id: 'tx-m4-4', type: 'expense', amount: 1240000, category: 'Transportasi', accountId: 'acc-ovo', date: clampDay(m4, 10), note: 'GoRide, tol, & bensin'},
    {id: 'tx-m4-5', type: 'expense', amount: 2580000, category: 'Tagihan', accountId: 'acc-bca', date: clampDay(m4, 5), note: 'Listrik, internet, & air bulanan'},
    {id: 'tx-m4-6', type: 'expense', amount: 1750000, category: 'Belanja', accountId: 'acc-cc', date: clampDay(m4, 17), note: 'Keperluan rumah tangga & buku'},
    {id: 'tx-m4-7', type: 'expense', amount: 890000, category: 'Hiburan', accountId: 'acc-gopay', date: clampDay(m4, 22), note: 'Netflix, Spotify, & nongkrong'},
    {id: 'tx-m4-8', type: 'expense', amount: 650000, category: 'Kesehatan', accountId: 'acc-cash', date: clampDay(m4, 12), note: 'Gym bulanan & suplemen'},
    {id: 'tx-m4-9', type: 'expense', amount: 2500000, category: 'Investasi', accountId: 'acc-mandiri', date: clampDay(m4, 26), note: 'Akumulasi saham TLKM'},
    {id: 'tx-m4-10', type: 'transfer', amount: 1800000, category: 'Transfer', accountId: 'acc-bca', toAccountId: 'acc-cc', date: clampDay(m4, 27), note: 'Pelunasan tagihan kartu kredit'},

    // --- Bulan 6 (Bulan Ini / m5) ---
    {id: 'tx-m5-1', type: 'income', amount: 19200000, category: 'Gaji', accountId: 'acc-bca', date: clampDay(m5, 1), note: 'Gaji Bulanan PT Nusantara Digital'},
    {id: 'tx-m5-2', type: 'income', amount: 6500000, category: 'Bonus', accountId: 'acc-mandiri', date: clampDay(m5, 5), note: 'Bonus kinerja akhir tahun'},
    {id: 'tx-m5-3', type: 'income', amount: 950000, category: 'Dividen', accountId: 'acc-mandiri', date: clampDay(m5, 11), note: 'Kupon obligasi ritel SBR014'},
    {id: 'tx-m5-4', type: 'expense', amount: 2450000, category: 'Tagihan', accountId: 'acc-bca', date: clampDay(m5, 3), note: 'PLN pascabayar, IndiHome, & BPJS'},
    {id: 'tx-m5-5', type: 'expense', amount: 1380000, category: 'Makan & Minum', accountId: 'acc-gopay', date: clampDay(m5, 6), note: 'Belanja mingguan Superindo & kopi'},
    {id: 'tx-m5-6', type: 'expense', amount: 920000, category: 'Transportasi', accountId: 'acc-ovo', date: clampDay(m5, 8), note: 'Isi bensin Pertamax & MRT'},
    {id: 'tx-m5-7', type: 'expense', amount: 1450000, category: 'Belanja', accountId: 'acc-cc', date: clampDay(m5, 10), note: 'Kemeja kerja & hadiah ulang tahun'},
    {id: 'tx-m5-8', type: 'expense', amount: 420000, category: 'Hiburan', accountId: 'acc-gopay', date: clampDay(m5, 12), note: 'Langganan Spotify, Netflix, & bioskop'},
    {id: 'tx-m5-9', type: 'expense', amount: 880000, category: 'Kesehatan', accountId: 'acc-bca', date: clampDay(m5, 14), note: 'Pemeriksaan lab rutin & vitamin'},
    {id: 'tx-m5-10', type: 'expense', amount: 1290000, category: 'Makan & Minum', accountId: 'acc-cash', date: clampDay(m5, 15), note: 'Makan siang kantor & makan malam keluarga'},
    {id: 'tx-m5-11', type: 'expense', amount: 1180000, category: 'Belanja', accountId: 'acc-bca', date: clampDay(m5, 17), note: 'Elektronik meja kerja & aksesoris'},
    {id: 'tx-m5-12', type: 'expense', amount: 380000, category: 'Transportasi', accountId: 'acc-ovo', date: clampDay(m5, 18), note: 'GoCar & parkir bandara'},
    {id: 'tx-m5-13', type: 'expense', amount: 780000, category: 'Hiburan', accountId: 'acc-cc', date: clampDay(m5, 19), note: 'Makan akhir pekan & tiket pameran'},
    {id: 'tx-m5-14', type: 'expense', amount: 3000000, category: 'Investasi', accountId: 'acc-mandiri', date: clampDay(m5, 20), note: 'Top up Reksa Dana Pasar Uang'},
    {id: 'tx-m5-15', type: 'transfer', amount: 1500000, category: 'Transfer', accountId: 'acc-bca', toAccountId: 'acc-gopay', date: clampDay(m5, 21), note: 'Isi saldo GoPay harian'},
    {id: 'tx-m5-16', type: 'expense', amount: 465000, category: 'Makan & Minum', accountId: 'acc-gopay', date: clampDay(m5, 22), note: 'Kopi Kenangan & makan siang tim'},
    {id: 'tx-m5-17', type: 'expense', amount: 410000, category: 'Lainnya', accountId: 'acc-cash', date: clampDay(m5, 22), note: 'Donasi & keperluan keluarga'},
  ];

  const transactions: Transaction[] = rawTransactions.map((tx, idx) => ({
    ...tx,
    createdAt: nowTs - (rawTransactions.length - idx) * 3600000,
  }));

  const targetFuture = new Date();
  targetFuture.setMonth(targetFuture.getMonth() + 8);
  const targetShort = new Date();
  targetShort.setMonth(targetShort.getMonth() + 4);
  const targetLong = new Date();
  targetLong.setMonth(targetLong.getMonth() + 14);

  return {
    theme: 'light',
    privacyMode: false,
    accounts: [
      {id: 'acc-bca', name: 'BCA Tahapan', provider: 'Bank Central Asia', type: 'bank', initialBalance: 12500000, lastFour: '4821'},
      {id: 'acc-mandiri', name: 'Mandiri Tabungan', provider: 'Bank Mandiri', type: 'bank', initialBalance: 42500000, lastFour: '9014'},
      {id: 'acc-gopay', name: 'GoPay', provider: 'GoTo Financial', type: 'ewallet', initialBalance: 21500000},
      {id: 'acc-ovo', name: 'OVO Cash', provider: 'OVO', type: 'ewallet', initialBalance: 9400000},
      {id: 'acc-cash', name: 'Uang Tunai', provider: 'Dompet Pribadi', type: 'cash', initialBalance: 4650000},
      {id: 'acc-cc', name: 'Kartu Kredit BCA', provider: 'Bank Central Asia', type: 'debt', initialBalance: 1200000, lastFour: '7732'},
    ],
    transactions,
    budgets: [
      {category: 'Makan & Minum', limit: 3500000}, // Current ~3.135.000 (~89.6% -> Kuning)
      {category: 'Belanja', limit: 2200000},       // Current ~2.630.000 (~119.5% -> Merah)
      {category: 'Tagihan', limit: 2800000},       // Current ~2.450.000 (~87.5% -> Kuning)
      {category: 'Transportasi', limit: 1800000},  // Current ~1.300.000 (~72.2% -> Hijau)
      {category: 'Hiburan', limit: 1500000},       // Current ~1.200.000 (~80.0% -> Kuning)
      {category: 'Kesehatan', limit: 1500000},     // Current ~880.000 (~58.7% -> Hijau)
      {category: 'Lainnya', limit: 1000000},       // Current ~410.000 (~41.0% -> Hijau)
    ],
    savingsGoals: [
      {
        id: 'goal-1',
        name: 'Dana Darurat',
        targetAmount: 90000000,
        currentAmount: 64500000,
        targetDate: toDateKey(targetFuture),
        note: 'Target 6x pengeluaran rutin bulanan',
      },
      {
        id: 'goal-2',
        name: 'Liburan ke Jepang',
        targetAmount: 35000000,
        currentAmount: 21800000,
        targetDate: toDateKey(targetLong),
        note: 'Tiket pesawat, hotel, & JR Pass 8 hari',
      },
      {
        id: 'goal-3',
        name: 'Beli Laptop Kerja Baru',
        targetAmount: 22000000,
        currentAmount: 16500000,
        targetDate: toDateKey(targetShort),
        note: 'Upgrade perangkat kerja untuk proyek freelance',
      },
    ],
    investments: [
      {
        id: 'inv-1',
        name: 'Bank Central Asia Tbk',
        ticker: 'BBCA',
        category: 'Saham',
        units: 25,
        unitLabel: 'lot',
        unitMultiplier: 100,
        avgBuyPrice: 9150,
        currentPrice: 10250,
        notes: 'Core holding perbankan blue chip',
      },
      {
        id: 'inv-2',
        name: 'Telkom Indonesia Tbk',
        ticker: 'TLKM',
        category: 'Saham',
        units: 30,
        unitLabel: 'lot',
        unitMultiplier: 100,
        avgBuyPrice: 3420,
        currentPrice: 2980,
        notes: 'Dividen rutin tahunan',
      },
      {
        id: 'inv-3',
        name: 'Sucorinvest Money Market Fund',
        ticker: 'SMMF',
        category: 'Reksa Dana',
        units: 18500,
        unitLabel: 'unit',
        unitMultiplier: 1,
        avgBuyPrice: 1720,
        currentPrice: 1845,
        notes: 'Penempatan dana cadangan likuid',
      },
      {
        id: 'inv-4',
        name: 'Bitcoin',
        ticker: 'BTC',
        category: 'Kripto',
        units: 0.015,
        unitLabel: 'koin',
        unitMultiplier: 1,
        avgBuyPrice: 980000000,
        currentPrice: 1485000000,
        notes: 'Alokasi aset berisiko terukur',
      },
      {
        id: 'inv-5',
        name: 'Emas Antam Logam Mulia',
        ticker: 'ANTM-LM',
        category: 'Emas',
        units: 18,
        unitLabel: 'gram',
        unitMultiplier: 1,
        avgBuyPrice: 1185000,
        currentPrice: 1520000,
        notes: 'Lindung nilai inflasi jangka panjang',
      },
      {
        id: 'inv-6',
        name: 'Savings Bond Ritel SBR014',
        ticker: 'SBR014',
        category: 'Deposito/SBN',
        units: 40,
        unitLabel: 'unit',
        unitMultiplier: 1,
        avgBuyPrice: 1000000,
        currentPrice: 1000000,
        notes: 'Kupon floating with floor dibayar tiap bulan',
      },
    ],
  };
}
