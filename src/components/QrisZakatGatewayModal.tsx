import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import jsPDF from 'jspdf';
import {
  QrCode,
  Building2,
  Store,
  ShieldCheck,
  X,
  Check,
  Copy,
  Clock,
  Wallet,
  CreditCard,
  History,
  Download,
  FileSpreadsheet,
  Search,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  HeartHandshake,
  ReceiptText,
  RefreshCw
} from 'lucide-react';
import { MOSQUE_LIST, UMKM_LIST } from '../data/mockData';
import { useI18n } from '../context/I18nContext';

export type QuickPayMode = 'mosque' | 'merchant';
export type PaymentChannel = 'qris' | 'bsi_va' | 'muamalat_va' | 'wallet';

export interface QrisGatewayTransaction {
  id: string;
  refNo: string;
  mode: QuickPayMode;
  recipientId: string;
  recipientName: string;
  recipientMeta: string;
  akad: string;
  baseAmount: number;
  infaqSplitAmount: number;
  totalAmount: number;
  channel: PaymentChannel;
  payerName: string;
  payerPhone: string;
  note: string;
  timestamp: string;
  status: 'Settled';
  qrisPayload: string;
}

export interface QrisGatewayPreset {
  mode?: QuickPayMode;
  merchantId?: string;
  mosqueId?: string;
  akad?: string;
  amount?: number;
  note?: string;
}

interface QrisZakatGatewayModalProps {
  isOpen: boolean;
  onClose: () => void;
  preset?: QrisGatewayPreset | null;
}

const LEDGER_STORAGE_KEY = 'abdicity_qris_gateway_ledger_v1';
const INFAQ_HISTORY_KEY = 'abdicity_infaq_history';

const MOSQUE_AKADS = [
  'Infaq Masjid',
  'Zakat Maal',
  'Zakat Penghasilan',
  'Zakat Fitrah',
  'Wakaf Produktif'
];

const MERCHANT_AKADS = [
  'Pembayaran Produk Halal',
  'Pelunasan Order Grosir',
  'Bagi Hasil Syirkah',
  'Fee Pendampingan Syariah'
];

const MOSQUE_PRESETS = [25000, 50000, 100000, 250000, 500000, 1000000];
const MERCHANT_PRESETS = [28000, 65000, 175000, 245000, 500000, 1500000];

const ROUNDUP_OPTIONS = [2500, 5000, 10000];

const INITIAL_LEDGER: QrisGatewayTransaction[] = [
  {
    id: 'qg-101',
    refNo: 'QRS-ABDC-408219',
    mode: 'mosque',
    recipientId: MOSQUE_LIST[0].id,
    recipientName: MOSQUE_LIST[0].name,
    recipientMeta: MOSQUE_LIST[0].city,
    akad: 'Zakat Penghasilan',
    baseAmount: 375000,
    infaqSplitAmount: 0,
    totalAmount: 375000,
    channel: 'qris',
    payerName: 'Ahmad Fauzi',
    payerPhone: '081234567890',
    note: 'Zakat profesi bulanan',
    timestamp: '2026-12-24 08:15',
    status: 'Settled',
    qrisPayload: '00020101021226680016ID.CO.ABDICITY.ZIS011893600451000000010152048398530336054063750005802ID'
  },
  {
    id: 'qg-102',
    refNo: 'STL-ABDC-392104',
    mode: 'merchant',
    recipientId: UMKM_LIST[0].id,
    recipientName: UMKM_LIST[0].name,
    recipientMeta: UMKM_LIST[0].halalCertNumber || 'Terverifikasi Syariah',
    akad: 'Pembayaran Produk Halal',
    baseAmount: 56000,
    infaqSplitAmount: 4000,
    totalAmount: 60000,
    channel: 'qris',
    payerName: 'Siti Rahma',
    payerPhone: '081398765432',
    note: '2x Paket Ayam Penyet Sambal Hijau',
    timestamp: '2026-12-23 12:42',
    status: 'Settled',
    qrisPayload: '00020101021226680016ID.CO.ABDICITY.UMK01189360045100000002015204581253033605405600005802ID'
  }
];

function buildQrisPayload(
  mode: QuickPayMode,
  recipientId: string,
  recipientName: string,
  amount: number,
  refNo: string
): string {
  const merchantTag = mode === 'mosque' ? 'ZIS' : 'UMK';
  const cleanName = recipientName
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, '')
    .slice(0, 22)
    .trim();
  const safeId = recipientId.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().padStart(4, '0');
  const amtStr = Math.max(0, Math.round(amount)).toString();
  const checksum = refNo
    .split('')
    .reduce((acc, ch, i) => (acc + ch.charCodeAt(0) * (i + 7)) % 65535, 0)
    .toString(16)
    .toUpperCase()
    .padStart(4, '0');

  return `00020101021226580016ID.CO.ABDICITY.${merchantTag}0114ABDC${safeId}${refNo.slice(-6)}5204${
    mode === 'mosque' ? '8398' : '5812'
  }530336054${amtStr.length.toString().padStart(2, '0')}${amtStr}5802ID59${cleanName.length
    .toString()
    .padStart(2, '0')}${cleanName}62${(refNo.length + 4).toString().padStart(2, '0')}05${refNo.length
    .toString()
    .padStart(2, '0')}${refNo}6304${checksum}`;
}

function generateQrMatrix(seed: string, size = 25): boolean[][] {
  const matrix: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const reserved: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const placeFinder = (rowOffset: number, colOffset: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const nr = rowOffset + r;
        const nc = colOffset + c;
        if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
        reserved[nr][nc] = true;
        if (r === -1 || r === 7 || c === -1 || c === 7) {
          matrix[nr][nc] = false;
        } else if (
          r === 0 ||
          r === 6 ||
          c === 0 ||
          c === 6 ||
          (r >= 2 && r <= 4 && c >= 2 && c <= 4)
        ) {
          matrix[nr][nc] = true;
        } else {
          matrix[nr][nc] = false;
        }
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  // Alignment pattern near bottom-right
  const ar = size - 9;
  const ac = size - 9;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      reserved[ar + r][ac + c] = true;
      matrix[ar + r][ac + c] =
        r === 0 || r === 4 || c === 0 || c === 4 || (r === 2 && c === 2);
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    if (!reserved[6][i]) {
      matrix[6][i] = i % 2 === 0;
      reserved[6][i] = true;
    }
    if (!reserved[i][6]) {
      matrix[i][6] = i % 2 === 0;
      reserved[i][6] = true;
    }
  }

  // Deterministic PRNG seeded by payload
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }

  const nextBit = () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return (h >>> 0) % 2 === 1;
  };

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!reserved[r][c]) {
        matrix[r][c] = nextBit();
      }
    }
  }

  return matrix;
}

const DeterministicQrSvg: React.FC<{ payload: string; sizePx?: number }> = ({
  payload,
  sizePx = 192
}) => {
  const matrix = useMemo(() => generateQrMatrix(payload, 25), [payload]);
  const cells = matrix.length;
  const quietZone = 2;
  const viewBoxSize = cells + quietZone * 2;

  return (
    <svg
      width={sizePx}
      height={sizePx}
      viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
      role="img"
      aria-label="Dynamic QRIS Code"
      className="block rounded-lg bg-white"
    >
      <rect x={0} y={0} width={viewBoxSize} height={viewBoxSize} fill="#ffffff" />
      {matrix.map((row, r) =>
        row.map((filled, c) =>
          filled ? (
            <rect
              key={`${r}-${c}`}
              x={c + quietZone}
              y={r + quietZone}
              width={0.96}
              height={0.96}
              rx={0.12}
              fill="#064e3b"
            />
          ) : null
        )
      )}
      <rect
        x={viewBoxSize / 2 - 2.6}
        y={viewBoxSize / 2 - 2.6}
        width={5.2}
        height={5.2}
        rx={0.8}
        fill="#ffffff"
        stroke="#064e3b"
        strokeWidth={0.35}
      />
      <text
        x={viewBoxSize / 2}
        y={viewBoxSize / 2 + 0.7}
        textAnchor="middle"
        fontSize={1.75}
        fontWeight={800}
        fill="#064e3b"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        4B
      </text>
    </svg>
  );
};

export const QrisZakatGatewayModal: React.FC<QrisZakatGatewayModalProps> = ({
  isOpen,
  onClose,
  preset
}) => {
  const { t, locale } = useI18n();

  const [activeTab, setActiveTab] = useState<'pay' | 'ledger'>('pay');
  const [step, setStep] = useState<'configure' | 'gateway' | 'processing' | 'receipt'>('configure');
  const [mode, setMode] = useState<QuickPayMode>('mosque');
  const [selectedMosqueId, setSelectedMosqueId] = useState<string>(MOSQUE_LIST[0].id);
  const [selectedMerchantId, setSelectedMerchantId] = useState<string>(UMKM_LIST[0].id);
  const [akad, setAkad] = useState<string>(MOSQUE_AKADS[0]);
  const [selectedAmount, setSelectedAmount] = useState<number>(100000);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [enableInfaqSplit, setEnableInfaqSplit] = useState<boolean>(true);
  const [infaqSplitAmount, setInfaqSplitAmount] = useState<number>(5000);
  const [payerName, setPayerName] = useState<string>('Hamba Allah');
  const [payerPhone, setPayerPhone] = useState<string>('081234567890');
  const [note, setNote] = useState<string>('');
  const [channel, setChannel] = useState<PaymentChannel>('qris');

  // Gateway runtime state
  const [currentRefNo, setCurrentRefNo] = useState<string>('');
  const [timeLeft, setTimeLeft] = useState<number>(899);
  const [processingStage, setProcessingStage] = useState<number>(0);
  const [simError, setSimError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<QrisGatewayTransaction | null>(null);

  // Ledger state
  const [ledger, setLedger] = useState<QrisGatewayTransaction[]>(() => {
    try {
      const saved = localStorage.getItem(LEDGER_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // fall through
    }
    return INITIAL_LEDGER;
  });
  const [ledgerFilter, setLedgerFilter] = useState<'all' | QuickPayMode>('all');
  const [ledgerSearch, setLedgerSearch] = useState<string>('');

  // Persist ledger
  useEffect(() => {
    try {
      localStorage.setItem(LEDGER_STORAGE_KEY, JSON.stringify(ledger));
    } catch {
      // ignore storage quota errors
    }
  }, [ledger]);

  // Apply preset whenever modal opens
  useEffect(() => {
    if (!isOpen) return;
    setActiveTab('pay');
    setStep('configure');
    setSimError(null);
    setProcessingStage(0);

    const nextMode = preset?.mode ?? 'mosque';
    setMode(nextMode);

    if (preset?.mosqueId && MOSQUE_LIST.some((m) => m.id === preset.mosqueId)) {
      setSelectedMosqueId(preset.mosqueId);
    }
    if (preset?.merchantId && UMKM_LIST.some((u) => u.id === preset.merchantId)) {
      setSelectedMerchantId(preset.merchantId);
    }

    if (preset?.akad) {
      setAkad(preset.akad);
    } else {
      setAkad(nextMode === 'mosque' ? MOSQUE_AKADS[0] : MERCHANT_AKADS[0]);
    }

    if (preset?.amount && preset.amount > 0) {
      const presetList = nextMode === 'mosque' ? MOSQUE_PRESETS : MERCHANT_PRESETS;
      if (presetList.includes(preset.amount)) {
        setSelectedAmount(preset.amount);
        setCustomAmount('');
      } else {
        setSelectedAmount(preset.amount);
        setCustomAmount(String(preset.amount));
      }
    } else {
      setSelectedAmount(nextMode === 'mosque' ? 100000 : 175000);
      setCustomAmount('');
    }

    setNote(preset?.note ?? '');
  }, [isOpen, preset]);

  // Countdown timer in gateway step
  useEffect(() => {
    if (!isOpen || step !== 'gateway' || timeLeft <= 0) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isOpen, step, timeLeft]);

  const selectedMosque = useMemo(
    () => MOSQUE_LIST.find((m) => m.id === selectedMosqueId) || MOSQUE_LIST[0],
    [selectedMosqueId]
  );

  const selectedMerchant = useMemo(
    () => UMKM_LIST.find((u) => u.id === selectedMerchantId) || UMKM_LIST[0],
    [selectedMerchantId]
  );

  const baseAmount = useMemo(() => {
    const parsed = Number(customAmount.replace(/\D/g, ''));
    if (customAmount.trim() !== '' && !Number.isNaN(parsed) && parsed > 0) {
      return parsed;
    }
    return selectedAmount;
  }, [customAmount, selectedAmount]);

  const effectiveInfaqSplit = mode === 'merchant' && enableInfaqSplit ? infaqSplitAmount : 0;
  const totalAmount = baseAmount + effectiveInfaqSplit;

  const activeRecipientId = mode === 'mosque' ? selectedMosque.id : selectedMerchant.id;
  const activeRecipientName = mode === 'mosque' ? selectedMosque.name : selectedMerchant.name;
  const activeRecipientMeta =
    mode === 'mosque'
      ? `${selectedMosque.city} · ${selectedMosque.address}`
      : `${selectedMerchant.halalCertNumber ? `Halal ${selectedMerchant.halalCertNumber}` : 'Terverifikasi Syariah'} · ${selectedMerchant.mosqueAffiliation}`;

  const refNoForDisplay =
    currentRefNo || `${mode === 'mosque' ? 'QRS' : 'STL'}-ABDC-${Date.now().toString().slice(-6)}`;

  const qrisPayload = useMemo(
    () =>
      buildQrisPayload(
        mode,
        activeRecipientId,
        activeRecipientName,
        totalAmount,
        refNoForDisplay
      ),
    [mode, activeRecipientId, activeRecipientName, totalAmount, refNoForDisplay]
  );

  const vaNumber = useMemo(() => {
    const prefix = channel === 'bsi_va' ? '99281' : '11002';
    const tail = payerPhone.replace(/\D/g, '').slice(-8).padStart(8, '8');
    return `${prefix}${tail}`;
  }, [channel, payerPhone]);

  const ledgerStats = useMemo(() => {
    let mosqueTotal = 0;
    let merchantTotal = 0;
    let splitTotal = 0;
    ledger.forEach((tx) => {
      if (tx.mode === 'mosque') mosqueTotal += tx.totalAmount;
      else merchantTotal += tx.baseAmount;
      splitTotal += tx.infaqSplitAmount;
    });
    return { mosqueTotal, merchantTotal, splitTotal };
  }, [ledger]);

  const filteredLedger = useMemo(() => {
    const q = ledgerSearch.trim().toLowerCase();
    return ledger.filter((tx) => {
      if (ledgerFilter !== 'all' && tx.mode !== ledgerFilter) return false;
      if (!q) return true;
      return (
        tx.recipientName.toLowerCase().includes(q) ||
        tx.refNo.toLowerCase().includes(q) ||
        tx.akad.toLowerCase().includes(q) ||
        tx.payerName.toLowerCase().includes(q)
      );
    });
  }, [ledger, ledgerFilter, ledgerSearch]);

  const copyText = (value: string, key: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleModeSwitch = (nextMode: QuickPayMode) => {
    setMode(nextMode);
    setAkad(nextMode === 'mosque' ? MOSQUE_AKADS[0] : MERCHANT_AKADS[0]);
    if (!customAmount) {
      setSelectedAmount(nextMode === 'mosque' ? 100000 : 175000);
    }
  };

  const handleProceed = (e: React.FormEvent) => {
    e.preventDefault();
    if (baseAmount < 1000) return;
    const prefix = mode === 'mosque' ? 'QRS' : 'STL';
    setCurrentRefNo(`${prefix}-ABDC-${Date.now().toString().slice(-6)}`);
    setTimeLeft(899);
    setSimError(null);
    setStep('gateway');
  };

  const syncToInfaqHistory = (tx: QrisGatewayTransaction) => {
    const infaqContribution = tx.mode === 'mosque' ? tx.totalAmount : tx.infaqSplitAmount;
    if (infaqContribution <= 0) return;
    try {
      const existingRaw = localStorage.getItem(INFAQ_HISTORY_KEY);
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      const newEntry = {
        id: `tx-${Date.now()}`,
        receiptNo: tx.refNo,
        donorName: tx.payerName,
        donorPhone: tx.payerPhone,
        title:
          tx.mode === 'mosque'
            ? `${tx.akad} — ${tx.recipientName}`
            : `Infaq Split Merchant (${tx.recipientName})`,
        amount: infaqContribution,
        paymentMethod: tx.channel === 'qris' || tx.channel === 'wallet' ? 'qris' : 'bank',
        date: tx.timestamp,
        status: 'Berhasil'
      };
      localStorage.setItem(INFAQ_HISTORY_KEY, JSON.stringify([newEntry, ...existing]));
    } catch {
      // ignore storage errors
    }
  };

  const handleSimulatePayment = (shouldSucceed: boolean) => {
    setSimError(null);
    if (!shouldSucceed) {
      setSimError(
        locale === 'ar'
          ? 'تمت محاكاة فشل العملية أو انتهاء مهلة الدفع. يمكنك إعادة المحاولة.'
          : 'Simulasi gagal diproses atau timeout dari kanal pembayaran. Silakan coba bayar ulang.'
      );
      return;
    }

    setStep('processing');
    setProcessingStage(1);

    window.setTimeout(() => setProcessingStage(2), 550);
    window.setTimeout(() => setProcessingStage(3), 1150);
    window.setTimeout(() => {
      const now = new Date();
      const timestamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
        now.getDate()
      ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;

      const tx: QrisGatewayTransaction = {
        id: `qg-${Date.now()}`,
        refNo: refNoForDisplay,
        mode,
        recipientId: activeRecipientId,
        recipientName: activeRecipientName,
        recipientMeta: activeRecipientMeta,
        akad,
        baseAmount,
        infaqSplitAmount: effectiveInfaqSplit,
        totalAmount,
        channel,
        payerName: payerName.trim() || 'Hamba Allah',
        payerPhone: payerPhone.trim() || '-',
        note: note.trim(),
        timestamp,
        status: 'Settled',
        qrisPayload
      };

      setLedger((prev) => [tx, ...prev]);
      syncToInfaqHistory(tx);
      setReceipt(tx);
      setStep('receipt');
    }, 1650);
  };

  const downloadPdfReceipt = (tx: QrisGatewayTransaction) => {
    const doc = new jsPDF({ unit: 'mm', format: 'a5' });
    doc.setFillColor(6, 78, 59);
    doc.rect(0, 0, 148, 28, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('ABDICity.cloud · QRIS & Zakat Gateway', 12, 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text('Bukti Transaksi & Settlement Syariah Bebas Riba (Simulasi)', 12, 19);

    doc.setTextColor(15, 23, 42);
    let y = 38;
    const row = (label: string, val: string, bold = false) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text(label, 12, y);
      doc.setFont('helvetica', bold ? 'bold' : 'normal');
      doc.setTextColor(15, 23, 42);
      doc.text(val, 136, y, { align: 'right', maxWidth: 82 });
      y += 8;
    };

    row('No. Referensi', tx.refNo, true);
    row('Waktu Settlement', tx.timestamp);
    row('Jenis Transaksi', tx.mode === 'mosque' ? 'Donasi Masjid & Zakat' : 'Settlement Merchant Halal');
    row('Penerima', tx.recipientName, true);
    row('Akad / Peruntukan', tx.akad);
    row('Pembayar / Muzakki', tx.payerName);
    row('Kanal Pembayaran', tx.channel.toUpperCase().replace('_', ' '));
    y += 2;
    doc.setDrawColor(203, 213, 225);
    doc.line(12, y, 136, y);
    y += 8;

    row('Nominal Pokok', `Rp ${tx.baseAmount.toLocaleString('id-ID')}`);
    if (tx.infaqSplitAmount > 0) {
      row('Infaq Split Masjid', `Rp ${tx.infaqSplitAmount.toLocaleString('id-ID')}`);
    }
    row('TOTAL SETTLED', `Rp ${tx.totalAmount.toLocaleString('id-ID')}`, true);

    y += 6;
    doc.setFillColor(236, 253, 245);
    doc.roundedRect(12, y, 124, 18, 2, 2, 'F');
    doc.setFontSize(7.5);
    doc.setTextColor(6, 95, 70);
    doc.text(
      'Status: SETTLED (SIMULASI) — Dokumen ini merupakan bukti simulasi transaksi',
      74,
      y + 7,
      { align: 'center' }
    );
    doc.text('pada ekosistem Bermuamalah ABDICity.cloud 4B Kaffah.', 74, y + 12, {
      align: 'center'
    });

    doc.save(`Bukti_${tx.refNo}.pdf`);
  };

  const exportLedgerCsv = () => {
    if (filteredLedger.length === 0) return;
    const headers = [
      'Ref No',
      'Waktu',
      'Mode',
      'Penerima',
      'Akad',
      'Pokok (Rp)',
      'Infaq Split (Rp)',
      'Total (Rp)',
      'Kanal',
      'Pembayar',
      'Status'
    ];
    const rows = filteredLedger.map((tx) => [
      `"${tx.refNo}"`,
      `"${tx.timestamp}"`,
      `"${tx.mode}"`,
      `"${tx.recipientName.replace(/"/g, '""')}"`,
      `"${tx.akad}"`,
      tx.baseAmount,
      tx.infaqSplitAmount,
      tx.totalAmount,
      `"${tx.channel}"`,
      `"${tx.payerName.replace(/"/g, '""')}"`,
      `"${tx.status}"`
    ]);
    const csv =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const a = document.createElement('a');
    a.href = encodeURI(csv);
    a.download = `QRIS_Zakat_Ledger_ABDICity_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const channelLabel = (ch: PaymentChannel) => {
    if (ch === 'qris') return t('qrisGateway.channelQris');
    if (ch === 'bsi_va') return t('qrisGateway.channelBsi');
    if (ch === 'muamalat_va') return t('qrisGateway.channelMuamalat');
    return t('qrisGateway.channelWallet');
  };

  const formatTimer = (sec: number) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex-shrink-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <QrCode className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
                    {t('qrisGateway.title')}
                  </h2>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {t('qrisGateway.subtitle')}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Primary Tab Switcher */}
            <div className="flex items-center justify-between gap-3 px-5 py-2.5 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 flex-shrink-0">
              <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => setActiveTab('pay')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    activeTab === 'pay'
                      ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>{t('qrisGateway.tabPay')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('ledger')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    activeTab === 'ledger'
                      ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <History className="w-3.5 h-3.5" />
                  <span>{t('qrisGateway.tabLedger')}</span>
                  <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                    ({ledger.length})
                  </span>
                </button>
              </div>
              <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                EMVCo QRIS · 0% Riba
              </span>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5">
              {activeTab === 'pay' && step === 'configure' && (
                <form onSubmit={handleProceed} className="space-y-5">
                  {/* Mode Switch */}
                  <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                    <button
                      type="button"
                      onClick={() => handleModeSwitch('mosque')}
                      className={`py-2.5 px-3 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-2 whitespace-nowrap ${
                        mode === 'mosque'
                          ? 'bg-emerald-800 text-white shadow-xs'
                          : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Building2 className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t('qrisGateway.modeMosque')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleModeSwitch('merchant')}
                      className={`py-2.5 px-3 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-2 whitespace-nowrap ${
                        mode === 'merchant'
                          ? 'bg-emerald-800 text-white shadow-xs'
                          : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Store className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t('qrisGateway.modeMerchant')}</span>
                    </button>
                  </div>

                  {/* Recipient Selector */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {mode === 'mosque'
                          ? t('qrisGateway.selectMosque')
                          : t('qrisGateway.selectMerchant')}
                      </label>
                      {mode === 'mosque' ? (
                        <select
                          value={selectedMosqueId}
                          onChange={(e) => setSelectedMosqueId(e.target.value)}
                          className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        >
                          {MOSQUE_LIST.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name} ({m.city})
                            </option>
                          ))}
                        </select>
                      ) : (
                        <select
                          value={selectedMerchantId}
                          onChange={(e) => setSelectedMerchantId(e.target.value)}
                          className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        >
                          {UMKM_LIST.map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.name} ({u.city})
                            </option>
                          ))}
                        </select>
                      )}
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {activeRecipientMeta}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {t('qrisGateway.akadLabel')}
                      </label>
                      <select
                        value={akad}
                        onChange={(e) => setAkad(e.target.value)}
                        className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      >
                        {(mode === 'mosque' ? MOSQUE_AKADS : MERCHANT_AKADS).map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>{t('qrisGateway.syncNotice')}</span>
                      </p>
                    </div>
                  </div>

                  {/* Amount Selection */}
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {t('qrisGateway.amountLabel')}
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(mode === 'mosque' ? MOSQUE_PRESETS : MERCHANT_PRESETS).map((amt) => {
                        const active = selectedAmount === amt && customAmount.trim() === '';
                        return (
                          <button
                            type="button"
                            key={amt}
                            onClick={() => {
                              setSelectedAmount(amt);
                              setCustomAmount('');
                            }}
                            className={`h-10 rounded-lg border text-xs font-mono font-semibold tabular-nums transition-colors ${
                              active
                                ? 'bg-emerald-800 text-white border-emerald-800'
                                : 'bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-500'
                            }`}
                          >
                            Rp {amt.toLocaleString('id-ID')}
                          </button>
                        );
                      })}
                    </div>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={customAmount}
                      onChange={(e) => setCustomAmount(e.target.value.replace(/\D/g, ''))}
                      placeholder={t('qrisGateway.customAmountPlaceholder')}
                      className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>

                  {/* Auto-Split Mosque Infaq (Merchant Mode Only) */}
                  {mode === 'merchant' && (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 border-y border-slate-200 dark:border-slate-800">
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={enableInfaqSplit}
                          onChange={(e) => setEnableInfaqSplit(e.target.checked)}
                          className="mt-0.5 w-4 h-4 rounded text-emerald-700 focus:ring-emerald-600"
                        />
                        <span>
                          <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                            <HeartHandshake className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                            <span>{t('qrisGateway.roundupLabel')}</span>
                          </span>
                          <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                            {t('qrisGateway.roundupDesc')}
                          </span>
                        </span>
                      </label>
                      {enableInfaqSplit && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          {ROUNDUP_OPTIONS.map((amt) => (
                            <button
                              key={amt}
                              type="button"
                              onClick={() => setInfaqSplitAmount(amt)}
                              className={`px-2.5 py-1.5 rounded-md text-[11px] font-mono tabular-nums font-semibold border transition-colors ${
                                infaqSplitAmount === amt
                                  ? 'bg-emerald-800 text-white border-emerald-800'
                                  : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                              }`}
                            >
                              +{(amt / 1000).toLocaleString('id-ID')}k
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Channel Selection */}
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {t('qrisGateway.channelLabel')}
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {(
                        [
                          { id: 'qris', Icon: QrCode, label: t('qrisGateway.channelQris') },
                          { id: 'bsi_va', Icon: Building2, label: t('qrisGateway.channelBsi') },
                          { id: 'muamalat_va', Icon: CreditCard, label: t('qrisGateway.channelMuamalat') },
                          { id: 'wallet', Icon: Wallet, label: t('qrisGateway.channelWallet') }
                        ] as const
                      ).map(({ id, Icon, label }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setChannel(id)}
                          className={`p-2.5 rounded-lg border text-xs font-semibold flex flex-col items-center gap-1.5 transition-colors ${
                            channel === id
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-700 dark:border-emerald-500 text-emerald-900 dark:text-emerald-200'
                              : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          <span className="truncate max-w-full text-[11px]">{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Payer Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {t('qrisGateway.payerName')}
                      </label>
                      <input
                        type="text"
                        value={payerName}
                        onChange={(e) => setPayerName(e.target.value)}
                        className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {t('qrisGateway.payerPhone')}
                      </label>
                      <input
                        type="tel"
                        value={payerPhone}
                        onChange={(e) => setPayerPhone(e.target.value)}
                        className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {t('qrisGateway.noteLabel')}
                    </label>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder={t('qrisGateway.notePlaceholder')}
                      className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>

                  {/* Summary Bar & Submit */}
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                        {t('qrisGateway.totalPay')}
                        {effectiveInfaqSplit > 0
                          ? ` (incl. infaq Rp ${effectiveInfaqSplit.toLocaleString('id-ID')})`
                          : ''}
                      </span>
                      <span className="text-xl font-bold font-mono tabular-nums text-emerald-800 dark:text-emerald-300">
                        Rp {totalAmount.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <button
                      type="submit"
                      disabled={baseAmount < 1000}
                      className="h-11 px-5 rounded-lg bg-emerald-800 hover:bg-emerald-900 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center justify-center gap-2"
                    >
                      <QrCode className="w-4 h-4 shrink-0" />
                      <span>{t('qrisGateway.proceedBtn')}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 2: LIVE GATEWAY VIEW */}
              {activeTab === 'pay' && step === 'gateway' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setSimError(null);
                        setStep('configure');
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-800 dark:hover:text-emerald-300"
                    >
                      <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                      <span>{t('qrisGateway.backBtn')}</span>
                    </button>
                    <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-amber-700 dark:text-amber-300 font-semibold">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{formatTimer(timeLeft)}</span>
                    </div>
                  </div>

                  {/* Summary Line */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {mode === 'mosque'
                          ? t('qrisGateway.modeMosque')
                          : t('qrisGateway.modeMerchant')}
                        {' · '}
                        {akad}
                        {' · '}
                        <span className="font-mono tabular-nums">{refNoForDisplay}</span>
                      </p>
                      <p className="text-base font-bold text-slate-900 dark:text-slate-100 truncate mt-0.5">
                        {activeRecipientName}
                      </p>
                    </div>
                    <div className="sm:text-end shrink-0">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {channelLabel(channel)}
                      </p>
                      <p className="text-xl font-bold font-mono tabular-nums text-emerald-800 dark:text-emerald-300">
                        Rp {totalAmount.toLocaleString('id-ID')}
                      </p>
                    </div>
                  </div>

                  {/* Channel Body */}
                  {channel === 'qris' && (
                    <div className="flex flex-col items-center gap-3 py-2">
                      <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white shadow-xs">
                        <DeterministicQrSvg payload={qrisPayload} sizePx={196} />
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 text-center max-w-sm">
                        {t('qrisGateway.scanHint')}
                      </p>
                      <div className="w-full max-w-md flex items-center gap-2 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 bg-slate-50 dark:bg-slate-950">
                        <code className="flex-1 text-[11px] font-mono text-slate-600 dark:text-slate-400 truncate">
                          {qrisPayload}
                        </code>
                        <button
                          type="button"
                          onClick={() => copyText(qrisPayload, 'payload')}
                          className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1 whitespace-nowrap shrink-0"
                        >
                          {copiedKey === 'payload' ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>{t('qrisGateway.copied')}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>{t('qrisGateway.copyPayload')}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {(channel === 'bsi_va' || channel === 'muamalat_va') && (
                    <div className="py-4 space-y-3 max-w-md mx-auto">
                      <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {channel === 'bsi_va'
                          ? 'Bank Syariah Indonesia (BSI) Virtual Account'
                          : 'Bank Muamalat Virtual Account'}
                      </p>
                      <div className="flex items-center justify-between gap-3 p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950">
                        <span className="font-mono tabular-nums text-lg font-bold tracking-wider text-slate-900 dark:text-slate-100">
                          {vaNumber}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyText(vaNumber, 'va')}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5"
                        >
                          {copiedKey === 'va' ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span>{t('qrisGateway.copied')}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Salin VA</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {channel === 'wallet' && (
                    <div className="py-4 space-y-2 max-w-md mx-auto border border-slate-200 dark:border-slate-700 rounded-xl p-4 bg-slate-50 dark:bg-slate-950">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-600 dark:text-slate-400">
                          Saldo Baitul Maal ABDICity (Simulasi)
                        </span>
                        <span className="font-mono tabular-nums font-bold text-emerald-800 dark:text-emerald-300">
                          Rp 12.500.000
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200 dark:border-slate-800">
                        <span className="text-slate-600 dark:text-slate-400">Estimasi Sisa Saldo</span>
                        <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                          Rp {Math.max(0, 12500000 - totalAmount).toLocaleString('id-ID')}
                        </span>
                      </div>
                    </div>
                  )}

                  {simError && (
                    <div className="flex items-start gap-2.5 p-3.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-xs text-red-800 dark:text-red-200">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p>{simError}</p>
                        <button
                          type="button"
                          onClick={() => handleSimulatePayment(true)}
                          className="mt-2 inline-flex items-center gap-1 font-semibold underline"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>{t('qrisGateway.retryBtn')}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => handleSimulatePayment(true)}
                      className="flex-1 h-11 px-4 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{t('qrisGateway.simulateSuccess')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSimulatePayment(false)}
                      className="h-11 px-4 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      {t('qrisGateway.simulateFail')}
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: PROCESSING PIPELINE */}
              {activeTab === 'pay' && step === 'processing' && (
                <div className="py-10 max-w-md mx-auto space-y-6">
                  <div className="text-center space-y-2">
                    <Loader2 className="w-9 h-9 text-emerald-700 dark:text-emerald-400 animate-spin mx-auto" />
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {t('qrisGateway.processingTitle')}
                    </h3>
                    <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {refNoForDisplay} · Rp {totalAmount.toLocaleString('id-ID')}
                    </p>
                  </div>
                  <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-5">
                    {[
                      t('qrisGateway.stepValidate'),
                      t('qrisGateway.stepClearing'),
                      t('qrisGateway.stepSettled')
                    ].map((label, idx) => {
                      const done = processingStage >= idx + 1;
                      return (
                        <div key={label} className="flex items-center gap-3 text-xs">
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border ${
                              done
                                ? 'bg-emerald-800 border-emerald-800 text-white'
                                : 'border-slate-300 dark:border-slate-700 text-slate-400'
                            }`}
                          >
                            {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                          </span>
                          <span
                            className={
                              done
                                ? 'font-semibold text-slate-900 dark:text-slate-100'
                                : 'text-slate-500 dark:text-slate-400'
                            }
                          >
                            {label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 4: RECEIPT */}
              {activeTab === 'pay' && step === 'receipt' && receipt && (
                <div className="space-y-5">
                  <div className="flex flex-col items-center text-center gap-2 py-2">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                      {t('qrisGateway.receiptTitle')}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t('qrisGateway.receiptSubtitle')}
                    </p>
                  </div>

                  <div className="border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                    {[
                      { k: 'No. Referensi', v: receipt.refNo, mono: true },
                      { k: 'Waktu', v: receipt.timestamp, mono: true },
                      {
                        k: 'Jenis',
                        v:
                          receipt.mode === 'mosque'
                            ? t('qrisGateway.modeMosque')
                            : t('qrisGateway.modeMerchant')
                      },
                      { k: 'Penerima', v: receipt.recipientName },
                      { k: 'Akad', v: receipt.akad },
                      { k: 'Kanal', v: channelLabel(receipt.channel) },
                      { k: 'Pembayar', v: receipt.payerName },
                      {
                        k: 'Nominal Pokok',
                        v: `Rp ${receipt.baseAmount.toLocaleString('id-ID')}`,
                        mono: true
                      },
                      ...(receipt.infaqSplitAmount > 0
                        ? [
                            {
                              k: 'Infaq Split Masjid',
                              v: `Rp ${receipt.infaqSplitAmount.toLocaleString('id-ID')}`,
                              mono: true
                            }
                          ]
                        : [])
                    ].map((item) => (
                      <div key={item.k} className="flex items-center justify-between gap-4 px-4 py-2.5">
                        <span className="text-slate-500 dark:text-slate-400 shrink-0">{item.k}</span>
                        <span
                          className={`text-slate-900 dark:text-slate-100 font-semibold text-end truncate ${
                            item.mono ? 'font-mono tabular-nums' : ''
                          }`}
                        >
                          {item.v}
                        </span>
                      </div>
                    ))}
                    <div className="flex items-center justify-between gap-4 px-4 py-3 bg-emerald-50/70 dark:bg-emerald-950/35">
                      <span className="font-bold text-slate-900 dark:text-slate-100">
                        {t('qrisGateway.totalPay')}
                      </span>
                      <span className="text-base font-bold font-mono tabular-nums text-emerald-800 dark:text-emerald-300">
                        Rp {receipt.totalAmount.toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => downloadPdfReceipt(receipt)}
                      className="h-10 px-3 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-4 h-4 shrink-0" />
                      <span>{t('qrisGateway.downloadPdf')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          `Bukti ABDICity QRIS & Zakat Gateway\nRef: ${receipt.refNo}\nPenerima: ${receipt.recipientName}\nAkad: ${receipt.akad}\nTotal: Rp ${receipt.totalAmount.toLocaleString('id-ID')}\nWaktu: ${receipt.timestamp}`,
                          'receipt'
                        )
                      }
                      className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5"
                    >
                      {copiedKey === 'receipt' ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-600" />
                          <span>{t('qrisGateway.copied')}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>{t('qrisGateway.copyReceipt')}</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStep('configure');
                        setSimError(null);
                      }}
                      className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5"
                    >
                      <ReceiptText className="w-4 h-4" />
                      <span>{t('qrisGateway.newTx')}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* LEDGER TAB */}
              {activeTab === 'ledger' && (
                <div className="space-y-5">
                  {/* KPI Strip */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                    <div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                        {t('qrisGateway.ledgerMosqueTotal')}
                      </span>
                      <span className="text-base font-bold font-mono tabular-nums text-emerald-800 dark:text-emerald-300">
                        Rp {ledgerStats.mosqueTotal.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                        {t('qrisGateway.ledgerMerchantTotal')}
                      </span>
                      <span className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        Rp {ledgerStats.merchantTotal.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                        {t('qrisGateway.ledgerSplitTotal')}
                      </span>
                      <span className="text-base font-bold font-mono tabular-nums text-amber-700 dark:text-amber-300">
                        Rp {ledgerStats.splitTotal.toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>

                  {/* Filter & Search Toolbar */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={ledgerSearch}
                        onChange={(e) => setLedgerSearch(e.target.value)}
                        placeholder={t('qrisGateway.searchPlaceholder')}
                        className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 ps-9 pe-3 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                    </div>
                    <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg shrink-0">
                      {(
                        [
                          { id: 'all', label: t('qrisGateway.filterAll') },
                          { id: 'mosque', label: t('qrisGateway.filterMosque') },
                          { id: 'merchant', label: t('qrisGateway.filterMerchant') }
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setLedgerFilter(f.id)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap transition-colors ${
                            ledgerFilter === f.id
                              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={exportLedgerCsv}
                      className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <span>{t('qrisGateway.exportCsv')}</span>
                    </button>
                  </div>

                  {/* Transactions Table */}
                  {filteredLedger.length === 0 ? (
                    <div className="py-10 text-center border border-dashed border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-500 dark:text-slate-400">
                      {t('qrisGateway.emptyLedger')}
                    </div>
                  ) : (
                    <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                            <tr>
                              <th className="py-2.5 px-3 text-start font-semibold">Ref & Penerima</th>
                              <th className="py-2.5 px-3 text-start font-semibold hidden sm:table-cell">
                                Akad
                              </th>
                              <th className="py-2.5 px-3 text-end font-semibold">Total</th>
                              <th className="py-2.5 px-3 text-end font-semibold">PDF</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                            {filteredLedger.map((tx) => (
                              <tr
                                key={tx.id}
                                className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                              >
                                <td className="py-2.5 px-3">
                                  <p className="font-semibold text-slate-900 dark:text-slate-100 truncate max-w-[210px]">
                                    {tx.recipientName}
                                  </p>
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                                    {tx.refNo} · {tx.timestamp}
                                  </p>
                                </td>
                                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 hidden sm:table-cell">
                                  <span>{tx.akad}</span>
                                  {tx.infaqSplitAmount > 0 && (
                                    <span className="block text-[11px] text-emerald-700 dark:text-emerald-400 font-mono tabular-nums">
                                      +Infaq Rp {tx.infaqSplitAmount.toLocaleString('id-ID')}
                                    </span>
                                  )}
                                </td>
                                <td className="py-2.5 px-3 text-end font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                                  Rp {tx.totalAmount.toLocaleString('id-ID')}
                                </td>
                                <td className="py-2.5 px-3 text-end">
                                  <button
                                    type="button"
                                    onClick={() => downloadPdfReceipt(tx)}
                                    title={t('qrisGateway.downloadPdf')}
                                    className="p-1.5 rounded-md text-slate-500 hover:text-emerald-800 dark:text-slate-400 dark:hover:text-emerald-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                                  >
                                    <Download className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
