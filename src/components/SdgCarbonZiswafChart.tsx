import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { Leaf, TrendingUp } from 'lucide-react';

interface SdgCarbonZiswafChartProps {
  region: 'national' | 'sekayu' | 'jabodetabek' | '3t';
  isDark: boolean;
  isArabic: boolean;
  liveTick: number;
}

type VisualizationMode = 'combined' | 'carbon' | 'ziswaf';
type MonthHorizon = '6m' | '12m';
type Pillar4BKey = 'berdakwah' | 'bersyariah' | 'berjamaah' | 'bermuamalah';

interface MonthlyGrowthPoint {
  month: string;
  cloudComputeCo2Kg: number;
  ecoMosqueCo2Kg: number;
  totalCarbonOffsetKg: number;
  berdakwahJuta: number;
  bersyariahJuta: number;
  berjamaahJuta: number;
  bermuamalahJuta: number;
  totalZiswafJuta: number;
}

const REGION_SCALE: Record<SdgCarbonZiswafChartProps['region'], number> = {
  national: 1.0,
  jabodetabek: 0.54,
  '3t': 0.28,
  sekayu: 0.18
};

const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const MONTHS_AR = ['ينا', 'فبر', 'مار', 'أبر', 'ماي', 'يون', 'يول', 'أغس', 'سبت', 'أكت', 'نوف', 'ديس'];

export function buildMonthlyCarbonZiswafSeries(
  region: 'national' | 'sekayu' | 'jabodetabek' | '3t',
  liveTick: number,
  isArabic = false,
  enabledPillars: Record<Pillar4BKey, boolean> = {
    berdakwah: true,
    bersyariah: true,
    berjamaah: true,
    bermuamalah: true
  }
): MonthlyGrowthPoint[] {
  const scale = REGION_SCALE[region];
  const monthLabels = isArabic ? MONTHS_AR : MONTHS_ID;

  // Seasonal Islamic calendar curve (Ramadan/Syawal peak around Mar-Apr & Qurban Jun + year-end zakat growth)
  return monthLabels.map((m, idx) => {
    const seasonalBoost = idx === 2 || idx === 3 ? 1.38 : idx === 5 ? 1.24 : 1 + idx * 0.065;
    const liveMicroDelta = idx === monthLabels.length - 1 ? (liveTick % 5) * 4 : 0;

    const cloudComputeCo2Kg = Math.round((880 + idx * 62) * seasonalBoost * scale + liveMicroDelta);
    const ecoMosqueCo2Kg = Math.round((540 + idx * 48) * seasonalBoost * scale + Math.round(liveMicroDelta * 0.6));
    const totalCarbonOffsetKg = cloudComputeCo2Kg + ecoMosqueCo2Kg;

    const berdakwahJuta = Math.round((64 + idx * 5.2) * seasonalBoost * scale);
    const bersyariahJuta = Math.round((108 + idx * 7.8) * seasonalBoost * scale);
    const berjamaahJuta = Math.round((95 + idx * 6.5) * seasonalBoost * scale);
    const bermuamalahJuta = Math.round((82 + idx * 7.4) * seasonalBoost * scale + Math.round(liveMicroDelta * 0.5));

    const totalZiswafJuta =
      (enabledPillars.berdakwah ? berdakwahJuta : 0) +
      (enabledPillars.bersyariah ? bersyariahJuta : 0) +
      (enabledPillars.berjamaah ? berjamaahJuta : 0) +
      (enabledPillars.bermuamalah ? bermuamalahJuta : 0);

    return {
      month: m,
      cloudComputeCo2Kg,
      ecoMosqueCo2Kg,
      totalCarbonOffsetKg,
      berdakwahJuta,
      bersyariahJuta,
      berjamaahJuta,
      bermuamalahJuta,
      totalZiswafJuta
    };
  });
}

export const SdgCarbonZiswafChart: React.FC<SdgCarbonZiswafChartProps> = ({
  region,
  isDark,
  isArabic,
  liveTick
}) => {
  const [mode, setMode] = useState<VisualizationMode>('combined');
  const [horizon, setHorizon] = useState<MonthHorizon>('12m');
  const [enabledPillars, setEnabledPillars] = useState<Record<Pillar4BKey, boolean>>({
    berdakwah: true,
    bersyariah: true,
    berjamaah: true,
    bermuamalah: true
  });

  const togglePillar = (key: Pillar4BKey) => {
    setEnabledPillars((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      // Prevent turning off all 4 pillars simultaneously
      if (!Object.values(next).some(Boolean)) return prev;
      return next;
    });
  };

  const chartData = useMemo<MonthlyGrowthPoint[]>(() => {
    const fullSeries = buildMonthlyCarbonZiswafSeries(region, liveTick, isArabic, enabledPillars);
    return horizon === '6m' ? fullSeries.slice(6) : fullSeries;
  }, [region, horizon, isArabic, liveTick, enabledPillars]);

  const summary = useMemo(() => {
    const totalCarbonKg = chartData.reduce((sum, item) => sum + item.totalCarbonOffsetKg, 0);
    const totalZiswafJuta = chartData.reduce((sum, item) => sum + item.totalZiswafJuta, 0);
    const first = chartData[0];
    const last = chartData[chartData.length - 1];
    const ziswafGrowthPct =
      first && first.totalZiswafJuta > 0
        ? (((last.totalZiswafJuta - first.totalZiswafJuta) / first.totalZiswafJuta) * 100).toFixed(1)
        : '0.0';
    const carbonGrowthPct =
      first && first.totalCarbonOffsetKg > 0
        ? (((last.totalCarbonOffsetKg - first.totalCarbonOffsetKg) / first.totalCarbonOffsetKg) * 100).toFixed(1)
        : '0.0';

    return {
      totalCarbonKg,
      totalZiswafJuta,
      ziswafGrowthPct,
      carbonGrowthPct
    };
  }, [chartData]);

  const axisTick = { fontSize: 11, fill: isDark ? '#cbd5e1' : '#475569' };
  const gridColor = isDark ? '#1e293b' : '#e2e8f0';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0f172a' : '#ffffff',
    borderColor: isDark ? '#334155' : '#e2e8f0',
    color: isDark ? '#f1f5f9' : '#0f172a',
    borderRadius: '0.75rem',
    fontSize: '12px'
  };

  const pillarConfigs: Array<{
    key: Pillar4BKey;
    dataKey: keyof MonthlyGrowthPoint;
    labelId: string;
    labelAr: string;
    color: string;
  }> = [
    { key: 'berdakwah', dataKey: 'berdakwahJuta', labelId: '1. Berdakwah', labelAr: '١. الدعوة', color: '#0284c7' },
    { key: 'bersyariah', dataKey: 'bersyariahJuta', labelId: '2. Bersyariah', labelAr: '٢. الشريعة', color: '#059669' },
    { key: 'berjamaah', dataKey: 'berjamaahJuta', labelId: '3. Berjamaah', labelAr: '٣. الجماعة', color: '#0d9488' },
    { key: 'bermuamalah', dataKey: 'bermuamalahJuta', labelId: '4. Bermuamalah', labelAr: '٤. المعاملات', color: '#d97706' }
  ];

  return (
    <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
      {/* Header & Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-800 dark:text-emerald-400">
            <Leaf className="w-3.5 h-3.5" />
            <span>
              {isArabic
                ? 'التحليل الشهري المتكامل · تعويض الكربون ونمو الزكاة عبر ٤ب'
                : 'Analitik Bulanan Terpadu · Carbon Offset & Pertumbuhan ZISWAF 4B'}
            </span>
          </div>
          <h4 className="text-lg font-bold text-slate-900 dark:text-slate-50">
            {isArabic
              ? 'اتجاهات تعويض الكربون الشهرية ونمو توزيع أموال ZISWAF عبر ركائز ٤ب الكافة'
              : 'Tren Carbon Offset Bulanan & Pertumbuhan Distribusi ZISWAF Lintas 4 Pilar 4B'}
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isArabic
              ? 'مقارنة شهرية لتوفير الانبعاثات السحابية والمساجد البيئية مع نمو صرف الزكاة والإنفاق والوقف.'
              : 'Korelasi bulanan pengurangan emisi karbon komputasi/eco-mosque (kg CO₂e) dengan realisasi penyaluran ZISWAF (Juta IDR).'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* Chart Mode Switcher */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => setMode('combined')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                mode === 'combined'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {isArabic ? 'عرض مدمج' : 'Gabungan'}
            </button>
            <button
              type="button"
              onClick={() => setMode('carbon')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                mode === 'carbon'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {isArabic ? 'تعويض الكربون' : 'Carbon Offset'}
            </button>
            <button
              type="button"
              onClick={() => setMode('ziswaf')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                mode === 'ziswaf'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {isArabic ? 'توزيع ZISWAF 4B' : 'ZISWAF 4B'}
            </button>
          </div>

          {/* 6M / 12M Horizon Switch */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => setHorizon('6m')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors ${
                horizon === '6m'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {isArabic ? '6 أشهر' : '6 Bln'}
            </button>
            <button
              type="button"
              onClick={() => setHorizon('12m')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors ${
                horizon === '12m'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {isArabic ? '12 شهراً' : '12 Bln'}
            </button>
          </div>
        </div>
      </div>

      {/* Tabular KPI Strip + Interactive 4B Pillar Filter Toggles */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="lg:col-span-6 grid grid-cols-2 gap-4">
          <div className="space-y-0.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {isArabic ? 'إجمالي تعويض الكربون' : 'Akumulasi Carbon Offset'}
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-extrabold font-mono tabular-nums text-emerald-800 dark:text-emerald-300">
                {summary.totalCarbonKg.toLocaleString(isArabic ? 'ar-EG' : 'id-ID')} kg CO₂e
              </span>
              <span className="text-xs font-mono tabular-nums text-emerald-700 dark:text-emerald-400 flex items-center gap-0.5">
                <TrendingUp className="w-3 h-3" />+{summary.carbonGrowthPct}%
              </span>
            </div>
          </div>

          <div className="space-y-0.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {isArabic ? 'إجمالي توزيع ZISWAF (٤ب)' : 'Total Distribusi ZISWAF (4B)'}
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                Rp {(summary.totalZiswafJuta / 1000).toFixed(2)} M
              </span>
              <span className="text-xs font-mono tabular-nums text-amber-700 dark:text-amber-300 flex items-center gap-0.5">
                <TrendingUp className="w-3 h-3" />+{summary.ziswafGrowthPct}%
              </span>
            </div>
          </div>
        </div>

        {/* Interactive 4B Pillar Visibility Toggles */}
        {mode !== 'carbon' && (
          <div className="lg:col-span-6 flex flex-wrap items-center lg:justify-end gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 me-1">
              {isArabic ? 'تصفية الركائز:' : 'Filter Pilar 4B:'}
            </span>
            {pillarConfigs.map((p) => {
              const active = enabledPillars[p.key];
              return (
                <button
                  type="button"
                  key={p.key}
                  onClick={() => togglePillar(p.key)}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                    active
                      ? 'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-100'
                      : 'border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 opacity-60'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: p.color }}
                    aria-hidden="true"
                  />
                  <span>{isArabic ? p.labelAr : p.labelId}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* RECHARTS VISUALIZATION CANVAS */}
      <div className="h-80 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {mode === 'combined' ? (
            <ComposedChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="month" tick={axisTick} />
              <YAxis
                yAxisId="left"
                tick={axisTick}
                label={{
                  value: isArabic ? 'مليون روبية' : 'Juta IDR',
                  angle: -90,
                  position: 'insideLeft',
                  style: { fontSize: 10, fill: isDark ? '#94a3b8' : '#64748b' }
                }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={axisTick}
                label={{
                  value: 'kg CO₂e',
                  angle: 90,
                  position: 'insideRight',
                  style: { fontSize: 10, fill: isDark ? '#94a3b8' : '#64748b' }
                }}
              />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              {pillarConfigs.map(
                (p) =>
                  enabledPillars[p.key] && (
                    <Bar
                      key={p.key}
                      yAxisId="left"
                      dataKey={p.dataKey}
                      stackId="ziswaf"
                      name={`${isArabic ? p.labelAr : p.labelId} (Jt)`}
                      fill={p.color}
                      radius={[2, 2, 0, 0]}
                    />
                  )
              )}
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="totalCarbonOffsetKg"
                name={isArabic ? 'إجمالي تعويض الكربون (kg CO₂e)' : 'Total Carbon Offset (kg CO₂e)'}
                stroke={isDark ? '#34d399' : '#064e3b'}
                strokeWidth={2.5}
                dot={{ r: 3.5 }}
              />
            </ComposedChart>
          ) : mode === 'carbon' ? (
            <AreaChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="cloudCo2Grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0.03} />
                </linearGradient>
                <linearGradient id="mosqueCo2Grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0284c7" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#0284c7" stopOpacity={0.03} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="month" tick={axisTick} />
              <YAxis tick={axisTick} />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(val: unknown) => [`${Number(val).toLocaleString('id-ID')} kg CO₂e`]}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Area
                type="monotone"
                dataKey="cloudComputeCo2Kg"
                stackId="co2"
                name={isArabic ? 'تعويض الحوسبة السحابية (SDG 9)' : 'Offset Cloud Auto-Scale (SDG 9)'}
                stroke="#059669"
                strokeWidth={2}
                fill="url(#cloudCo2Grad)"
              />
              <Area
                type="monotone"
                dataKey="ecoMosqueCo2Kg"
                stackId="co2"
                name={isArabic ? 'تعويض المسجد الذكي (SDG 11)' : 'Offset Eco-Mosque Surya & Air (SDG 11)'}
                stroke="#0284c7"
                strokeWidth={2}
                fill="url(#mosqueCo2Grad)"
              />
            </AreaChart>
          ) : (
            <BarChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="month" tick={axisTick} />
              <YAxis tick={axisTick} />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(val: unknown) => [`Rp ${Number(val).toLocaleString('id-ID')} Jt`]}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              {pillarConfigs.map(
                (p) =>
                  enabledPillars[p.key] && (
                    <Bar
                      key={p.key}
                      dataKey={p.dataKey}
                      name={isArabic ? p.labelAr : p.labelId}
                      fill={p.color}
                      radius={[4, 4, 0, 0]}
                    />
                  )
              )}
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </section>
  );
};
