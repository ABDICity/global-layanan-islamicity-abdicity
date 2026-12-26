import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Circle,
  Plus,
  RotateCcw,
  Target,
  Trash2,
  X
} from 'lucide-react';

interface EsgGoalProgressTrackerProps {
  region: 'national' | 'sekayu' | 'jabodetabek' | '3t';
  isArabic: boolean;
}

type QuarterFilter = 'all' | 'Q1' | 'Q2' | 'Q3' | 'Q4';
type StatusFilter = 'all' | 'completed' | 'in_progress' | 'planned';

interface SubDeliverable {
  id: string;
  labelId: string;
  labelAr: string;
  done: boolean;
}

interface EsgMilestone {
  id: string;
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  sdgCode: string;
  titleId: string;
  titleAr: string;
  targetMetricId: string;
  targetMetricAr: string;
  ownerId: string;
  ownerAr: string;
  co2ReductionTonYear: number;
  deliverables: SubDeliverable[];
  isCustom?: boolean;
}

const STORAGE_KEY = 'abdicity_esg_netzero_milestones_v1';

const REGION_MULTIPLIER: Record<EsgGoalProgressTrackerProps['region'], number> = {
  national: 1.0,
  jabodetabek: 0.52,
  '3t': 0.28,
  sekayu: 0.2
};

const DEFAULT_MILESTONES: EsgMilestone[] = [
  {
    id: 'nz-q1-compute',
    quarter: 'Q1',
    sdgCode: 'SDG 9',
    titleId: 'Arsitektur Cloud Scale-to-Zero & Kompresi 3T',
    titleAr: 'بنية التوسع السحابي الصفري وضغط البيانات للمناطق النائية',
    targetMetricId: 'Target PUE <= 1.12 & -35% Idle Compute',
    targetMetricAr: 'الهدف PUE <= 1.12 وتقليص الخمول 35%',
    ownerId: 'Tim Platform Cloud & Green Compute',
    ownerAr: 'فريق السحابة والحوسبة الخضراء',
    co2ReductionTonYear: 18.4,
    deliverables: [
      { id: 'd1', labelId: 'Migrasi kontainer stateless auto-scale pasca waktu Isya', labelAr: 'ترحيل الحاويات للتقليص التلقائي بعد العشاء', done: true },
      { id: 'd2', labelId: 'Aktifkan edge caching ringan untuk akses masjid 3T', labelAr: 'تفعيل التخزين الطرفي الخفيف لمساجد المناطق النائية', done: true },
      { id: 'd3', labelId: 'Kompresi audio murottal & payload API di bawah 48 kbps', labelAr: 'ضغط البث الصوتي دون 48 كيلوبت/ث', done: true }
    ]
  },
  {
    id: 'nz-q2-solar',
    quarter: 'Q2',
    sdgCode: 'SDG 11',
    titleId: 'Integrasi Panel Surya Atap & Smart Microgrid Masjid',
    titleAr: 'دمج الألواح الشمسية والشبكة الذكية للمساجد',
    targetMetricId: 'Target 150 kWp Terpasang (40% Beban Siang Masjid)',
    targetMetricAr: 'الهدف 150 كيلوواط ذروة (40% من حمل النهار)',
    ownerId: 'Tim Smart Eco-Mosque & DKM',
    ownerAr: 'فريق المسجد الذكي ومجالس المساجد',
    co2ReductionTonYear: 42.5,
    deliverables: [
      { id: 'd4', labelId: 'Audit atap & pemasangan inverter pintar Masjid Agung percontohan', labelAr: 'تجهيز العواكس الذكية للمساجد النموذجية', done: true },
      { id: 'd5', labelId: 'Sinkronisasi telemetri kWh surya ke Papan Masjid Digital', labelAr: 'مزامنة قراءات الطاقة الشمسية مع لوحة المسجد الرقمية', done: true },
      { id: 'd6', labelId: 'Otomatisasi pendingin & pencahayaan LED berbasis jadwal sholat', labelAr: 'أتمتة التكييف والإنارة حسب أوقات الصلاة', done: false }
    ]
  },
  {
    id: 'nz-q3-wudu',
    quarter: 'Q3',
    sdgCode: 'SDG 11',
    titleId: 'Sistem Daur Ulang Air Wudu Tertutup & Sensor IoT',
    titleAr: 'نظام تدوير مياه الوضوء المغلق ومستشعرات إنترنت الأشياء',
    targetMetricId: 'Target Penghematan Air Bersih 500 kL / Tahun',
    targetMetricAr: 'الهدف توفير 500 كيلولتر مياه سنوياً',
    ownerId: 'Komunitas Relawan Eco-Mosque',
    ownerAr: 'متطوعو المسجد الصديق للبيئة',
    co2ReductionTonYear: 11.2,
    deliverables: [
      { id: 'd7', labelId: 'Pemasangan aerator kran wudu hemat aliran 45%', labelAr: 'تركيب مرشدات تدفق صنابير الوضوء بنسبة 45%', done: true },
      { id: 'd8', labelId: 'Kolam filtrasi bio-sand untuk siram taman produktif masjid', labelAr: 'أحواض ترشيح بيولوجية لري حدائق المسجد', done: false },
      { id: 'd9', labelId: 'Dashboard pemantauan debit air harian berbasis GIS', labelAr: 'لوحة متابعة استهلاك المياه اليومي جغرافياً', done: false }
    ]
  },
  {
    id: 'nz-q3-waqf',
    quarter: 'Q3',
    sdgCode: 'SDG 1 & 8',
    titleId: 'Wakaf Produktif Hijau & Rantai Pasok Kemasan UMKM Ramah Lingkungan',
    titleAr: 'الوقف الأخضر الإنتاجي وتغليف المشاريع الصديق للبيئة',
    targetMetricId: 'Target Rp 1,2 M Wakaf Transisi Energi & 300 UMKM Zero-Plastic',
    targetMetricAr: 'الهدف 1.2 مليار روبية وقف تحول طاقي و300 مشروع مستدام',
    ownerId: 'Baitul Maal & Forum Syirkah 4B',
    ownerAr: 'بيت المال ومنتدى الشراكة ٤ب',
    co2ReductionTonYear: 16.8,
    deliverables: [
      { id: 'd10', labelId: 'Peluncuran akad Wakaf Produktif Panel Surya berbasis ledger', labelAr: 'إطلاق عقد الوقف الإنتاجي للطاقة الشمسية عبر السجل الشفاف', done: true },
      { id: 'd11', labelId: 'Insentif sertifikasi Halal + kemasan biodegradable bagi UMKM binaan', labelAr: 'حوافز شهادة الحلال والتغليف القابل للتحلل للمشاريع', done: false },
      { id: 'd12', labelId: 'Pelaporan dampak asnaf & jejak karbon per penerima manfaat', labelAr: 'تقارير أثر المستحقين والبصمة الكربونية', done: false }
    ]
  },
  {
    id: 'nz-q4-audit',
    quarter: 'Q4',
    sdgCode: 'SDG 16 & 17',
    titleId: 'Sertifikasi Audit Net-Zero Masjid & Publikasi Laporan ESG Tahunan',
    titleAr: 'اعتماد تدقيق الحياد الكربوني ونشر تقرير ESG السنوي',
    targetMetricId: 'Target 100% Kepatuhan Pelaporan ESG Multi-Tenant Terverifikasi',
    targetMetricAr: 'الهدف امتثال 100% لتقارير الحوكمة البيئية متعددة المستأجرين',
    ownerId: 'Dewan Pengawas Syariah & Mitra Pemda',
    ownerAr: 'هيئة الرقابة الشرعية وشركاء البلدية',
    co2ReductionTonYear: 9.5,
    deliverables: [
      { id: 'd13', labelId: 'Verifikasi silang log energi, air, dan ZISWAF di seluruh klaster', labelAr: 'التحقق المتبادل لسجلات الطاقة والمياه والزكاة', done: false },
      { id: 'd14', labelId: 'Penandatanganan standar Net-Zero Eco-Mosque bersama ormas & pemda', labelAr: 'اعتماد معيار المسجد المحايد كربونياً مع الشركاء', done: false }
    ]
  }
];

function getMilestoneProgress(m: EsgMilestone): { pct: number; status: Exclude<StatusFilter, 'all'> } {
  if (m.deliverables.length === 0) return { pct: 0, status: 'planned' };
  const doneCount = m.deliverables.filter((d) => d.done).length;
  const pct = Math.round((doneCount / m.deliverables.length) * 100);
  const status: Exclude<StatusFilter, 'all'> =
    pct === 100 ? 'completed' : pct > 0 ? 'in_progress' : 'planned';
  return { pct, status };
}

export const EsgGoalProgressTracker: React.FC<EsgGoalProgressTrackerProps> = ({
  region,
  isArabic
}) => {
  const [milestones, setMilestones] = useState<EsgMilestone[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Could not load ESG milestones from localStorage', e);
    }
    return DEFAULT_MILESTONES;
  });

  const [quarterFilter, setQuarterFilter] = useState<QuarterFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  // Add Milestone Form State
  const [newTitle, setNewTitle] = useState('');
  const [newTargetMetric, setNewTargetMetric] = useState('');
  const [newQuarter, setNewQuarter] = useState<'Q1' | 'Q2' | 'Q3' | 'Q4'>('Q4');
  const [newSdg, setNewSdg] = useState('SDG 11');
  const [newCo2Ton, setNewCo2Ton] = useState(8);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(milestones));
    } catch (e) {
      console.warn('Could not persist ESG milestones', e);
    }
  }, [milestones]);

  const scale = REGION_MULTIPLIER[region];

  const stats = useMemo(() => {
    let totalPctSum = 0;
    let completedCount = 0;
    let totalPlannedCo2 = 0;
    let realizedCo2 = 0;

    milestones.forEach((m) => {
      const { pct, status } = getMilestoneProgress(m);
      totalPctSum += pct;
      if (status === 'completed') completedCount += 1;
      const regionalCo2 = m.co2ReductionTonYear * scale;
      totalPlannedCo2 += regionalCo2;
      realizedCo2 += (regionalCo2 * pct) / 100;
    });

    const overallPct = milestones.length > 0 ? Math.round(totalPctSum / milestones.length) : 0;
    return {
      overallPct,
      completedCount,
      totalCount: milestones.length,
      totalPlannedCo2: Number(totalPlannedCo2.toFixed(1)),
      realizedCo2: Number(realizedCo2.toFixed(1))
    };
  }, [milestones, scale]);

  const filteredMilestones = useMemo(() => {
    return milestones.filter((m) => {
      const matchesQ = quarterFilter === 'all' || m.quarter === quarterFilter;
      const { status } = getMilestoneProgress(m);
      const matchesStatus = statusFilter === 'all' || status === statusFilter;
      return matchesQ && matchesStatus;
    });
  }, [milestones, quarterFilter, statusFilter]);

  const toggleDeliverable = (milestoneId: string, deliverableId: string) => {
    setMilestones((prev) =>
      prev.map((m) => {
        if (m.id !== milestoneId) return m;
        return {
          ...m,
          deliverables: m.deliverables.map((d) =>
            d.id === deliverableId ? { ...d, done: !d.done } : d
          )
        };
      })
    );
  };

  const toggleCompleteAll = (milestoneId: string) => {
    setMilestones((prev) =>
      prev.map((m) => {
        if (m.id !== milestoneId) return m;
        const allDone = m.deliverables.every((d) => d.done);
        return {
          ...m,
          deliverables: m.deliverables.map((d) => ({ ...d, done: !allDone }))
        };
      })
    );
  };

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newTargetMetric.trim()) return;

    const id = `nz-custom-${Date.now()}`;
    const customItem: EsgMilestone = {
      id,
      quarter: newQuarter,
      sdgCode: newSdg,
      titleId: newTitle.trim(),
      titleAr: newTitle.trim(),
      targetMetricId: newTargetMetric.trim(),
      targetMetricAr: newTargetMetric.trim(),
      ownerId: 'Takmir & Tim Net-Zero Masjid',
      ownerAr: 'لجنة المسجد والحياد الكربوني',
      co2ReductionTonYear: Math.max(1, Number(newCo2Ton) || 5),
      isCustom: true,
      deliverables: [
        {
          id: `${id}-d1`,
          labelId: 'Survei baseline konsumsi energi & kesiapan lokasi',
          labelAr: 'المسح الأساسي لاستهلاك الطاقة وجاهزية الموقع',
          done: false
        },
        {
          id: `${id}-d2`,
          labelId: 'Implementasi perangkat & verifikasi telemetri dashboard',
          labelAr: 'تنفيذ الأجهزة والتحقق من القياس عن بعد',
          done: false
        }
      ]
    };

    setMilestones((prev) => [...prev, customItem]);
    setNewTitle('');
    setNewTargetMetric('');
    setShowAddForm(false);
  };

  const handleDeleteCustom = (id: string) => {
    setMilestones((prev) => prev.filter((m) => m.id !== id));
  };

  const handleResetDefaults = () => {
    setMilestones(DEFAULT_MILESTONES);
    setQuarterFilter('all');
    setStatusFilter('all');
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6"
    >
      {/* HEADER & NET-ZERO ANNUAL READINESS SUMMARY */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-800 dark:text-emerald-400">
            <Target className="w-3.5 h-3.5" />
            <span>
              {isArabic
                ? 'تتبع أهداف الحوكمة البيئية السنوية · البنية التحتية للمسجد المحايد كربونياً'
                : 'Pelacak Target ESG Tahunan · Peta Jalan Infrastruktur Masjid Net-Zero'}
            </span>
          </div>
          <h4 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50">
            {isArabic
              ? 'متابعة المعالم السنوية لاستدامة المساجد الذكية (2026)'
              : 'Progres Pencapaian Milestone Net-Zero Infrastruktur Masjid (2026)'}
          </h4>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {isArabic
              ? 'انقر على عناصر التنفيذ لتحديث التقدم الفعلي وحساب أثر خفض الانبعاثات الكربونية السنوي مباشرة.'
              : 'Centang sub-target operasional untuk memperbarui progres kesiapan Net-Zero dan estimasi reduksi emisi CO₂e tahunan secara langsung.'}
          </p>
        </div>

        {/* Summary Metrics Strip */}
        <div className="grid grid-cols-3 gap-4 sm:gap-6 shrink-0 pt-2 xl:pt-0">
          <div className="space-y-0.5">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {isArabic ? 'الجاهزية السنوية' : 'Kesiapan Net-Zero'}
            </div>
            <div className="text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-emerald-800 dark:text-emerald-300">
              {stats.overallPct}%
            </div>
          </div>

          <div className="space-y-0.5">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {isArabic ? 'المعالم المكتملة' : 'Milestone Tuntas'}
            </div>
            <div className="text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
              {stats.completedCount}/{stats.totalCount}
            </div>
          </div>

          <div className="space-y-0.5">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {isArabic ? 'الخفض المحقق سنوياً' : 'Reduksi Terwujud'}
            </div>
            <div className="text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-teal-800 dark:text-teal-300">
              {stats.realizedCo2} / {stats.totalPlannedCo2} t
            </div>
          </div>
        </div>
      </div>

      {/* Overall Annual Progress Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            {isArabic ? 'مؤشر التقدم الإجمالي نحو الحياد الكربوني' : 'Akumulasi Pencapaian Peta Jalan Net-Zero Tahunan'}
          </span>
          <span className="font-mono font-bold tabular-nums text-emerald-800 dark:text-emerald-300">
            {stats.realizedCo2} ton CO₂e / {stats.totalPlannedCo2} ton CO₂e
          </span>
        </div>
        <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-visible relative">
          <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: `${stats.overallPct}%` }}
            animate={{ width: `${stats.overallPct}%` }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="h-full bg-gradient-to-r from-emerald-700 to-emerald-400 rounded-full shadow-[0_0_14px_rgba(16,185,129,0.55)] esg-progress-sheen relative"
          >
            {stats.overallPct > 0 && (
              <span className="absolute end-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-emerald-200 shadow-[0_0_10px_rgba(167,243,208,0.95)]" />
            )}
          </motion.div>
        </div>
      </div>

      {/* Interactive Filter & Action Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* Quarter Tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            {(['all', 'Q1', 'Q2', 'Q3', 'Q4'] as QuarterFilter[]).map((q) => (
              <button
                type="button"
                key={q}
                onClick={() => setQuarterFilter(q)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  quarterFilter === q
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {q === 'all' ? (isArabic ? 'الكل' : 'Semua Kuartal') : q}
              </button>
            ))}
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            {(
              [
                { id: 'all', idLabel: 'Semua', arLabel: 'الكل' },
                { id: 'completed', idLabel: 'Tuntas', arLabel: 'مكتمل' },
                { id: 'in_progress', idLabel: 'Berjalan', arLabel: 'قيد التنفيذ' },
                { id: 'planned', idLabel: 'Rencana', arLabel: 'مخطط' }
              ] as const
            ).map((st) => (
              <button
                type="button"
                key={st.id}
                onClick={() => setStatusFilter(st.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  statusFilter === st.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {isArabic ? st.arLabel : st.idLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition-colors"
            title={isArabic ? 'إعادة الضبط' : 'Reset ke Baseline 2026'}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isArabic ? 'إعادة ضبط' : 'Reset'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="px-3.5 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            {showAddForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>
              {showAddForm
                ? isArabic
                  ? 'إغلاق'
                  : 'Tutup'
                : isArabic
                ? 'إضافة هدف جديد'
                : 'Tambah Target'}
            </span>
          </button>
        </div>
      </div>

      {/* Inline Add Custom Milestone Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddMilestone}
          className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 grid grid-cols-1 md:grid-cols-12 gap-3 items-end text-xs"
        >
          <div className="md:col-span-4 space-y-1">
            <label className="block font-semibold text-slate-800 dark:text-slate-200">
              {isArabic ? 'عنوان الهدف المستدام' : 'Nama Target Infrastruktur Net-Zero'}
            </label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={
                isArabic
                  ? 'مثال: محطة شحن دراجات كهربائية بالمسجد'
                  : 'Contoh: Pengolahan Kompos Sampah Masjid Mandiri'
              }
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-700"
            />
          </div>

          <div className="md:col-span-3 space-y-1">
            <label className="block font-semibold text-slate-800 dark:text-slate-200">
              {isArabic ? 'المؤشر المستهدف' : 'Indikator Terukur'}
            </label>
            <input
              type="text"
              required
              value={newTargetMetric}
              onChange={(e) => setNewTargetMetric(e.target.value)}
              placeholder={isArabic ? 'مثال: تقليص 80% نفايات' : 'Contoh: Zero-Waste 85% Organik'}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-700"
            />
          </div>

          <div className="md:col-span-2 space-y-1">
            <label className="block font-semibold text-slate-800 dark:text-slate-200">
              {isArabic ? 'الربع / SDG' : 'Kuartal & SDG'}
            </label>
            <div className="flex gap-1.5">
              <select
                value={newQuarter}
                onChange={(e) => setNewQuarter(e.target.value as 'Q1' | 'Q2' | 'Q3' | 'Q4')}
                className="w-1/2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-2 text-slate-900 dark:text-slate-100"
              >
                <option value="Q1">Q1</option>
                <option value="Q2">Q2</option>
                <option value="Q3">Q3</option>
                <option value="Q4">Q4</option>
              </select>
              <select
                value={newSdg}
                onChange={(e) => setNewSdg(e.target.value)}
                className="w-1/2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-2 text-slate-900 dark:text-slate-100"
              >
                <option value="SDG 9">SDG 9</option>
                <option value="SDG 11">SDG 11</option>
                <option value="SDG 1 & 8">SDG 1 & 8</option>
                <option value="SDG 4">SDG 4</option>
                <option value="SDG 16 & 17">SDG 16 & 17</option>
              </select>
            </div>
          </div>

          <div className="md:col-span-1 space-y-1">
            <label className="block font-semibold text-slate-800 dark:text-slate-200">
              t CO₂e
            </label>
            <input
              type="number"
              min={1}
              max={200}
              value={newCo2Ton}
              onChange={(e) => setNewCo2Ton(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 font-mono text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full py-2 px-3 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white font-semibold transition-colors"
            >
              {isArabic ? 'حفظ الهدف' : 'Simpan Target'}
            </button>
          </div>
        </form>
      )}

      {/* MILESTONES LIST */}
      {filteredMilestones.length === 0 ? (
        <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
          {isArabic
            ? 'لا توجد معالم مطابقة للتصفية الحالية.'
            : 'Belum ada milestone yang cocok dengan filter kuartal atau status tersebut.'}
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {filteredMilestones.map((m, mIdx) => {
            const { pct, status } = getMilestoneProgress(m);
            const regionalCo2 = (m.co2ReductionTonYear * scale).toFixed(1);
            const statusText =
              status === 'completed'
                ? isArabic
                  ? 'مكتمل'
                  : 'Tuntas'
                : status === 'in_progress'
                ? isArabic
                  ? 'قيد التنفيذ'
                  : 'Sedang Berjalan'
                : isArabic
                ? 'مخطط'
                : 'Direncanakan';

            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.38, delay: Math.min(mIdx * 0.06, 0.25), ease: [0.22, 1, 0.36, 1] }}
                className="py-5 first:pt-1 last:pb-1 space-y-3"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-bold text-emerald-800 dark:text-emerald-300">
                        {m.quarter} 2026
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-200">{m.sdgCode}</span>
                      <span aria-hidden="true">·</span>
                      <span>{isArabic ? m.ownerAr : m.ownerId}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-teal-800 dark:text-teal-300">
                        -{regionalCo2} ton CO₂e/thn
                      </span>
                    </div>

                    <h5 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50">
                      {isArabic ? m.titleAr : m.titleId}
                    </h5>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      {isArabic ? m.targetMetricAr : m.targetMetricId}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-end">
                      <div className="text-sm font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                        {pct}%
                      </div>
                      <div
                        className={`text-[11px] font-semibold ${
                          status === 'completed'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : status === 'in_progress'
                            ? 'text-amber-700 dark:text-amber-300'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {statusText}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleCompleteAll(m.id)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-emerald-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap"
                    >
                      {pct === 100
                        ? isArabic
                          ? 'إعادة فتح'
                          : 'Buka Ulang'
                        : isArabic
                        ? 'إكمال الكل'
                        : 'Tandai Tuntas'}
                    </button>

                    {m.isCustom && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCustom(m.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                        title={isArabic ? 'حذف' : 'Hapus Milestone'}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Per-Milestone Glowing Progress Bar */}
                <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-visible relative">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${pct}%` }}
                    animate={{ width: `${pct}%` }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                    className={`h-full rounded-full relative ${
                      status === 'completed'
                        ? 'bg-gradient-to-r from-emerald-600 to-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.58)] esg-progress-sheen'
                        : pct > 0
                        ? 'bg-gradient-to-r from-amber-600 to-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.5)] esg-progress-sheen'
                        : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    {pct > 0 && (
                      <span
                        className={`absolute end-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full ${
                          status === 'completed'
                            ? 'bg-emerald-200 shadow-[0_0_8px_rgba(167,243,208,0.95)]'
                            : 'bg-amber-200 shadow-[0_0_8px_rgba(253,230,138,0.95)]'
                        }`}
                      />
                    )}
                  </motion.div>
                </div>

                {/* Interactive Sub-Deliverables Checklist */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-1">
                  {m.deliverables.map((d) => (
                    <button
                      type="button"
                      key={d.id}
                      onClick={() => toggleDeliverable(m.id, d.id)}
                      className={`text-start p-2.5 rounded-xl border text-xs transition-colors flex items-start gap-2 ${
                        d.done
                          ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-slate-900 dark:text-slate-100'
                          : 'bg-slate-50/60 dark:bg-slate-800/30 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      {d.done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0 mt-0.5" />
                      )}
                      <span className={d.done ? 'font-medium' : ''}>
                        {isArabic ? d.labelAr : d.labelId}
                      </span>
                    </button>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.section>
  );
};
