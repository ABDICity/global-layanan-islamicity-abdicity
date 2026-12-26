import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Building2,
  Check,
  Compass,
  Copy,
  Expand,
  HeartHandshake,
  Layers,
  RefreshCw,
  Scale,
  Send,
  Server,
  ShieldCheck,
  Sliders,
  Sparkles,
  X
} from 'lucide-react';
import { PillarType } from '../types';
import { useI18n } from '../context/I18nContext';

interface SdgImpactFrameworkProps {
  onNavigatePillar: (pillar: PillarType) => void;
  onSwitchWorkspaceTab: (tab: 'forge' | 'orchestrator' | 'infra' | 'finops' | 'sdgs' | 'sdg-metrics') => void;
}

type SdgId = 'all' | 'sdg9' | 'sdg11' | 'sdg1_8' | 'sdg4' | 'sdg16_17';

interface SdgCapability {
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
}

interface QuranSunnahFoundation {
  quranRef: string;
  quranArabic: string;
  quranTextId: string;
  quranTextAr: string;
  sunnahRef: string;
  sunnahTextId: string;
  sunnahTextAr: string;
  smartSolutionId: string;
  smartSolutionAr: string;
}

interface SdgDomainItem {
  id: Exclude<SdgId, 'all'>;
  numberLabel: string;
  code: string;
  title: string;
  titleAr: string;
  roleTitle: string;
  roleTitleAr: string;
  summary: string;
  summaryAr: string;
  capabilities: SdgCapability[];
  foundation: QuranSunnahFoundation;
  linkedPillar: PillarType;
  linkedPillarLabel: string;
  linkedPillarLabelAr: string;
  linkedStudioTab?: 'forge' | 'orchestrator' | 'infra' | 'finops';
  linkedStudioLabel?: string;
  linkedStudioLabelAr?: string;
  matrixFocus: string;
  matrixFocusAr: string;
  matrixComponents: string;
  matrixComponentsAr: string;
  matrixMetrics: string;
  matrixMetricsAr: string;
  accentText: string;
  icon: React.FC<{ className?: string }>;
}

const SDG_DOMAINS: SdgDomainItem[] = [
  {
    id: 'sdg9',
    numberLabel: '01',
    code: 'SDG 9',
    title: 'Industri, Inovasi, dan Infrastruktur',
    titleAr: 'الصناعة والابتكار والبنية التحتية',
    roleTitle: 'Pilar Utama Arsitektur Sistem',
    roleTitleAr: 'الركيزة الأساسية لهندسة النظام',
    summary:
      'SDG 9 menjadi fondasi teknis bagi pembangunan infrastruktur cloud dan SuperApp ABDICity.cloud yang tangguh, inklusif, hemat energi, dan berkelanjutan.',
    summaryAr:
      'يشكّل الهدف التاسع الأساس التقني لبناء البنية التحتية السحابية ومنصة ABDICity.cloud لتكون مرنة وشاملة وموفرة للطاقة ومستدامة.',
    capabilities: [
      {
        title: 'Arsitektur Cloud-Native & Efisiensi Energi (Green Computing)',
        titleAr: 'بنية سحابية أصلية وكفاءة الطاقة (الحوسبة الخضراء)',
        description:
          'Penerapan arsitektur microservices, kontainerisasi, dan auto-scaling memastikan sumber daya komputasi menyesuaikan beban trafik (lonjakan waktu sholat, Ramadan, atau kajian akbar), sehingga menekan jejak karbon pusat data.',
        descriptionAr:
          'تطبيق الخدمات المصغرة والحاويات والتوسع التلقائي يضمن استخدام الموارد حسب ضغط الحركة (أوقات الصلاة ورمضان والمجالس الكبرى) لتقليل البصمة الكربونية.'
      },
      {
        title: 'Konektivitas Inklusif (Offline-First & Low-Bandwidth)',
        titleAr: 'اتصال شامل (الأولوية للعمل دون إنترنت والنطاق المنخفض)',
        description:
          'Infrastruktur API dan aplikasi klien dirancang ringan agar tetap optimal diakses dari wilayah keterbatasan jaringan internet (daerah 3T), menjembatani kesenjangan digital akses dakwah dan layanan umat.',
        descriptionAr:
          'تصميم واجهات برمجة خفيفة وتطبيق عميل سريع للعمل بكفاءة في المناطق ذات الشبكات الضعيفة لسد الفجوة الرقمية في الخدمات الإسلامية.'
      },
      {
        title: 'Interoperabilitas Ekosistem (Open API)',
        titleAr: 'التوافق التشغيلي للمنظومة (Open API)',
        description:
          'Menyediakan gerbang integrasi terbuka bagi lembaga zakat, pesantren, masjid, dan UMKM syariah agar terhubung ke dalam satu ekosistem digital terpadu.',
        descriptionAr:
          'توفير بوابات تكامل مفتوحة لمؤسسات الزكاة والمعاهد والمساجد والمشاريع الشرعية للاندماج في منظومة رقمية موحدة.'
      }
    ],
    foundation: {
      quranRef: "QS. Al-Isra' [17]: 26–27",
      quranArabic: 'وَلَا تُبَذِّرْ تَبْذِيرًا ۝ إِنَّ الْمُبَذِّرِينَ كَانُوا إِخْوَانَ الشَّيَاطِينِ',
      quranTextId:
        'Larangan pemborosan (tabdzir) menjadi prinsip dasar Green Computing dan auto-scaling agar setiap watt energi server serta dana wakaf teknologi terserap tepat guna tanpa mubazir.',
      quranTextAr:
        'النهي عن التبذير أصلٌ في الحوسبة الخضراء والتوسع التلقائي لتوفير طاقة الخوادم وموارد الوقف التقني.',
      sunnahRef: 'HR. Al-Baihaqi & Abu Ya’la (Prinsip Itqan)',
      sunnahTextId:
        '“Sesungguhnya Allah mencintai jika salah seorang di antara kalian melakukan suatu amal/pekerjaan, ia menyempurnakannya dengan itqan (presisi, unggul, dan cermat).”',
      sunnahTextAr: '«إِنَّ اللَّهَ تَعَالَى يُحِبُّ إِذَا عَمِلَ أَحَدُكُمْ عَمَلًا أَنْ يُتْقِنَهُ»',
      smartSolutionId:
        'Solusi Cerdas Berdaya: Cloud Run Auto-Scaling hemat daya + Edge Sync ringan (<48 kbps) agar pesantren dan masjid daerah 3T tetap terhubung setara.',
      smartSolutionAr:
        'الحل الذكي: توسع تلقائي موفّر للطاقة مع مزامنة طرفية خفيفة لربط المساجد والمعاهد في المناطق النائية.'
    },
    linkedPillar: 'platform',
    linkedPillarLabel: 'Buka Arsitektur Cloud & IaC',
    linkedPillarLabelAr: 'فتح البنية السحابية و IaC',
    linkedStudioTab: 'infra',
    linkedStudioLabel: 'Topologi Cloud & FinOps',
    linkedStudioLabelAr: 'الطوبولوجيا السحابية و FinOps',
    matrixFocus: 'SDG 9 (Infrastruktur & Inovasi)',
    matrixFocusAr: 'الهدف 9 (البنية التحتية والابتكار)',
    matrixComponents: 'Cloud Auto-Scaling, Edge Caching, Offline-Sync Engine',
    matrixComponentsAr: 'التوسع السحابي التلقائي، التخزين الطرفي، محرك المزامنة دون إنترنت',
    matrixMetrics: 'Efisiensi penggunaan server (PUE), persentase akses sukses di jaringan lambat (3T).',
    matrixMetricsAr: 'كفاءة استخدام الخوادم (PUE)، ونسبة نجاح الوصول في الشبكات البطيئة.',
    accentText: 'text-emerald-800 dark:text-emerald-300',
    icon: Server
  },
  {
    id: 'sdg11',
    numberLabel: '02',
    code: 'SDG 11',
    title: 'Kota dan Permukiman yang Berkelanjutan',
    titleAr: 'مدن ومجتمعات محلية مستدامة',
    roleTitle: 'Konsep Islamic Smart City',
    roleTitleAr: 'مفهوم المدينة الإسلامية الذكية',
    summary:
      'Selaras dengan identitas ABDICity, platform mentransformasi masjid dan komunitas lokal menjadi simpul tata kelola perkotaan dan permukiman yang cerdas serta tangguh.',
    summaryAr:
      'بالتوافق مع هوية ABDICity، تحول المنصة المساجد والمجتمعات المحلية إلى مراكز حوكمة حضرية ذكية ومرنة.',
    capabilities: [
      {
        title: 'Digitalisasi Manajemen Masjid & Komunitas',
        titleAr: 'رقمنة إدارة المساجد والمجتمع المحلي',
        description:
          'Sistem informasi geografis (GIS) dan direktori masjid pintar memetakan kebutuhan sosial warga secara real-time, mulai dari distribusi pangan, layanan ambulans umat, hingga tanggap darurat bencana berbasis masjid.',
        descriptionAr:
          'نظام معلومات جغرافي (GIS) ودليل مساجد ذكي لرصد الاحتياجات الاجتماعية آنياً كالإغاثة الغذائية والإسعاف والاستجابة للطوارئ انطلاقاً من المسجد.'
      },
      {
        title: 'Tata Kelola Lingkungan Berbasis Komunitas (Eco-Mosque)',
        titleAr: 'الحوكمة البيئية المجتمعية (المسجد الصديق للبيئة)',
        description:
          'Fitur pelaporan dan kampanye eco-mosque mencakup pengelolaan sampah terpadu, konservasi dan hemat air wudu, serta adopsi energi terbarukan di lingkungan permukiman Muslim.',
        descriptionAr:
          'ميزات التقارير وحملات المسجد الأخضر لإدارة النفايات وترشيد مياه الوضوء والطاقة المتجددة في الأحياء السكنية.'
      }
    ],
    foundation: {
      quranRef: 'QS. At-Taubah [9]: 18 & QS. Al-A’raf [7]: 31',
      quranArabic: 'إِنَّمَا يَعْمُرُ مَسَاجِدَ اللَّهِ مَنْ آمَنَ بِاللَّهِ وَالْيَوْمِ الْآخِرِ',
      quranTextId:
        'Memakmurkan masjid bukan hanya fisik bangunan, melainkan menjadikannya pusat kemaslahatan warga dan menjaga kelestarian alam tanpa berlebih-lebihan.',
      quranTextAr:
        'عمارة المساجد تشمل جعلها مراكز خدمة للمجتمع والحفاظ على الموارد دون إسراف.',
      sunnahRef: 'HR. Ahmad & Ibnu Majah (Hemat Air Wudu)',
      sunnahTextId:
        '“Janganlah engkau berlebih-lebihan (dalam menggunakan air), sekalipun engkau berada di tepi sungai yang mengalir.” Serta keutamaan menanam pohon sebagai sedekah jariah lingkungan.',
      sunnahTextAr: '«لَا تُسْرِفْ فِي الْمَاءِ وَلَوْ كُنْتَ عَلَى نَهَرٍ جَارٍ»',
      smartSolutionId:
        'Solusi Cerdas Berdaya: Peta GIS Masjid Terdekat untuk tanggap darurat umat & telemetri Eco-Mosque (hemat air wudu + surya atap Net-Zero).',
      smartSolutionAr:
        'الحل الذكي: خرائط المساجد للاستجابة الطارئة ومستشعرات المسجد البيئي لترشيد المياه والطاقة الشمسية.'
    },
    linkedPillar: 'berjamaah',
    linkedPillarLabel: 'Eksplorasi Pilar 3. Berjamaah',
    linkedPillarLabelAr: 'استكشاف ركيزة ٣. الجماعة',
    matrixFocus: 'SDG 11 (Smart & Sustainable City)',
    matrixFocusAr: 'الهدف 11 (المدن الذكية والمستدامة)',
    matrixComponents: 'Geospatial Engine (GIS), Sistem Tanggap Darurat Berbasis Masjid',
    matrixComponentsAr: 'المحرك الجغرافي (GIS)، نظام الاستجابة للطوارئ المرتكز على المسجد',
    matrixMetrics: 'Jumlah masjid terintegrasi, kecepatan respons bantuan sosial berbasis lokasi.',
    matrixMetricsAr: 'عدد المساجد المتكاملة، وسرعة الاستجابة للمساعدات الاجتماعية حسب الموقع.',
    accentText: 'text-teal-800 dark:text-teal-300',
    icon: Building2
  },
  {
    id: 'sdg1_8',
    numberLabel: '03',
    code: 'SDG 1 & 8',
    title: 'Tanpa Kemiskinan & Pertumbuhan Ekonomi Layak',
    titleAr: 'القضاء على الفقر والعمل اللائق ونمو الاقتصاد',
    roleTitle: 'Ekonomi Umat & ZISWAF Berjamaah',
    roleTitleAr: 'اقتصاد الأمة والزكاة والوقف الجماعي',
    summary:
      'Melalui semangat Berjamaah, infrastruktur transaksi dan fintech syariah dalam SuperApp diarahkan untuk menggerakkan kemandirian ekonomi umat secara berkeadilan.',
    summaryAr:
      'بروح الجماعة، تُوجّه البنية التحتية للمعاملات والتقنية المالية الشرعية نحو تمكين الاقتصاد المجتمعي بعدالة واستقلالية.',
    capabilities: [
      {
        title: 'Infrastruktur ZISWAF Digital Transparan',
        titleAr: 'بنية رقمية شفافة للزكاة والصدقات والأوقاف (ZISWAF)',
        description:
          'Integrasi sistem pembayaran instan dan pencatatan berbasis ledger yang transparan untuk Zakat, Infak, Sedekah, dan Wakaf, memastikan penyaluran tepat sasaran kepada mustahik berbasis data geospasial.',
        descriptionAr:
          'تكامل الدفع الفوري وسجل حسابات شفاف للزكاة والإنفاق والوقف لضمان وصول الدعم بدقة للمستحقين عبر البيانات الجغرافية.'
      },
      {
        title: 'Ekosistem Marketplace & Rantai Pasok Halal',
        titleAr: 'منظومة السوق وسلاسل الإمداد الحلال',
        description:
          'Menyediakan platform niaga digital bagi pelaku UMKM lokal tanpa biaya perantara yang mencekik, sekaligus mendukung verifikasi sertifikasi dan pelacakan produk halal.',
        descriptionAr:
          'توفير منصة تجارة رقمية للمشاريع الصغيرة دون رسوم وساطة مجحفة، مع دعم التحقق من شهادات الحلال وتتبع المكونات.'
      }
    ],
    foundation: {
      quranRef: 'QS. Al-Baqarah [2]: 275 & QS. Al-Hasyr [59]: 7',
      quranArabic: 'وَأَحَلَّ اللَّهُ الْبَيْعَ وَحَرَّمَ الرِّبَا ۖ كَيْ لَا يَكُونَ دُولَةً بَيْنَ الْأَغْنِيَاءِ مِنكُمْ',
      quranTextId:
        'Pengharaman riba sekaligus perintah pemerataan kekayaan agar harta tidak hanya berputar di kalangan elite, melainkan memberdayakan mustahik menjadi muzakki.',
      quranTextAr:
        'تحريم الربا وتوزيع الثروة بالعدل حتى لا تبقى محصورة في فئة دون المستحقين.',
      sunnahRef: 'HR. Bukhari & Muslim (Kemandirian & Kejujuran Niaga)',
      sunnahTextId:
        '“Tangan di atas (yang memberi/berdaya) lebih baik daripada tangan di bawah.” Dan sabda beliau: “Pedagang yang jujur lagi terpercaya bersama para nabi, shiddiqin, dan syuhada.” (HR. Tirmidzi)',
      sunnahTextAr: '«الْيَدُ الْعُلْيَا خَيْرٌ مِنَ الْيَدِ السُّفْلَى»',
      smartSolutionId:
        'Solusi Cerdas Berdaya: Ledger ZISWAF transparan berbasis 8 asnaf geospasial + Forum Syirkah & Halal Vision AI untuk akselerasi UMKM halal bebas riba.',
      smartSolutionAr:
        'الحل الذكي: سجل زكاة ووقف شفاف مع منتدى الشراكة وماسح الحلال لتمكين المشاريع بلا ربا.'
    },
    linkedPillar: 'bermuamalah',
    linkedPillarLabel: 'Eksplorasi Pilar 4. Bermuamalah',
    linkedPillarLabelAr: 'استكشاف ركيزة ٤. المعاملات',
    linkedStudioTab: 'forge',
    linkedStudioLabel: 'Buka Pilar 2. Bersyariah',
    linkedStudioLabelAr: 'فتح ركيزة ٢. الشريعة',
    matrixFocus: 'SDG 1 & 8 (Ekonomi & ZISWAF)',
    matrixFocusAr: 'الهدفان 1 و 8 (الاقتصاد والزكاة والوقف)',
    matrixComponents: 'Payment Gateway Syariah, Transparent Ledger, UMKM Hub',
    matrixComponentsAr: 'بوابة الدفع الشرعية، السجل المالي الشفاف، مركز المشاريع الصغيرة',
    matrixMetrics: 'Volume transaksi UMKM lokal, rasio ketepatan distribusi ZISWAF ke mustahik.',
    matrixMetricsAr: 'حجم معاملات المشاريع المحلية، ونسبة دقة توزيع الزكاة والأوقاف.',
    accentText: 'text-amber-800 dark:text-amber-300',
    icon: HeartHandshake
  },
  {
    id: 'sdg4',
    numberLabel: '04',
    code: 'SDG 4',
    title: 'Pendidikan Berkualitas',
    titleAr: 'التعليم الجيد',
    roleTitle: 'Ekosistem Dakwah & Literasi Cerdas',
    roleTitleAr: 'منظومة الدعوة والثقافة الذكية',
    summary:
      'Kecerdasan buatan (AI) dimanfaatkan untuk mempersonalisasi pembelajaran Islam dan dakwah yang moderat, terverifikasi, dan mencerahkan bagi seluruh lapisan jamaah.',
    summaryAr:
      'توظيف الذكاء الاصطناعي لتخصيص مسارات التعلم الإسلامي والدعوة المعتدلة الموثوقة لجميع فئات المجتمع.',
    capabilities: [
      {
        title: 'Kurikulum Dakwah & Pembelajaran Adaptif (AI-Driven)',
        titleAr: 'مناهج دعوة وتعلم تكيّفي مدعوم بالذكاء الاصطناعي',
        description:
          'Mesin rekomendasi cerdas menyajikan materi kajian, literasi Al-Qur’an, tafsir ringkas, dan ilmu keislaman terverifikasi sesuai tingkat pemahaman dan kebutuhan pengguna.',
        descriptionAr:
          'محرك توصية ذكي يقدم الدروس الدينية وتدبر القرآن والعلوم الشرعية الموثوقة وفق مستوى فهم المستخدم واحتياجاته.'
      },
      {
        title: 'Akses Pendidikan Terbuka (Open Learning Access)',
        titleAr: 'إتاحة التعليم المفتوح',
        description:
          'Infrastruktur streaming berbiaya rendah dan repositori digital bagi madrasah, majelis taklim, dan lembaga pendidikan Islam hingga pelosok.',
        descriptionAr:
          'بنية بث منخفضة التكلفة ومستودع رقمي للمدارس والمجالس العلمية والمؤسسات التعليمية الإسلامية.'
      }
    ],
    foundation: {
      quranRef: "QS. Al-'Alaq [96]: 1–5 & QS. An-Nahl [16]: 125",
      quranArabic: 'ادْعُ إِلَىٰ سَبِيلِ رَبِّكَ بِالْحِكْمَةِ وَالْمَوْعِظَةِ الْحَسَنَةِ',
      quranTextId:
        'Perintah membaca, meneliti dengan pena/teknologi (Al-‘Alaq), dan menyeru dengan hikmah serta pengajaran yang baik dan bijaksana (An-Nahl).',
      quranTextAr: 'أمر القراءة والتعلم بالقلم والدعوة بالحكمة والموعظة الحسنة.',
      sunnahRef: 'HR. Bukhari & HR. Ibnu Majah',
      sunnahTextId:
        '“Sebaik-baik kalian adalah yang mempelajari Al-Qur’an dan mengajarkannya.” (HR. Bukhari) serta kewajiban menuntut ilmu sepanjang hayat bagi setiap Muslim.',
      sunnahTextAr: '«خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ»',
      smartSolutionId:
        'Solusi Cerdas Berdaya: Daily Ayat + Mode Baca refleksi, Murottal Alafasy, Hadits Harian, dan Tanya AI Ustadz yang merujuk langsung Al-Qur’an & Hadits Shahih.',
      smartSolutionAr:
        'الحل الذكي: آية اليوم مع وضع القراءة، الحديث اليومي، واستشارات الشيخ الذكي الموثقة بالقرآن والسنة.'
    },
    linkedPillar: 'berdakwah',
    linkedPillarLabel: 'Eksplorasi Pilar 1. Berdakwah',
    linkedPillarLabelAr: 'استكشاف ركيزة ١. الدعوة',
    matrixFocus: 'SDG 4 (Pendidikan & Dakwah)',
    matrixFocusAr: 'الهدف 4 (التعليم والدعوة)',
    matrixComponents: 'AI Content Personalization, LMS Berjamaah, Low-Bitrate Streaming',
    matrixComponentsAr: 'تخصيص المحتوى بالذكاء الاصطناعي، نظام التعلم الجماعي، بث منخفض البيانات',
    matrixMetrics: 'Tingkat penyelesaian modul belajar, jangkauan literasi digital umat.',
    matrixMetricsAr: 'معدل إتمام الوحدات التعليمية، ونطاق انتشار محو الأمية الرقمية.',
    accentText: 'text-sky-800 dark:text-sky-300',
    icon: BookOpen
  },
  {
    id: 'sdg16_17',
    numberLabel: '05',
    code: 'SDG 16 & 17',
    title: 'Perdamaian, Keadilan, Kelembagaan & Kemitraan',
    titleAr: 'السلام والعدل والمؤسسات القوية وعقد الشراكات',
    roleTitle: 'Tata Kelola Amanah & Kolaborasi Lintas Pihak',
    roleTitleAr: 'الحوكمة الموثوقة والشراكة المؤسسية',
    summary:
      'Menjamin ruang digital yang sejuk, bebas disinformasi, terlindungi secara keamanan siber, serta terbuka untuk kolaborasi multi-lembaga.',
    summaryAr:
      'ضمان فضاء رقمي هادئ خالٍ من التضليل ومحمي سيبرانياً، ومفتوح للتعاون متعدد الجهات.',
    capabilities: [
      {
        title: 'Moderasi Konten & Keamanan Data (Trust & Safety)',
        titleAr: 'تنظيم المحتوى وأمن البيانات (الثقة والأمان)',
        description:
          'Algoritma kecerdasan buatan menyaring ujaran kebencian dan disinformasi, menjaga ruang digital tetap sejuk, sekaligus melindungi privasi data jamaah dengan standar keamanan Zero-Trust.',
        descriptionAr:
          'خوارزميات ذكاء اصطناعي لتنقية خطاب الكراهية والتضليل، مع حماية خصوصية بيانات المصلين وفق معايير انعدام الثقة (Zero-Trust).'
      },
      {
        title: 'Kemitraan Lintas Pemangku Kepentingan (SDG 17)',
        titleAr: 'الشراكة عبر الأطراف الفاعلة (الهدف 17)',
        description:
          'Arsitektur multi-tenant memungkinkan kolaborasi lintas ormas Islam, pemerintah daerah, akademisi, dan sektor swasta dalam satu platform infrastruktur bersama.',
        descriptionAr:
          'بنية متعددة المستأجرين تتيح التعاون بين المؤسسات الإسلامية والجهات الحكومية والأكاديميين والقطاع الخاص في منصة واحدة.'
      }
    ],
    foundation: {
      quranRef: "QS. Al-Ma'idah [5]: 2 & QS. Al-Hujurat [49]: 6",
      quranArabic: 'وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ ۖ وَلَا تَعَاوَنُوا عَلَى الْإِثْمِ وَالْعُدْوَانِ',
      quranTextId:
        'Kolaborasi dalam kebajikan dan takwa (Ta’awun) menjadi ruh kemitraan SDG 17, sedangkan kewajiban tabayyun (verifikasi fakta) menjaga keamanan informasi jamaah.',
      quranTextAr:
        'التعاون على البر والتقوى وواجب التبيّن لضمان موثوقية المعلومات وحفظ الأمانة.',
      sunnahRef: 'HR. Ahmad & Thabrani (Kemanfaatan Sosial)',
      sunnahTextId:
        '“Sebaik-baik manusia adalah yang paling bermanfaat bagi manusia lainnya.” Serta prinsip amanah: “Setiap kalian adalah pemimpin yang akan dimintai pertanggungjawaban.” (HR. Bukhari & Muslim)',
      sunnahTextAr: '«خَيْرُ النَّاسِ أَنْفَعُهُمْ لِلنَّاسِ»',
      smartSolutionId:
        'Solusi Cerdas Berdaya: AI Tabayyun Filtering + Zero-Trust Data Governance + Multi-Tenant Open API bagi ormas, pemda, masjid, dan akademisi.',
      smartSolutionAr:
        'الحل الذكي: محرك تثبّت بالذكاء الاصطناعي وحوكمة Zero-Trust وواجهات متعددة الشركاء.'
    },
    linkedPillar: 'bersyariah',
    linkedPillarLabel: 'Eksplorasi Pilar 2. Bersyariah',
    linkedPillarLabelAr: 'استكشاف ركيزة ٢. الشريعة',
    linkedStudioTab: 'orchestrator',
    linkedStudioLabel: 'Orkestrator 4B Kaffah',
    linkedStudioLabelAr: 'منسق ٤ب الكافة',
    matrixFocus: 'SDG 16 & 17 (Tata Kelola & Kemitraan)',
    matrixFocusAr: 'الهدفان 16 و 17 (الحوكمة والشراكات)',
    matrixComponents: 'Zero-Trust Security, AI Content Moderation, Multi-Tenant Open API',
    matrixComponentsAr: 'أمن Zero-Trust، إشراف المحتوى بالذكاء الاصطناعي، واجهات API متعددة المستأجرين',
    matrixMetrics: 'Tingkat kepatuhan privasi data, jumlah mitra institusi dan masjid terhubung.',
    matrixMetricsAr: 'مستوى الامتثال لخصوصية البيانات، وعدد المؤسسات والمساجد الشريكة.',
    accentText: 'text-indigo-800 dark:text-indigo-300',
    icon: ShieldCheck
  }
];

interface SmartSolutionPreset {
  id: string;
  labelId: string;
  labelAr: string;
  prompt: string;
  fallbackAnswer: string;
}

const QURAN_SUNNAH_SOLUTIONS: SmartSolutionPreset[] = [
  {
    id: 'sol-masjid',
    labelId: 'Masjid Mandiri Pangan, Air & Surya (SDG 11)',
    labelAr: 'مسجد مكتفٍ بالغذاء والمياه والطاقة الشمسية',
    prompt:
      'Berikan solusi cerdas berdaya terbaik berbasis Al-Qur’an dan Sunnah untuk mengembangkan Masjid Pintar Mandiri (Eco-Mosque, hemat air wudu, energi surya, dan lumbung pangan warga) pada arsitektur ABDICity.cloud 4B.',
    fallbackAnswer: `Assalamu'alaikum Warahmatullahi Wabarakatuh.

Landasan Al-Qur'an & Sunnah:
1. QS. At-Taubah [9]: 18 — Memakmurkan masjid sebagai pusat ibadah dan kemaslahatan sosial umat.
2. HR. Ahmad & Ibnu Majah — Larangan boros air meski di tepi sungai mengalir (fondasi sensor konservasi air wudu).
3. HR. Bukhari & Muslim — Anjuran menanam dan menjaga kelestarian lingkungan bernilai sedekah jariah.

Solusi Cerdas Berdaya 4B Kaffah ABDICity.cloud:
- Berdakwah: Kampanye khutbah & poster Eco-Mosque tentang adab hemat energi dan air dalam Islam.
- Bersyariah: Alokasi Wakaf Produktif Panel Surya dan filter air wudu via akad transparan 0% riba.
- Berjamaah: Pemetaan kebutuhan pangan warga dan layanan tanggap darurat real-time pada Peta GIS Masjid.
- Bermuamalah: Pengolahan limbah organik/kompos jamaah menjadi produk bernilai ekonomi bagi UMKM masjid.

Wassalamu'alaikum Warahmatullahi Wabarakatuh.`
  },
  {
    id: 'sol-ekonomi',
    labelId: 'Ekonomi UMKM Halal & ZISWAF Tanpa Riba (SDG 1 & 8)',
    labelAr: 'اقتصاد المشاريع الحلال والزكاة بلا ربا',
    prompt:
      'Berikan solusi cerdas berdaya terbaik berbasis Al-Qur’an dan Sunnah untuk memberdayakan UMKM Halal tanpa riba melalui ledger ZISWAF transparan dan pemindai Halal Vision AI di ABDICity.cloud.',
    fallbackAnswer: `Assalamu'alaikum Warahmatullahi Wabarakatuh.

Landasan Al-Qur'an & Sunnah:
1. QS. Al-Baqarah [2]: 275 & QS. Al-Hasyr [59]: 7 — Allah menghalalkan jual beli, mengharamkan riba, dan memerintahkan pemerataan distribusi harta.
2. HR. Bukhari & Muslim — "Tangan di atas lebih baik daripada tangan di bawah" (mendorong transformasi mustahik menjadi pelaku usaha mandiri).

Solusi Cerdas Berdaya 4B Kaffah ABDICity.cloud:
- Berdakwah: Edukasi literasi muamalah bebas riba dan gharar di majelis taklim.
- Bersyariah: Audit kontrak usaha menggunakan Analisis Akad AI dan penyaluran modal bergulir Qardhul Hasan.
- Berjamaah: Direktori UMKM binaan masjid yang terhubung langsung dengan kebutuhan logistik jamaah.
- Bermuamalah: Validasi bahan & sertifikasi produk melalui Halal Vision Scanner serta pembiayaan gotong royong di Forum Syirkah.

Wassalamu'alaikum Warahmatullahi Wabarakatuh.`
  },
  {
    id: 'sol-cloud',
    labelId: 'Green Computing & Konektivitas 3T (SDG 9)',
    labelAr: 'الحوسبة الخضراء والاتصال بالمناطق النائية',
    prompt:
      'Bagaimana prinsip Al-Qur’an (larangan tabdzir QS. Al-Isra 26-27) dan Sunnah (Itqan dalam bekerja) diterapkan menjadi solusi arsitektur Cloud-Native, Green Computing, dan akses wilayah 3T pada ABDICity.cloud?',
    fallbackAnswer: `Assalamu'alaikum Warahmatullahi Wabarakatuh.

Landasan Al-Qur'an & Sunnah:
1. QS. Al-Isra' [17]: 26–27 — Larangan keras pemborosan (tabdzir) menuntun arsitektur Anti-Tabdzir dalam komputasi cloud.
2. HR. Al-Baihaqi — Anjuran Itqan (bekerja dengan presisi, standar kualitas tertinggi, dan efisiensi optimal).

Solusi Cerdas Berdaya 4B Kaffah ABDICity.cloud:
- Cloud Run Auto-Scaling & Scale-to-Zero: Kapasitas server naik otomatis saat waktu sholat/Ramadan dan menyusut saat lengang sehingga hemat energi (PUE rendah).
- Offline-First & Low-Bandwidth 3T: Kompresi payload dan edge caching agar jadwal sholat, Al-Qur'an, dan materi dakwah tetap lancar di daerah minim sinyal.
- Open API Terpadu: Menghubungkan pesantren, masjid pelosok, dan lembaga zakat tanpa duplikasi biaya infrastruktur.

Wassalamu'alaikum Warahmatullahi Wabarakatuh.`
  }
];

const ARCHITECTURE_PIPELINE = [
  { step: '01', label: 'Cloud-Native', noteId: 'Auto-Scaling Hemat Energi', noteAr: 'توسع تلقائي موفر للطاقة' },
  { step: '02', label: 'Microservices', noteId: 'Modular & Tangguh 3T', noteAr: 'وحدات مرنة للمناطق النائية' },
  { step: '03', label: 'AI Engine', noteId: 'Gemini 4 + Tabayyun', noteAr: 'ذكاء اصطناعي منضبط شرعياً' },
  { step: '04', label: 'FinTech Syariah', noteId: 'Ledger ZISWAF 0% Riba', noteAr: 'سجل زكاة ووقف بلا ربا' },
  { step: '05', label: 'IoT Smart City', noteId: 'GIS & Eco-Mosque', noteAr: 'خرائط ومستشعرات المسجد' }
];

const CORE_SPIRITUAL_PILLARS = [
  {
    title: 'Berjamaah',
    titleAr: 'الجماعة والتكافل',
    dalil: "QS. Al-Ma'idah [5]: 2 · HR. Ahmad",
    descId: 'Sinergi lintas masjid, jamaah, ormas, dan pemda dalam satu ekosistem kolaboratif.',
    descAr: 'تكامل المساجد والمجتمع والمؤسسات في منظومة تعاونية موحدة.'
  },
  {
    title: 'Berkelanjutan',
    titleAr: 'الاستدامة والأمانة',
    dalil: "QS. Al-Isra' [17]: 27 · HR. Ibnu Majah",
    descId: 'Green Computing bebas tabdzir, hemat air wudu, energi surya, dan akses inklusif 3T.',
    descAr: 'حوسبة خضراء بلا تبذير مع ترشيد المياه والطاقة الشمسية.'
  },
  {
    title: 'Berkah',
    titleAr: 'البركة والعدل',
    dalil: 'QS. Al-Baqarah [2]: 275 · HR. Bukhari',
    descId: 'Muamalah halal bebas riba, pemberdayaan mustahik, dan ilmu Al-Qur’an yang mencerahkan.',
    descAr: 'معاملات حلال بلا ربا وتمكين المستحقين ونشر العلم النافع.'
  }
];

export const SdgImpactFramework: React.FC<SdgImpactFrameworkProps> = ({
  onNavigatePillar,
  onSwitchWorkspaceTab
}) => {
  const { isArabic } = useI18n();
  const [selectedSdg, setSelectedSdg] = useState<SdgId>('all');
  const [targetMosques, setTargetMosques] = useState<number>(120);
  const [lowBandwidthRatio, setLowBandwidthRatio] = useState<number>(35);
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [showBlueprintModal, setShowBlueprintModal] = useState(false);

  // Interactive Al-Qur'an & Sunnah Smart Solution Advisor State
  const [solutionQuery, setSolutionQuery] = useState('');
  const [activePresetId, setActivePresetId] = useState<string>(QURAN_SUNNAH_SOLUTIONS[0].id);
  const [solutionAnswer, setSolutionAnswer] = useState<string>(QURAN_SUNNAH_SOLUTIONS[0].fallbackAnswer);
  const [isLoadingSolution, setIsLoadingSolution] = useState(false);

  const filteredDomains = useMemo(() => {
    if (selectedSdg === 'all') return SDG_DOMAINS;
    return SDG_DOMAINS.filter((item) => item.id === selectedSdg);
  }, [selectedSdg]);

  const impactProjection = useMemo(() => {
    const activeJamaah = targetMosques * 450;
    const savedCarbonKg = Math.round(targetMosques * 14.5);
    const regions3TReached = Math.max(1, Math.round((targetMosques * lowBandwidthRatio) / 100));
    const monthlyZiswafVolumeM = Math.round(targetMosques * 18.5);
    return {
      activeJamaah,
      savedCarbonKg,
      regions3TReached,
      monthlyZiswafVolumeM
    };
  }, [targetMosques, lowBandwidthRatio]);

  const handleCopyBrief = () => {
    const lines = [
      "ABDICity.cloud — Solusi Cerdas Berdaya Al-Qur'an, Sunnah & SDGs 4B Kaffah",
      '============================================================================',
      ...SDG_DOMAINS.map(
        (d) =>
          `${d.numberLabel}. ${d.code}: ${d.title} (${d.roleTitle})\n   Dalil: ${d.foundation.quranRef} & ${d.foundation.sunnahRef}\n   Solusi: ${d.foundation.smartSolutionId}\n   Komponen: ${d.matrixComponents}\n   Indikator: ${d.matrixMetrics}`
      ),
      '',
      'Kompas Arsitektural: ESG/SDG Compliant & Rahmatan lil Alamin.'
    ];
    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedBrief(true);
    setTimeout(() => setCopiedBrief(false), 2000);
  };

  const handleAskQuranSunnahSolution = async (customPrompt?: string, fallbackText?: string) => {
    const q = (customPrompt || solutionQuery).trim();
    if (!q || isLoadingSolution) return;

    setIsLoadingSolution(true);
    try {
      const res = await fetch('/api/gemini/consult', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `${q} (Konteks: Infrastruktur SuperAplikasi ABDICity.cloud 4B Kaffah — Berdakwah, Bersyariah, Berjamaah, Bermuamalah & SDGs 1, 4, 8, 9, 11, 16, 17)`,
          category: "Al-Qur'an, Sunnah & Arsitektur SDGs 4B Kaffah"
        })
      });
      const data = await res.json();
      if (!res.ok || !data.response) {
        if (fallbackText) {
          setSolutionAnswer(fallbackText);
        } else {
          setSolutionAnswer(QURAN_SUNNAH_SOLUTIONS[0].fallbackAnswer);
        }
      } else {
        setSolutionAnswer(data.response);
        if (!customPrompt) setSolutionQuery('');
      }
    } catch {
      setSolutionAnswer(fallbackText || QURAN_SUNNAH_SOLUTIONS[0].fallbackAnswer);
    } finally {
      setIsLoadingSolution(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* STRATEGIC FRAMEWORK OVERVIEW */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-2.5 max-w-3xl">
            <div className="text-xs font-medium text-emerald-800 dark:text-emerald-400">
              {isArabic
                ? 'بسم الله الرحمن الرحيم · الحلول الذكية المستندة للقرآن والسنة'
                : "Bismillahirrahmaanirrahiim · Solusi Cerdas Berdaya Al-Qur'an & Sunnah"}
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
              {isArabic
                ? 'دور أهداف التنمية المستدامة والهدي النبوي في تطوير البنية التحتية لمنصة ABDICity.cloud'
                : "Peranan SDGs & Landasan Al-Qur'an–Sunnah pada Infrastruktur ABDICity.cloud 4B Kaffah"}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isArabic
                ? 'تكامل معماري يجمع بين أهداف التنمية المستدامة وضوابط القرآن الكريم والسنة النبوية لبناء منصة مدن إسلامية ذكية متمحورة حول الجماعة والاستدامة والبركة.'
                : "Memadukan kompas Sustainable Development Goals (SDGs) dengan tuntunan Al-Qur'an dan Sunnah yang shahih agar infrastruktur SuperAplikasi ABDICity.cloud kokoh secara teknis, berdampak sosial terukur, serta melahirkan peradaban Berjamaah, Berkelanjutan, dan Berkah."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onSwitchWorkspaceTab('sdg-metrics')}
              className="px-4 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold flex items-center gap-2 transition-colors"
            >
              <Activity className="w-3.5 h-3.5" />
              <span>{isArabic ? 'فتح لوحة مؤشرات ESG الحية' : 'Buka Dasbor Metrik ESG Real-Time'}</span>
            </button>
            <button
              type="button"
              onClick={handleCopyBrief}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2 transition-colors"
            >
              {copiedBrief ? (
                <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>
                {copiedBrief
                  ? isArabic
                    ? 'تم النسخ'
                    : 'Ringkasan Tersalin'
                  : isArabic
                  ? 'نسخ ملخص المعمارية'
                  : 'Salin Ringkasan SDGs'}
              </span>
            </button>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl overflow-x-auto scrollbar-none max-w-full">
            <button
              type="button"
              onClick={() => setSelectedSdg('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedSdg === 'all'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {isArabic ? 'جميع الأهداف (5 ركائز)' : 'Semua Fokus SDGs (5 Pilar)'}
            </button>
            {SDG_DOMAINS.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => setSelectedSdg(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedSdg === item.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.code}
              </button>
            ))}
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400">
            {isArabic
              ? 'الربط المباشر: الجماعة · الاستدامة · البركة'
              : 'Nilai Inti: Berjamaah · Berkelanjutan · Berkah'}
          </div>
        </div>
      </section>

      {/* VISUAL BLUEPRINT + ARCHITECTURE PIPELINE + QURAN & SUNNAH TRIAD */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: Infographic Blueprint Attachment */}
          <div className="lg:col-span-5 space-y-2.5">
            <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
              <img
                src="/assets/aistudio/image_10770b0d.png"
                alt="Infografik Peranan SDGs dalam Pengembangan Software Infrastruktur ABDICity.cloud 4B"
                className="w-full h-64 sm:h-72 object-cover object-top"
              />
              <button
                type="button"
                onClick={() => setShowBlueprintModal(true)}
                className="absolute bottom-3 end-3 px-3 py-1.5 rounded-lg bg-slate-900/85 hover:bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Expand className="w-3.5 h-3.5" />
                <span>{isArabic ? 'تكبير المخطط' : 'Perbesar Cetak Biru'}</span>
              </button>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {isArabic
                ? 'المخطط المرجعي لبنية المنصة السحابية وركائز أهداف التنمية المستدامة 4B'
                : 'Diagram Referensi Arsitektur Infrastruktur Cloud & SuperAplikasi 4B ABDICity.cloud'}
            </div>
          </div>

          {/* Right: 3 Core Spiritual Pillars + 5-Stage Tech Pipeline */}
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-1">
              <div className="text-xs font-medium text-emerald-800 dark:text-emerald-400">
                {isArabic
                  ? 'جسر التقنية والشريعة · البنية المعمارية'
                  : 'Poros Peradaban Digital Rahmatan lil ‘Alamin'}
              </div>
              <h4 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                {isArabic
                  ? 'ركائز القيم الثلاث ومسار التقنية لمنصة ABDICity.cloud'
                  : "Triad Nilai Berjamaah–Berkelanjutan–Berkah & Pipeline Infrastruktur 4B"}
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {CORE_SPIRITUAL_PILLARS.map((val) => (
                <div
                  key={val.title}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5"
                >
                  <div className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                    {isArabic ? val.titleAr : val.title}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">{val.dalil}</div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {isArabic ? val.descAr : val.descId}
                  </p>
                </div>
              ))}
            </div>

            {/* 5-Stage Architecture Pipeline from the Diagram */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {isArabic ? 'مسار البنية التحتية للتطبيق الفائق 4B:' : 'Arsitektur SuperAplikasi 4B:'}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {ARCHITECTURE_PIPELINE.map((stage, sIdx) => (
                  <div
                    key={stage.step}
                    className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 relative"
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                      <span>{stage.step}</span>
                      {sIdx < ARCHITECTURE_PIPELINE.length - 1 && (
                        <ArrowRight className="w-3 h-3 text-slate-400 hidden sm:inline" />
                      )}
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                      {stage.label}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">
                      {isArabic ? stage.noteAr : stage.noteId}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE SOLUSI CERDAS BERDAYA AL-QUR'AN & SUNNAH ADVISOR */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-800 dark:text-emerald-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {isArabic
                  ? 'مستشار الحلول الذكية بالقرآن والسنة · Gemini 4'
                  : "Penasihat Solusi Cerdas Berdaya Al-Qur'an & Sunnah · Gemini 4"}
              </span>
            </div>
            <h4 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              {isArabic
                ? 'استكشف الحلول الشرعية والتقنية لمنظومة المدن الإسلامية الذكية'
                : "Rancang Solusi Cerdas Umat Berbasis Dalil Al-Qur'an, Hadits Shahih & Infrastruktur 4B"}
            </h4>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Presets & Custom Prompt */}
          <div className="lg:col-span-5 space-y-3">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              {isArabic ? 'سيناريوهات الحلول الفورية:' : 'Pilih Skenario Solusi Strategis:'}
            </div>
            <div className="space-y-2">
              {QURAN_SUNNAH_SOLUTIONS.map((preset) => {
                const isSelected = activePresetId === preset.id;
                return (
                  <button
                    type="button"
                    key={preset.id}
                    onClick={() => {
                      setActivePresetId(preset.id);
                      setSolutionAnswer(preset.fallbackAnswer);
                      handleAskQuranSunnahSolution(preset.prompt, preset.fallbackAnswer);
                    }}
                    className={`w-full text-start p-3 rounded-xl border text-xs transition-colors ${
                      isSelected
                        ? 'border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/40 text-slate-900 dark:text-white'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <div className="font-bold">{isArabic ? preset.labelAr : preset.labelId}</div>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 space-y-2 text-xs">
              <textarea
                rows={3}
                value={solutionQuery}
                onChange={(e) => setSolutionQuery(e.target.value)}
                placeholder={
                  isArabic
                    ? 'اكتب تساؤلك حول توظيف القرآن والسنة في حلول التكنولوجيا والزكاة والمساجد...'
                    : "Tanyakan solusi cerdas Al-Qur'an & Sunnah untuk tantangan masjid, UMKM, dakwah, atau lingkungan..."
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-700"
              />
              <button
                type="button"
                onClick={() => handleAskQuranSunnahSolution()}
                disabled={isLoadingSolution || !solutionQuery.trim()}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-50 text-white font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                {isLoadingSolution ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>{isArabic ? 'جاري التحليل الشرعي والتقني...' : 'Menyusun Solusi Dalil & 4B...'}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>
                      {isArabic
                        ? 'استخراج الحل الذكي بالقرآن والسنة'
                        : "Hasilkan Solusi Al-Qur'an & Sunnah"}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right: Guidance Output */}
          <div className="lg:col-span-7 p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 pb-2.5">
              <span className="font-semibold text-emerald-800 dark:text-emerald-300">
                {isArabic
                  ? 'التوجيه المنهجي بالقرآن والسنة الصحيحة'
                  : "Rujukan Al-Qur'an, As-Sunnah & Rencana Aksi 4B Kaffah"}
              </span>
              {isLoadingSolution && (
                <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                  Gemini 4 Hydrogen...
                </span>
              )}
            </div>
            <div className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed max-h-80 overflow-y-auto">
              {solutionAnswer}
            </div>
          </div>
        </div>
      </section>

      {/* 5 SDG ARCHITECTURE PILLARS WITH QURAN & SUNNAH FOUNDATIONS */}
      <div className="space-y-5">
        {filteredDomains.map((domain) => {
          const IconComponent = domain.icon;
          return (
            <section
              key={domain.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-7 space-y-5"
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="space-y-1.5 max-w-3xl">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-bold tabular-nums">{domain.numberLabel}.</span>
                    <span className={`font-bold ${domain.accentText}`}>{domain.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{isArabic ? domain.roleTitleAr : domain.roleTitle}</span>
                  </div>
                  <h4 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2.5">
                    <IconComponent className={`w-5 h-5 shrink-0 ${domain.accentText}`} />
                    <span>{isArabic ? domain.titleAr : domain.title}</span>
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {isArabic ? domain.summaryAr : domain.summary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {domain.linkedStudioTab && (
                    <button
                      type="button"
                      onClick={() => onSwitchWorkspaceTab(domain.linkedStudioTab!)}
                      className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-emerald-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors flex items-center gap-1.5"
                    >
                      <Layers className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                      <span>{isArabic ? domain.linkedStudioLabelAr : domain.linkedStudioLabel}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      domain.linkedPillar === 'platform'
                        ? onSwitchWorkspaceTab('infra')
                        : onNavigatePillar(domain.linkedPillar)
                    }
                    className="px-3.5 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold transition-colors flex items-center gap-1.5"
                  >
                    <span>{isArabic ? domain.linkedPillarLabelAr : domain.linkedPillarLabel}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Technical Capabilities Grid */}
              <div
                className={`grid grid-cols-1 ${
                  domain.capabilities.length === 3 ? 'lg:grid-cols-3' : 'md:grid-cols-2'
                } gap-6`}
              >
                {domain.capabilities.map((cap, cIdx) => (
                  <div
                    key={cIdx}
                    className="space-y-1.5 pt-1 border-t border-slate-100 dark:border-slate-800/80 md:border-t-0 md:pt-0"
                  >
                    <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {isArabic ? cap.titleAr : cap.title}
                    </h5>
                    <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      {isArabic ? cap.descriptionAr : cap.description}
                    </p>
                  </div>
                ))}
              </div>

              {/* Landasan Al-Qur'an, Sunnah & Solusi Cerdas Berdaya */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-5 space-y-1.5">
                  <div className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
                    {isArabic ? 'الأساس القرآني' : "Landasan Al-Qur'an"} · {domain.foundation.quranRef}
                  </div>
                  <p
                    className="font-serif text-base sm:text-lg text-slate-900 dark:text-slate-100 leading-loose"
                    dir="rtl"
                  >
                    {domain.foundation.quranArabic}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {isArabic ? domain.foundation.quranTextAr : domain.foundation.quranTextId}
                  </p>
                </div>

                <div className="lg:col-span-4 space-y-1.5">
                  <div className="text-[11px] font-bold text-amber-800 dark:text-amber-300">
                    {isArabic ? 'التوجيه النبوي' : 'Tuntunan Sunnah'} · {domain.foundation.sunnahRef}
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed italic">
                    {isArabic ? domain.foundation.sunnahTextAr : domain.foundation.sunnahTextId}
                  </p>
                </div>

                <div className="lg:col-span-3 space-y-1.5 p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/35 border border-emerald-200/80 dark:border-emerald-800/70">
                  <div className="text-[11px] font-bold text-emerald-900 dark:text-emerald-300">
                    {isArabic ? 'الحل الذكي الفعال' : 'Solusi Cerdas Berdaya'}
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    {isArabic ? domain.foundation.smartSolutionAr : domain.foundation.smartSolutionId}
                  </p>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* MATRIKS IMPLEMENTASI TEKNIS SDGS + SIMULATOR DAMPAK */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Technical Implementation Matrix Table */}
        <section className="xl:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
                <Scale className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                <span>
                  {isArabic
                    ? 'مصفوفة التنفيذ التقني لأهداف التنمية المستدامة في ABDICity.cloud'
                    : 'Matriks Implementasi Teknis SDGs pada ABDICity.cloud'}
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isArabic
                  ? 'انقر على أي صف لتصفية الركيزة المرتبطة ومراجعة تفاصيل المكونات الهندسية.'
                  : 'Klik baris mana pun untuk menyorot fokus arsitektur perangkat lunak dan metrik dampaknya.'}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full text-start border-collapse text-xs sm:text-[13px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-3 pe-4 font-semibold text-start">
                    {isArabic ? 'محور الهدف (SDG)' : 'Fokus SDG'}
                  </th>
                  <th className="py-3 px-4 font-semibold text-start">
                    {isArabic ? 'مكونات البنية التحتية للبرمجيات' : 'Komponen Infrastruktur Perangkat Lunak'}
                  </th>
                  <th className="py-3 ps-4 font-semibold text-start">
                    {isArabic ? 'مؤشرات الأثر (Metrics)' : 'Indikator Dampak (Metrics)'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {SDG_DOMAINS.map((row) => {
                  const isActive = selectedSdg === row.id;
                  return (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedSdg(isActive ? 'all' : row.id)}
                      className={`cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/40'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <td className="py-3.5 pe-4 font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap align-top">
                        {isArabic ? row.matrixFocusAr : row.matrixFocus}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-emerald-800 dark:text-emerald-300 align-top">
                        {isArabic ? row.matrixComponentsAr : row.matrixComponents}
                      </td>
                      <td className="py-3.5 ps-4 text-slate-600 dark:text-slate-300 leading-relaxed align-top">
                        {isArabic ? row.matrixMetricsAr : row.matrixMetrics}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Interactive ESG/SDG Scale Impact Estimator */}
        <section className="xl:col-span-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-800 dark:text-emerald-400">
              <Sliders className="w-3.5 h-3.5" />
              <span>{isArabic ? 'محاكي الأثر المستدام' : 'Simulator Dampak Terukur (ESG/SDG)'}</span>
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
              {isArabic
                ? 'تقدير الأثر التشغيلي للمساجد الذكية'
                : 'Proyeksi Jangkauan Ekosistem Masjid Cerdas'}
            </h3>
          </div>

          <div className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between font-semibold text-slate-800 dark:text-slate-200">
                <span>{isArabic ? 'المساجد المتصلة بالمنصة' : 'Masjid Terintegrasi (SDG 11 & 17)'}</span>
                <span className="font-mono tabular-nums text-emerald-800 dark:text-emerald-300">
                  {targetMosques} {isArabic ? 'مسجد' : 'Masjid'}
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={1000}
                step={10}
                value={targetMosques}
                onChange={(e) => setTargetMosques(Number(e.target.value))}
                className="w-full accent-emerald-700"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between font-semibold text-slate-800 dark:text-slate-200">
                <span>{isArabic ? 'نسبة تغطية مناطق الشبكات الضعيفة' : 'Cakupan Wilayah 3T Low-Bandwidth (SDG 9)'}</span>
                <span className="font-mono tabular-nums text-emerald-800 dark:text-emerald-300">
                  {lowBandwidthRatio}%
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={80}
                step={5}
                value={lowBandwidthRatio}
                onChange={(e) => setLowBandwidthRatio(Number(e.target.value))}
                className="w-full accent-emerald-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="space-y-0.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isArabic ? 'المستفيدون بالعلم والخدمات' : 'Jamaah Terlayani (SDG 4)'}
              </div>
              <div className="text-lg font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                {impactProjection.activeJamaah.toLocaleString(isArabic ? 'ar-EG' : 'id-ID')}
              </div>
            </div>

            <div className="space-y-0.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isArabic ? 'وفر الانبعاثات الكربونية' : 'Efisiensi Emisi Cloud (SDG 9)'}
              </div>
              <div className="text-lg font-extrabold font-mono tabular-nums text-emerald-800 dark:text-emerald-300">
                {impactProjection.savedCarbonKg.toLocaleString(isArabic ? 'ar-EG' : 'id-ID')} kg CO₂e
              </div>
            </div>

            <div className="space-y-0.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isArabic ? 'نقاط الوصول بالمناطق النائية' : 'Simpul Masjid 3T Offline-Sync'}
              </div>
              <div className="text-lg font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                {impactProjection.regions3TReached.toLocaleString(isArabic ? 'ar-EG' : 'id-ID')}
              </div>
            </div>

            <div className="space-y-0.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isArabic ? 'تدفق الزكاة والمشاريع/شهر' : 'Perputaran ZISWAF & UMKM'}
              </div>
              <div className="text-lg font-extrabold font-mono tabular-nums text-amber-700 dark:text-amber-300">
                Rp {impactProjection.monthlyZiswafVolumeM.toLocaleString('id-ID')} Jt
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <Compass className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
            <span>
              {isArabic
                ? 'بجعل أهداف التنمية المستدامة بوصلة معمارية، نبني بنية تحتية لحضارة رقمية متوافقة مع معايير ESG وراسخة في قيم رحمة للعالمين.'
                : 'Dengan menjadikan SDGs sebagai kompas arsitektural, pengembangan ABDICity.cloud membangun infrastruktur peradaban digital yang terukur secara global (ESG/SDG compliant) serta berakar pada nilai rahmatan lil ‘alamin.'}
            </span>
          </div>
        </section>
      </div>

      {/* BLUEPRINT LIGHTBOX MODAL */}
      {showBlueprintModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowBlueprintModal(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 max-w-4xl w-full p-4 space-y-3 max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {isArabic
                  ? 'المخطط البصري لدور أهداف التنمية المستدامة في ABDICity.cloud'
                  : 'Cetak Biru Peranan SDGs Infrastruktur ABDICity.cloud 4B Kaffah'}
              </h4>
              <button
                type="button"
                onClick={() => setShowBlueprintModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                aria-label="Tutup pratinjau cetak biru"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <img
                src="/assets/aistudio/image_10770b0d.png"
                alt="Diagram Lengkap Peranan SDGs ABDICity.cloud"
                className="w-full h-auto"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
