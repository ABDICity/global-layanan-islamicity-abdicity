import React, { useEffect, useMemo, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Building2,
  Check,
  Download,
  FileText,
  HeartHandshake,
  Pause,
  Play,
  RefreshCw,
  Server,
  ShieldCheck
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { GCPTelemetryData, PillarType } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useI18n } from '../context/I18nContext';
import { SdgCarbonZiswafChart, buildMonthlyCarbonZiswafSeries } from './SdgCarbonZiswafChart';
import { EsgGoalProgressTracker } from './EsgGoalProgressTracker';
import { exportSdgEsgAuditPdf } from '../utils/sdgPdfReport';

interface SdgEsgMetricsDashboardProps {
  telemetry: GCPTelemetryData | null;
  onRefreshTelemetry: () => void;
  onNavigatePillar: (pillar: PillarType) => void;
  onOpenFramework: () => void;
}

type TimeRange = '1h' | '24h' | '7d' | '30d';
type RegionScope = 'national' | 'sekayu' | 'jabodetabek' | '3t';
type FocusedDomain = 'all' | 'sdg9' | 'sdg11' | 'sdg1_8' | 'sdg4';

interface TelemetryPoint {
  label: string;
  pue: number;
  carbonSavedKg: number;
  autoScaleSavingsPct: number;
  waterSavedKl: number;
  solarKwh: number;
  dakwahCompletionPct: number;
  lowBitrateLearners: number;
}

interface LedgerActivityItem {
  id: string;
  sdgCode: string;
  domain: Exclude<FocusedDomain, 'all'>;
  titleId: string;
  titleAr: string;
  metricValue: string;
  timestamp: string;
  verifiedBy: string;
}

const REGION_FACTORS: Record<
  RegionScope,
  {
    labelId: string;
    labelAr: string;
    mosques: number;
    pueBase: number;
    lowBandwidthPct: number;
    ziswafBillionIdr: number;
    umkmBillionIdr: number;
    umkmCount: number;
    waterSavedKl: number;
    solarKwp: number;
    responseMin: number;
    literacyCompletion: number;
    activeLearners: number;
  }
> = {
  national: {
    labelId: 'Nasional (Seluruh Simpul)',
    labelAr: 'وطني (جميع المراكز)',
    mosques: 342,
    pueBase: 1.14,
    lowBandwidthPct: 98.4,
    ziswafBillionIdr: 4.82,
    umkmBillionIdr: 2.19,
    umkmCount: 1480,
    waterSavedKl: 418.5,
    solarKwp: 126,
    responseMin: 8.4,
    literacyCompletion: 84.6,
    activeLearners: 62400
  },
  sekayu: {
    labelId: 'Sekayu & Musi Banyuasin',
    labelAr: 'سيكايو وموسي بانيواسين',
    mosques: 48,
    pueBase: 1.12,
    lowBandwidthPct: 97.9,
    ziswafBillionIdr: 0.74,
    umkmBillionIdr: 0.41,
    umkmCount: 215,
    waterSavedKl: 64.2,
    solarKwp: 24,
    responseMin: 7.2,
    literacyCompletion: 86.1,
    activeLearners: 9850
  },
  jabodetabek: {
    labelId: 'Jabodetabek Smart Cluster',
    labelAr: 'تجمع جابوديتابك الذكي',
    mosques: 168,
    pueBase: 1.15,
    lowBandwidthPct: 99.6,
    ziswafBillionIdr: 2.95,
    umkmBillionIdr: 1.32,
    umkmCount: 790,
    waterSavedKl: 231.0,
    solarKwp: 68,
    responseMin: 6.8,
    literacyCompletion: 85.4,
    activeLearners: 34200
  },
  '3t': {
    labelId: 'Kawasan 3T (Offline-Sync)',
    labelAr: 'المناطق النائية (مزامنة دون إنترنت)',
    mosques: 126,
    pueBase: 1.11,
    lowBandwidthPct: 96.8,
    ziswafBillionIdr: 1.13,
    umkmBillionIdr: 0.46,
    umkmCount: 475,
    waterSavedKl: 123.3,
    solarKwp: 34,
    responseMin: 11.2,
    literacyCompletion: 82.3,
    activeLearners: 18350
  }
};

const TIME_LABELS: Record<TimeRange, string[]> = {
  '1h': ['50m', '40m', '30m', '20m', '10m', '5m', 'Now'],
  '24h': ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '23:59'],
  '7d': ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Aha'],
  '30d': ['Mgg 1', 'Mgg 2', 'Mgg 3', 'Mgg 4', 'Mgg 5', 'Mgg 6', 'Kini']
};

const INITIAL_LEDGER_FEED: LedgerActivityItem[] = [
  {
    id: 'evt-1',
    sdgCode: 'SDG 9',
    domain: 'sdg9',
    titleId: 'Auto-Scale Down Cloud Run pasca waktu Isya (Hemat Compute)',
    titleAr: 'تقليص تلقائي لموارد Cloud Run بعد صلاة العشاء لتوفير الطاقة',
    metricValue: '-38% CPU · PUE 1.13',
    timestamp: 'Baru saja',
    verifiedBy: 'Green Compute Controller'
  },
  {
    id: 'evt-2',
    sdgCode: 'SDG 11',
    domain: 'sdg11',
    titleId: 'Sensor hemat air wudu & panel surya Masjid Agung Sekayu aktif',
    titleAr: 'تفعيل مستشعرات ترشيد مياه الوضوء والطاقة الشمسية في مسجد سيكايو الكبير',
    metricValue: '+1.420 L hemat / hari',
    timestamp: '2 mnt lalu',
    verifiedBy: 'Eco-Mosque Telemetry'
  },
  {
    id: 'evt-3',
    sdgCode: 'SDG 1 & 8',
    domain: 'sdg1_8',
    titleId: 'Penyaluran Zakat Produktif Asnaf UMKM Kuliner Halal teraudit ledger',
    titleAr: 'توزيع الزكاة الإنتاجية لمشاريع الأغذية الحلال بتدقيق السجل الشفاف',
    metricValue: 'Rp 18.500.000 · 0% Riba',
    timestamp: '6 mnt lalu',
    verifiedBy: 'ZISWAF Transparent Ledger'
  },
  {
    id: 'evt-4',
    sdgCode: 'SDG 4',
    domain: 'sdg4',
    titleId: 'Sesi Tadabbur AI & Streaming Low-Bitrate Majelis Taklim selesai',
    titleAr: 'إتمام جلسة التدبر الذكي والبث منخفض البيانات للمجلس العلمي',
    metricValue: '1.240 jamaah · 48 kbps',
    timestamp: '11 mnt lalu',
    verifiedBy: 'AI Dakwah Curriculum'
  }
];

export const SdgEsgMetricsDashboard: React.FC<SdgEsgMetricsDashboardProps> = ({
  telemetry,
  onRefreshTelemetry,
  onNavigatePillar,
  onOpenFramework
}) => {
  const { isDark } = useTheme();
  const { isArabic } = useI18n();

  const [timeRange, setTimeRange] = useState<TimeRange>('24h');
  const [region, setRegion] = useState<RegionScope>('national');
  const [focusedDomain, setFocusedDomain] = useState<FocusedDomain>('all');
  const [chartTab, setChartTab] = useState<'sdg9' | 'sdg11'>('sdg9');
  const [isLive, setIsLive] = useState(true);
  const [liveTick, setLiveTick] = useState(0);
  const [lastUpdated, setLastUpdated] = useState<Date>(() => new Date());
  const [pdfExported, setPdfExported] = useState(false);

  // Live streaming simulation synchronized with optional real Cloud telemetry
  useEffect(() => {
    if (!isLive) return;
    const timer = setInterval(() => {
      setLiveTick((prev) => prev + 1);
      setLastUpdated(new Date());
    }, 3000);
    return () => clearInterval(timer);
  }, [isLive]);

  const scope = REGION_FACTORS[region];

  // Dynamic live-adjusted KPI values
  const liveKpis = useMemo(() => {
    const wave = Math.sin(liveTick * 0.7);
    const pue = Number((scope.pueBase + wave * 0.01).toFixed(2));
    const lowBandwidthSuccess = Number(Math.min(99.9, scope.lowBandwidthPct + wave * 0.15).toFixed(1));
    const carbonSavedMonthlyKg = Math.round(scope.mosques * 5.38 + (liveTick % 7) * 2);
    const waterSavedKl = Number((scope.waterSavedKl + (liveTick % 12) * 0.4).toFixed(1));
    const solarKwp = scope.solarKwp;
    const ziswafAllocatedPct = Number((99.1 + Math.abs(wave) * 0.4).toFixed(1));
    const dakwahCompletion = Number(Math.min(99.0, scope.literacyCompletion + wave * 0.3).toFixed(1));
    const activeLearners = scope.activeLearners + (liveTick % 9) * 14;

    return {
      pue,
      lowBandwidthSuccess,
      carbonSavedMonthlyKg,
      waterSavedKl,
      solarKwp,
      ziswafAllocatedPct,
      dakwahCompletion,
      activeLearners
    };
  }, [scope, liveTick]);

  // Series for SDG 9 & SDG 11 AreaChart
  const envSeries = useMemo<TelemetryPoint[]>(() => {
    const labels = TIME_LABELS[timeRange];
    const scaleMult = timeRange === '1h' ? 0.15 : timeRange === '24h' ? 1 : timeRange === '7d' ? 6.8 : 28;
    return labels.map((lbl, idx) => {
      const jitter = Math.sin((idx + liveTick) * 0.85) * 0.02;
      const loadFactor = 0.82 + (idx / labels.length) * 0.25 + (idx === 3 || idx === 5 ? 0.18 : 0);
      return {
        label: lbl,
        pue: Number((scope.pueBase + jitter).toFixed(2)),
        carbonSavedKg: Math.round(scope.mosques * 0.78 * loadFactor * scaleMult),
        autoScaleSavingsPct: Math.round(28 + Math.sin(idx + liveTick * 0.4) * 7 + (idx % 2 === 0 ? 4 : 0)),
        waterSavedKl: Number(((scope.waterSavedKl / 7) * loadFactor * (timeRange === '30d' ? 4 : 1)).toFixed(1)),
        solarKwh: Math.round(scope.solarKwp * 4.2 * loadFactor),
        dakwahCompletionPct: Number((scope.literacyCompletion - 3 + idx * 0.55 + jitter * 10).toFixed(1)),
        lowBitrateLearners: Math.round((scope.activeLearners / 7) * (0.85 + idx * 0.06) + (liveTick % 5) * 12)
      };
    });
  }, [timeRange, scope, liveTick]);

  // Series for SDG 1 & 8 ZISWAF & UMKM Ledger BarChart (in Juta IDR)
  const ledgerSeries = useMemo(() => {
    const baseZakat = Math.round(scope.ziswafBillionIdr * 420);
    const baseWakaf = Math.round(scope.ziswafBillionIdr * 340);
    const baseInfaq = Math.round(scope.ziswafBillionIdr * 240);
    const baseUmkm = Math.round(scope.umkmBillionIdr * 1000);
    const delta = (liveTick % 4) * 3;
    return [
      {
        category: isArabic ? 'زكاة إنتاجية' : 'Zakat Produktif',
        nilaiJuta: baseZakat + delta,
        ketepatan: 99.4
      },
      {
        category: isArabic ? 'وقف البنية' : 'Wakaf Infrastruktur',
        nilaiJuta: baseWakaf + delta,
        ketepatan: 99.8
      },
      {
        category: isArabic ? 'إنفاق غذائي' : 'Infaq Pangan',
        nilaiJuta: baseInfaq + Math.round(delta / 2),
        ketepatan: 98.9
      },
      {
        category: isArabic ? 'تجارة حلال' : 'Niaga UMKM Halal',
        nilaiJuta: baseUmkm + delta * 2,
        ketepatan: 98.2
      }
    ];
  }, [scope, liveTick, isArabic]);

  // Live rotating ledger feed filtered optionally by domain
  const visibleFeed = useMemo(() => {
    const items =
      focusedDomain === 'all'
        ? INITIAL_LEDGER_FEED
        : INITIAL_LEDGER_FEED.filter((item) => item.domain === focusedDomain);
    return items;
  }, [focusedDomain]);

  const handleExportCsv = () => {
    const rows = [
      ['Domain', 'Metric', 'Value', 'Region', 'TimeWindow', 'CapturedAt'],
      ['SDG 9 (Green Computing)', 'Data Center PUE', String(liveKpis.pue), scope.labelId, timeRange, lastUpdated.toISOString()],
      ['SDG 9 (Connectivity 3T)', 'Low-Bandwidth Access Success (%)', String(liveKpis.lowBandwidthSuccess), scope.labelId, timeRange, lastUpdated.toISOString()],
      ['SDG 9 (Carbon Efficiency)', 'Monthly CO2e Saved (kg)', String(liveKpis.carbonSavedMonthlyKg), scope.labelId, timeRange, lastUpdated.toISOString()],
      ['SDG 11 (Smart Eco-Mosque)', 'Integrated GIS Mosques', String(scope.mosques), scope.labelId, timeRange, lastUpdated.toISOString()],
      ['SDG 11 (Water Conservation)', 'Wudu Water Saved (kL)', String(liveKpis.waterSavedKl), scope.labelId, timeRange, lastUpdated.toISOString()],
      ['SDG 1 & 8 (ZISWAF Ledger)', 'Disbursed ZISWAF (Billion IDR)', String(scope.ziswafBillionIdr), scope.labelId, timeRange, lastUpdated.toISOString()],
      ['SDG 1 & 8 (UMKM Halal)', 'Halal UMKM Volume (Billion IDR)', String(scope.umkmBillionIdr), scope.labelId, timeRange, lastUpdated.toISOString()],
      ['SDG 4 (AI Dakwah Literacy)', 'Module Completion Rate (%)', String(liveKpis.dakwahCompletion), scope.labelId, timeRange, lastUpdated.toISOString()],
      ['SDG 4 (Open Education)', 'Active Low-Bitrate Learners', String(liveKpis.activeLearners), scope.labelId, timeRange, lastUpdated.toISOString()]
    ];
    const csvContent = rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `abdicity-sdg-esg-metrics-${region}-${timeRange}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportPdf = () => {
    const monthlySeries = buildMonthlyCarbonZiswafSeries(region, liveTick, false);
    const asciiLedger = [
      { category: 'Zakat Produktif', nilaiJuta: ledgerSeries[0]?.nilaiJuta ?? 0, ketepatan: 99.4 },
      { category: 'Wakaf Infrastruktur', nilaiJuta: ledgerSeries[1]?.nilaiJuta ?? 0, ketepatan: 99.8 },
      { category: 'Infaq Pangan', nilaiJuta: ledgerSeries[2]?.nilaiJuta ?? 0, ketepatan: 98.9 },
      { category: 'Niaga UMKM Halal', nilaiJuta: ledgerSeries[3]?.nilaiJuta ?? 0, ketepatan: 98.2 }
    ];

    exportSdgEsgAuditPdf({
      regionLabel: scope.labelId,
      regionCode: region,
      timeRange,
      generatedAt: lastUpdated,
      cloudRunRssMb: telemetry?.memoryUsage?.rssMb,
      kpis: {
        pue: liveKpis.pue,
        lowBandwidthSuccess: liveKpis.lowBandwidthSuccess,
        carbonSavedMonthlyKg: liveKpis.carbonSavedMonthlyKg,
        mosques: scope.mosques,
        responseMin: scope.responseMin,
        waterSavedKl: liveKpis.waterSavedKl,
        solarKwp: liveKpis.solarKwp,
        ziswafBillionIdr: scope.ziswafBillionIdr,
        ziswafAllocatedPct: liveKpis.ziswafAllocatedPct,
        umkmBillionIdr: scope.umkmBillionIdr,
        umkmCount: scope.umkmCount,
        dakwahCompletion: liveKpis.dakwahCompletion,
        activeLearners: liveKpis.activeLearners
      },
      ledgerBreakdown: asciiLedger,
      monthlySeries,
      auditEvents: visibleFeed.map((evt) => ({
        sdgCode: evt.sdgCode,
        verifiedBy: evt.verifiedBy,
        title: evt.titleId,
        metricValue: evt.metricValue,
        timestamp: evt.timestamp
      }))
    });

    setPdfExported(true);
    setTimeout(() => setPdfExported(false), 2500);
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="space-y-6">
      {/* HEADER & INTERACTIVE TELEMETRY CONTROLS */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              {isLive && (
                <span
                  className="inline-block w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400"
                  aria-hidden="true"
                />
              )}
              <span className="font-medium text-emerald-800 dark:text-emerald-400">
                {isLive
                  ? isArabic
                    ? 'بث المؤشرات الحية نشط'
                    : 'Telemetri ESG & SDGs Real-Time'
                  : isArabic
                  ? 'البث متوقف مؤقتاً'
                  : 'Stream Telemetri Dijeda'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {lastUpdated.toLocaleTimeString(isArabic ? 'ar-EG' : 'id-ID', {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit'
                })}
              </span>
              {telemetry && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    Cloud Run RSS: {telemetry.memoryUsage.rssMb} MB
                  </span>
                </>
              )}
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
              {isArabic
                ? 'لوحة مؤشرات أثر أهداف التنمية المستدامة و ESG الحية'
                : 'Dasbor Metrik Dampak SDGs & ESG Real-Time'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isArabic
                ? 'مراقبة مؤشرات الأداء الفورية للحوسبة الخضراء (SDG 9)، والمساجد الذكية المستدامة (SDG 11)، وسجل الزكاة والمشاريع الحلال (SDG 1 & 8)، ومحو الأمية الدعوية بالذكاء الاصطناعي (SDG 4).'
                : 'Pemantauan indikator kinerja terukur secara real-time untuk SDG 9 (Green Computing), SDG 11 (Smart Eco-Mosque), SDG 1 & 8 (Ledger ZISWAF & UMKM Halal), serta SDG 4 (Literasi Dakwah AI).'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsLive((prev) => !prev)}
              className={`px-3.5 py-2 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                isLive
                  ? 'border-emerald-700 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-700'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {isLive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>
                {isLive
                  ? isArabic
                    ? 'إيقاف البث'
                    : 'Jeda Live'
                  : isArabic
                  ? 'تشغيل البث'
                  : 'Aktifkan Live'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onRefreshTelemetry();
                setLiveTick((p) => p + 1);
                setLastUpdated(new Date());
              }}
              className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{isArabic ? 'تحديث' : 'Segarkan'}</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isArabic ? 'تصدير CSV' : 'Ekspor CSV'}</span>
            </button>

            <button
              type="button"
              onClick={handleExportPdf}
              className="px-3.5 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              {pdfExported ? <Check className="w-3.5 h-3.5 text-amber-300" /> : <FileText className="w-3.5 h-3.5" />}
              <span>
                {pdfExported
                  ? isArabic
                    ? 'تم حفظ التقرير PDF'
                    : 'Laporan PDF Tersimpan'
                  : isArabic
                  ? 'تقرير التدقيق PDF'
                  : 'Ekspor Audit PDF'}
              </span>
            </button>
          </div>
        </div>

        {/* Filter Bar: Region & Time Window */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl overflow-x-auto scrollbar-none">
            {(['national', 'sekayu', 'jabodetabek', '3t'] as RegionScope[]).map((r) => (
              <button
                type="button"
                key={r}
                onClick={() => setRegion(r)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  region === r
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {isArabic ? REGION_FACTORS[r].labelAr : REGION_FACTORS[r].labelId}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              {(['1h', '24h', '7d', '30d'] as TimeRange[]).map((tr) => (
                <button
                  type="button"
                  key={tr}
                  onClick={() => setTimeRange(tr)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold uppercase transition-colors ${
                    timeRange === tr
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tr}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onOpenFramework}
              className="text-xs font-semibold text-emerald-800 dark:text-emerald-400 hover:underline flex items-center gap-1 px-2 py-1.5 whitespace-nowrap"
            >
              <span>{isArabic ? 'عرض الإطار والمصفوفة' : 'Lihat Kerangka SDGs'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </motion.section>

      {/* 4 PRIMARY SDG DOMAIN METRIC CARDS (Click to filter/highlight activity & charts) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* SDG 9: Green Computing */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          whileHover={{ y: -2 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => setFocusedDomain(focusedDomain === 'sdg9' ? 'all' : 'sdg9')}
          className={`text-start p-5 rounded-2xl border transition-colors space-y-3 ${
            focusedDomain === 'sdg9'
              ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-700 dark:border-emerald-600'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-emerald-800 dark:text-emerald-300">
              SDG 9 · {isArabic ? 'الحوسبة الخضراء' : 'Green Computing'}
            </span>
            <Server className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          </div>
          <div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
              PUE {liveKpis.pue}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              {isArabic
                ? `توفير ${liveKpis.carbonSavedMonthlyKg.toLocaleString('ar-EG')} كجم CO₂e/شهر`
                : `Hemat ${liveKpis.carbonSavedMonthlyKg.toLocaleString('id-ID')} kg CO₂e/bln`}
            </div>
          </div>
          <div className="space-y-1.5 pt-2.5 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">
                {isArabic ? 'وصول الشبكة الضعيفة 3T' : 'Akses Low-Bandwidth 3T'}
              </span>
              <span className="font-mono font-bold tabular-nums text-emerald-800 dark:text-emerald-300">
                {liveKpis.lowBandwidthSuccess}%
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-visible relative">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${liveKpis.lowBandwidthSuccess}%` }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.6)] esg-progress-sheen relative"
              >
                <span className="absolute end-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-emerald-200 shadow-[0_0_8px_rgba(167,243,208,0.95)]" />
              </motion.div>
            </div>
          </div>
        </motion.button>

        {/* SDG 11: Smart Eco-Mosque */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          whileHover={{ y: -2 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, delay: 0.13, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => setFocusedDomain(focusedDomain === 'sdg11' ? 'all' : 'sdg11')}
          className={`text-start p-5 rounded-2xl border transition-colors space-y-3 ${
            focusedDomain === 'sdg11'
              ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-700 dark:border-emerald-600'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-teal-800 dark:text-teal-300">
              SDG 11 · {isArabic ? 'المسجد البيئي الذكي' : 'Smart Eco-Mosque'}
            </span>
            <Building2 className="w-4 h-4 text-teal-700 dark:text-teal-400" />
          </div>
          <div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
              {scope.mosques} {isArabic ? 'مسجد' : 'Masjid GIS'}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              {isArabic
                ? `استجابة الطوارئ ${scope.responseMin} دقائق`
                : `Respons darurat umat ${scope.responseMin} mnt`}
            </div>
          </div>
          <div className="space-y-1.5 pt-2.5 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">
                {isArabic ? 'ترشيد الوضوء · طاقة شمسية' : 'Hemat Air Wudu · Surya'}
              </span>
              <span className="font-mono font-bold tabular-nums text-teal-800 dark:text-teal-300">
                {liveKpis.waterSavedKl} kL · {liveKpis.solarKwp} kWp
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-visible relative">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${Math.min(98, Math.round(74 + (scope.mosques / 400) * 22))}%` }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.9, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-teal-600 to-teal-400 shadow-[0_0_12px_rgba(20,184,166,0.6)] esg-progress-sheen relative"
              >
                <span className="absolute end-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-teal-200 shadow-[0_0_8px_rgba(153,246,228,0.95)]" />
              </motion.div>
            </div>
          </div>
        </motion.button>

        {/* SDG 1 & 8: ZISWAF & UMKM Ledger */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          whileHover={{ y: -2 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, delay: 0.21, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => setFocusedDomain(focusedDomain === 'sdg1_8' ? 'all' : 'sdg1_8')}
          className={`text-start p-5 rounded-2xl border transition-colors space-y-3 ${
            focusedDomain === 'sdg1_8'
              ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-700 dark:border-emerald-600'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-amber-800 dark:text-amber-300">
              SDG 1 & 8 · {isArabic ? 'سجل الزكاة والمشاريع' : 'ZISWAF & UMKM Ledger'}
            </span>
            <HeartHandshake className="w-4 h-4 text-amber-700 dark:text-amber-400" />
          </div>
          <div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
              Rp {scope.ziswafBillionIdr.toFixed(2)} M
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              {isArabic
                ? `دقة توزيع المستحقين ${liveKpis.ziswafAllocatedPct}%`
                : `Ketepatan asnaf geospasial ${liveKpis.ziswafAllocatedPct}%`}
            </div>
          </div>
          <div className="space-y-1.5 pt-2.5 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">
                {isArabic ? `${scope.umkmCount} مشروع حلال` : `${scope.umkmCount.toLocaleString('id-ID')} UMKM Halal`}
              </span>
              <span className="font-mono font-bold tabular-nums text-amber-800 dark:text-amber-300">
                Rp {scope.umkmBillionIdr.toFixed(2)} M
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-visible relative">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${liveKpis.ziswafAllocatedPct}%` }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.9, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-amber-600 to-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.6)] esg-progress-sheen relative"
              >
                <span className="absolute end-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-amber-200 shadow-[0_0_8px_rgba(253,230,138,0.95)]" />
              </motion.div>
            </div>
          </div>
        </motion.button>

        {/* SDG 4: AI Dakwah Literacy */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          whileHover={{ y: -2 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, delay: 0.29, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => setFocusedDomain(focusedDomain === 'sdg4' ? 'all' : 'sdg4')}
          className={`text-start p-5 rounded-2xl border transition-colors space-y-3 ${
            focusedDomain === 'sdg4'
              ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-700 dark:border-emerald-600'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-sky-800 dark:text-sky-300">
              SDG 4 · {isArabic ? 'ثقافة الدعوة بالذكاء الاصطناعي' : 'AI Dakwah Literacy'}
            </span>
            <BookOpen className="w-4 h-4 text-sky-700 dark:text-sky-400" />
          </div>
          <div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
              {liveKpis.dakwahCompletion}%
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              {isArabic
                ? 'معدل إتمام وحدات التعلّم التكيفي'
                : 'Penyelesaian modul kurikulum AI adaptif'}
            </div>
          </div>
          <div className="space-y-1.5 pt-2.5 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">
                {isArabic ? 'متعلّمون عبر البث الخفيف' : 'Jamaah & Santri Aktif'}
              </span>
              <span className="font-mono font-bold tabular-nums text-sky-800 dark:text-sky-300">
                {liveKpis.activeLearners.toLocaleString(isArabic ? 'ar-EG' : 'id-ID')}
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-visible relative">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${liveKpis.dakwahCompletion}%` }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.9, delay: 0.44, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-sky-600 to-sky-400 shadow-[0_0_12px_rgba(14,165,233,0.6)] esg-progress-sheen relative"
              >
                <span className="absolute end-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-sky-200 shadow-[0_0_8px_rgba(186,230,253,0.95)]" />
              </motion.div>
            </div>
          </div>
        </motion.button>
      </div>

      {/* MONTHLY CARBON OFFSET TRENDS & ZISWAF GROWTH ACROSS ALL 4B PILLARS */}
      <SdgCarbonZiswafChart
        region={region}
        isDark={isDark}
        isArabic={isArabic}
        liveTick={liveTick}
      />

      {/* ROW 1 ANALYTICS: ENVIRONMENTAL & INFRASTRUCTURE TELEMETRY + ZISWAF LEDGER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* SDG 9 & 11 Time-Series Chart */}
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-base font-bold text-slate-900 dark:text-slate-50">
                {chartTab === 'sdg9'
                  ? isArabic
                    ? 'كفاءة الحوسبة الخضراء وتوفير الكربون (SDG 9)'
                    : 'Efisiensi Green Computing & Penghematan Emisi (SDG 9)'
                  : isArabic
                  ? 'أداء المسجد الذكي: ترشيد المياه والطاقة الشمسية (SDG 11)'
                  : 'Kinerja Smart Eco-Mosque: Hemat Air Wudu & Surya (SDG 11)'}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {chartTab === 'sdg9'
                  ? isArabic
                    ? 'قياس انبعاثات CO₂e الموفّرة عبر التوسع التلقائي والتخزين الطرفي.'
                    : 'Penghematan emisi karbon (kg CO₂e) dan rasio auto-scaling beban sholat/ramadan.'
                  : isArabic
                  ? 'رصد اللترات الموفرة من مياه الوضوء وإنتاج الطاقة الشمسية بالكيلوواط.'
                  : 'Rekap penghematan air wudu (kL) dan energi surya (kWh) komunitas masjid.'}
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg self-start">
              <button
                type="button"
                onClick={() => setChartTab('sdg9')}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                  chartTab === 'sdg9'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                SDG 9
              </button>
              <button
                type="button"
                onClick={() => setChartTab('sdg11')}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                  chartTab === 'sdg11'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                SDG 11
              </button>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={envSeries} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="sdgGreenGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={isDark ? '#10b981' : '#065f46'} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={isDark ? '#10b981' : '#065f46'} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#e2e8f0'} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: isDark ? '#cbd5e1' : '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: isDark ? '#cbd5e1' : '#475569' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#0f172a' : '#ffffff',
                    borderColor: isDark ? '#334155' : '#e2e8f0',
                    color: isDark ? '#f1f5f9' : '#0f172a',
                    borderRadius: '0.75rem',
                    fontSize: '12px'
                  }}
                />
                {chartTab === 'sdg9' ? (
                  <>
                    <Area
                      type="monotone"
                      dataKey="carbonSavedKg"
                      name={isArabic ? 'توفير الكربون (kg CO₂e)' : 'Hemat Emisi (kg CO₂e)'}
                      stroke={isDark ? '#34d399' : '#065f46'}
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#sdgGreenGrad)"
                    />
                    <Area
                      type="monotone"
                      dataKey="autoScaleSavingsPct"
                      name={isArabic ? 'كفاءة التوسع التلقائي (%)' : 'Efisiensi Auto-Scale (%)'}
                      stroke="#d97706"
                      strokeWidth={2}
                      fillOpacity={0}
                    />
                  </>
                ) : (
                  <>
                    <Area
                      type="monotone"
                      dataKey="solarKwh"
                      name={isArabic ? 'إنتاج الطاقة الشمسية (kWh)' : 'Energi Surya (kWh)'}
                      stroke={isDark ? '#2dd4bf' : '#0f766e'}
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#sdgGreenGrad)"
                    />
                    <Area
                      type="monotone"
                      dataKey="waterSavedKl"
                      name={isArabic ? 'ترشيد مياه الوضوء (kL)' : 'Hemat Air Wudu (kL)'}
                      stroke="#0284c7"
                      strokeWidth={2}
                      fillOpacity={0}
                    />
                  </>
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* SDG 1 & 8 ZISWAF & UMKM Ledger Breakdown */}
        <section className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-base font-bold text-slate-900 dark:text-slate-50">
                {isArabic
                  ? 'توزيع سجل الزكاة والمشاريع الحلال (SDG 1 & 8)'
                  : 'Distribusi Ledger ZISWAF & UMKM Halal (SDG 1 & 8)'}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isArabic
                  ? 'القيمة بالمليون روبية — شفافية كاملة دون وسطاء مجحفين.'
                  : 'Nilai penyaluran transparan (Juta IDR) berbasis verifikasi asnaf & halal.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigatePillar('bermuamalah')}
              className="text-xs font-semibold text-emerald-800 dark:text-emerald-400 hover:underline whitespace-nowrap"
            >
              {isArabic ? 'المعاملات' : 'Buka Pilar 4'}
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ledgerSeries} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#e2e8f0'} />
                <XAxis dataKey="category" tick={{ fontSize: 10, fill: isDark ? '#cbd5e1' : '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: isDark ? '#cbd5e1' : '#475569' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#0f172a' : '#ffffff',
                    borderColor: isDark ? '#334155' : '#e2e8f0',
                    color: isDark ? '#f1f5f9' : '#0f172a',
                    borderRadius: '0.75rem',
                    fontSize: '12px'
                  }}
                  formatter={(val: unknown) => [
                    `Rp ${Number(val).toLocaleString('id-ID')} Jt`,
                    isArabic ? 'القيمة الموثقة' : 'Volume Terverifikasi'
                  ]}
                />
                <Bar dataKey="nilaiJuta" fill={isDark ? '#f59e0b' : '#b45309'} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* ROW 2: SDG 4 AI DAKWAH LITERACY CURVE + VERIFIED REAL-TIME ESG FEED */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* SDG 4 Chart */}
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-base font-bold text-slate-900 dark:text-slate-50">
                {isArabic
                  ? 'مؤشر إتمام التعلّم والدعوة الذكية (SDG 4)'
                  : 'Pertumbuhan Literasi & Penyelesaian Kurikulum Dakwah AI (SDG 4)'}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isArabic
                  ? 'متابعة نسبة إتمام المناهج وتفاعل المستفيدين في المدارس والمجالس عبر البث الخفيف.'
                  : 'Persentase penyelesaian materi kajian AI adaptif & jangkauan santri majelis taklim.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigatePillar('berdakwah')}
              className="text-xs font-semibold text-emerald-800 dark:text-emerald-400 hover:underline whitespace-nowrap"
            >
              {isArabic ? 'ركيزة الدعوة' : 'Buka Pilar 1'}
            </button>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={envSeries} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#e2e8f0'} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: isDark ? '#cbd5e1' : '#475569' }} />
                <YAxis yAxisId="left" domain={[65, 100]} tick={{ fontSize: 11, fill: isDark ? '#cbd5e1' : '#475569' }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: isDark ? '#cbd5e1' : '#475569' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#0f172a' : '#ffffff',
                    borderColor: isDark ? '#334155' : '#e2e8f0',
                    color: isDark ? '#f1f5f9' : '#0f172a',
                    borderRadius: '0.75rem',
                    fontSize: '12px'
                  }}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="dakwahCompletionPct"
                  name={isArabic ? 'نسبة الإتمام (%)' : 'Penyelesaian Modul (%)'}
                  stroke="#0284c7"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="lowBitrateLearners"
                  name={isArabic ? 'المتعلمون بالبث الخفيف' : 'Jamaah Low-Bitrate'}
                  stroke={isDark ? '#34d399' : '#065f46'}
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Live Audit & ESG Verification Feed */}
        <section className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <h4 className="text-base font-bold text-slate-900 dark:text-slate-50">
                {isArabic ? 'سجل التدقيق الحي للمنصة' : 'Jejak Audit Dampak & Ledger Real-Time'}
              </h4>
            </div>
            {focusedDomain !== 'all' && (
              <button
                type="button"
                onClick={() => setFocusedDomain('all')}
                className="text-xs font-semibold text-emerald-800 dark:text-emerald-400 hover:underline"
              >
                {isArabic ? 'عرض الكل' : 'Tampilkan Semua'}
              </button>
            )}
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {visibleFeed.map((evt) => (
              <div key={evt.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-emerald-800 dark:text-emerald-300">
                    {evt.sdgCode} · {evt.verifiedBy}
                  </span>
                  <span className="font-mono tabular-nums">{evt.timestamp}</span>
                </div>
                <div className="text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                  {isArabic ? evt.titleAr : evt.titleId}
                </div>
                <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span>{evt.metricValue}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* ANNUAL NET-ZERO MOSQUE INFRASTRUCTURE ESG GOAL PROGRESS TRACKER */}
      <EsgGoalProgressTracker region={region} isArabic={isArabic} />
    </div>
    </MotionConfig>
  );
};
