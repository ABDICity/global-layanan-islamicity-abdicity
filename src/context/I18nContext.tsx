import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export type Locale = 'id' | 'ar';

const TRANSLATIONS: Record<Locale, Record<string, string>> = {
  id: {
    // Nav & Header
    'nav.platform': 'Platform Studio',
    'nav.berdakwah': '1. Berdakwah',
    'nav.bersyariah': '2. Bersyariah',
    'nav.berjamaah': '3. Berjamaah',
    'nav.bermuamalah': '4. Bermuamalah',
    'cta.infaq': 'Infaq & Zakat',
    'cta.infaqShort': 'Infaq',
    'theme.dark': 'Mode Malam',
    'theme.light': 'Mode Terang',
    'lang.toggleTitle': 'Ganti Bahasa (Indonesia / العربية)',
    'lang.currentLabel': 'ID',
    'lang.targetLabel': 'العربية',

    // PrayerTimeBanner
    'banner.gpsSync': 'Sinkron GPS Device',
    'banner.gpsConnected': 'GPS Terhubung',
    'banner.gpsSearching': 'Mencari GPS...',
    'banner.cloudConsole': 'Cloud Console',
    'banner.userProfile': 'Profil Jamaah',
    'banner.towards': 'Menuju',
    'banner.tomorrow': '(Besok)',
    'banner.tomorrowMorning': 'Besok Pagi',
    'banner.upcoming': 'Berikutnya',
    'banner.alarmActive': 'Alarm Aktif',
    'banner.alarmMuted': 'Bisu',
    'banner.testAdzan': 'Uji Adzan',
    'banner.qibla': 'Arah Kiblat',
    'banner.dailyAyah': 'Ayah Kaffah Hari Ini',
    'prayer.Imsak': 'Imsak',
    'prayer.Subuh': 'Subuh',
    'prayer.Terbit': 'Terbit',
    'prayer.Dzuhur': 'Dzuhur',
    'prayer.Ashar': 'Ashar',
    'prayer.Maghrib': 'Maghrib',
    'prayer.Isya': 'Isya',

    // PlatformStudio
    'platform.eyebrow': 'Infrastruktur Superaplikasi Cerdas · Ekosistem 4B Kaffah · Gemini 4 Hydrogen',
    'platform.title': 'Platform Studio ABDICity.cloud',
    'platform.subtitle':
      'Pusat rekayasa, orkestrasi kecerdasan buatan, dan pembangun modul aplikasi cerdas 4B Kaffah (Berdakwah, Bersyariah, Berjamaah, Bermuamalah) untuk mengembangkan layanan umat berbasis masjid secara terukur dan sesuai syariah.',
    'platform.ctaBuild': 'Bangun Modul 4B',
    'platform.ctaSupport': 'Dukung Wakaf Infrastruktur',
    'platform.kpiModules': 'Modul Ekosistem Aktif',
    'platform.kpiModulesBuiltin': 'Bawaan',
    'platform.kpiModulesForged': 'Dibangun',
    'platform.kpiAi': 'Mesin Kecerdasan AI',
    'platform.kpiAiReady': 'Koneksi API Siap',
    'platform.kpiAiPending': 'Menunggu Konfigurasi Key',
    'platform.kpiCloud': 'Infrastruktur Cloud Run',
    'platform.kpiCloudActive': 'Aktif',
    'platform.kpiPillar': 'Pilar Syariah Terpadu',
    'platform.kpiPillarName': '4B Kaffah',
    'platform.kpiPillarList': 'Berdakwah · Bersyariah · Berjamaah · Bermuamalah',
    'platform.tabForge': 'Pembangun Aplikasi 4B (App Forge)',
    'platform.tabOrchestrator': 'Orkestrator 4B & Registri Modul',
    'platform.tabInfra': 'Infrastruktur Cloud & IaC',
    'platform.tabFinops': 'FinOps Syariah & Skala',
    'platform.tabSdgs': 'Kompas SDGs & Dampak',
    'platform.tabSdgMetrics': 'Dasbor Metrik SDGs & ESG',
    'platform.forgeFormTitle': 'Rancang Aplikasi Cerdas Baru',
    'platform.forgeFormSubtitle':
      'Hasilkan arsitektur lengkap, penjagaan syariah, skema data, API, dan kode komponen React untuk ABDICity.cloud.',
    'platform.forgeSubmit': 'Bangun Blueprint Aplikasi 4B',
    'platform.forgeForging': 'Merancang Arsitektur AI...',

    // Pillar 1: Berdakwah
    'berdakwah.tabTracker': 'Tracker Ibadah Harian',
    'berdakwah.tabDailyAyat': 'Ayat Harian (Daily Ayat)',
    'berdakwah.tabHadits': 'Hadits Harian',
    'berdakwah.tabAiUstadz': 'Tanya AI Ustadz ABDICity',
    'berdakwah.tabQuran': "Al-Qur'an Digital Kaffah",
    'berdakwah.tabPoster': 'AI Story & Poster Dakwah',
    'berdakwah.tabKajian': 'Agenda Kajian Live',
    'berdakwah.todayBadge': 'HARI INI',

    // Daily Ayat & Hadits Harian + Mode Baca
    'reading.enter': 'Mode Baca',
    'reading.exit': 'Keluar Mode Baca',
    'reading.dark': 'Gelap',
    'reading.paper': 'Kertas',
    'dailyAyat.title': 'Ayat Harian (Daily Ayat)',
    'dailyAyat.badge': 'Pilihan Hari Ini',
    'dailyAyat.tagline': 'Penyejuk Jiwa & Cahaya Hidayah',
    'dailyAyat.tabVerse': 'Ayat',
    'dailyAyat.tabFav': 'Favorit',
    'dailyAyat.tabHistory': 'Riwayat',
    'dailyAyat.randomBtn': 'Acak Ayat Lain',
    'dailyAyat.loadingBtn': 'Memuat Ayat...',
    'dailyAyat.copyBtn': 'Salin Ayat',
    'dailyAyat.copiedBtn': 'Tersalin!',
    'dailyAyat.saveBtn': 'Simpan',
    'dailyAyat.savedBtn': 'Tersimpan',
    'dailyAyat.shareBtn': 'Bagikan',
    'dailyAyat.translationLabel': 'Terjemahan Kemenag RI:',
    'dailyAyat.tadabburLabel': 'Mutiara Tadabbur & Hikmah Ayat:',

    'hadits.title': 'Hadits Harian ABDICity',
    'hadits.badge': 'Pilihan Hari Ini',
    'hadits.subtitle': 'Mutiara Sunnah Rasulullah ﷺ untuk Penyejuk Hati',
    'hadits.randomBtn': 'Acak Hadits',
    'hadits.translationLabel': 'Terjemahan Matan:',
    'hadits.lessonLabel': 'Pelajaran & Hikmah Utama:',
    'hadits.copyBtn': 'Salin Teks',
    'hadits.shareBtn': 'Bagikan',

    // Pillar 2: Bersyariah
    'bersyariah.tabConsult': 'AI Syariah Consultant',
    'bersyariah.tabZakat': 'Kalkulator Zakat & Infaq',
    'bersyariah.tabContract': 'Analisis Akad Syariah AI',
    'bersyariah.tabHalal': 'Cek Bahan Halal',
    'bersyariah.tabQuiz': 'Kuis Literasi Syariah',

    // Pillar 3: Berjamaah
    'berjamaah.tabMap': 'Peta Masjid Terdekat',
    'berjamaah.tabCalendar': 'Kalender Agenda Masjid',
    'berjamaah.tabBoard': 'Papan Masjid Digital',
    'berjamaah.tabDirectory': 'Direktori Masjid & Jamaah',
    'berjamaah.tabWakaf': 'Wakaf & Infaq Berjamaah',
    'berjamaah.tabVolunteer': 'Sahabat & Relawan Masjid',

    // Pillar 4: Bermuamalah
    'bermuamalah.tabUmkm': 'Direktori UMKM Komunitas',
    'bermuamalah.tabMarketplace': 'Marketplace Produk',
    'bermuamalah.tabVision': 'Halal Vision Scanner',
    'bermuamalah.tabBarcode': 'Cek Barcode Halal',
    'bermuamalah.tabRecipes': 'Resep Kuliner Halal',
    'bermuamalah.tabSyirkah': 'Forum Syirkah',
    'bermuamalah.tabPromo': 'AI Promo Halal',
    'bermuamalah.tabPasar4B': 'Pasar 4B',
    'bermuamalah.quickPay': 'QRIS & Zakat Pay',

    // Footer
    'footer.desc':
      'Platform Infrastruktur Superaplikasi Cerdas Berdaya ABDICity.cloud 4B Kaffah: Berdakwah, Bersyariah, Berjamaah, dan Bermuamalah untuk membangun aplikasi Islami berdaya guna tinggi.',
    'footer.col1': 'Platform & 4 Pilar Kaffah',
    'footer.col2': 'Infrastruktur & Mesin AI',
    'footer.col3': 'Amanah & Keberkahan',
    'footer.hadithQuote': '"Sebaik-baik manusia adalah yang paling bermanfaat bagi manusia lainnya." (HR. Ahmad)',
    'footer.bottom': 'ABDICity.cloud — Infrastruktur Platform Superaplikasi Cerdas Berdaya 4B Kaffah',

    // Virtual Assistant 4B
    'assistant.launcherLabel': 'Asisten 4B',
    'assistant.launcherTitle': 'Buka Virtual Assistant Cerdas ABDICity.cloud 4B',
    'assistant.title': 'Asisten Cerdas ABDICity 4B',
    'assistant.subtitle': 'Panduan Dakwah, Syariah, Masjid, Muamalah & Infrastruktur',
    'assistant.placeholder': 'Tanyakan jadwal ibadah, zakat, halal, masjid, atau SDGs 4B...',
    'assistant.send': 'Kirim',
    'assistant.clear': 'Mulai Ulang Percakapan',
    'assistant.expand': 'Perluas Jendela',
    'assistant.shrink': 'Perkecil Jendela',
    'assistant.close': 'Tutup Asisten',
    'assistant.copy': 'Salin',
    'assistant.copied': 'Tersalin',
    'assistant.thinking': 'Menyusun jawaban...',
    'assistant.dalilLabel': 'Rujukan',
    'assistant.quickInfaq': 'Infaq Cepat',
    'assistant.errorFallback': 'Terjadi kendala koneksi ke layanan Asisten Cerdas. Silakan coba beberapa saat lagi.',

    // QRIS & Zakat Gateway Quick-Pay
    'qrisGateway.title': 'QRIS & Zakat Gateway',
    'qrisGateway.subtitle': 'Simulasi pembayaran instan donasi masjid & settlement merchant halal bebas riba',
    'qrisGateway.tabPay': 'Bayar Instan',
    'qrisGateway.tabLedger': 'Riwayat & Ledger',
    'qrisGateway.modeMosque': 'Donasi Masjid & Zakat',
    'qrisGateway.modeMerchant': 'Settlement Merchant Halal',
    'qrisGateway.selectMosque': 'Pilih Masjid Tujuan',
    'qrisGateway.selectMerchant': 'Pilih Merchant Halal',
    'qrisGateway.akadLabel': 'Jenis Akad / Peruntukan',
    'qrisGateway.amountLabel': 'Nominal Transaksi',
    'qrisGateway.customAmountPlaceholder': 'Nominal custom (Rp)...',
    'qrisGateway.roundupLabel': 'Pembulatan Infaq Masjid',
    'qrisGateway.roundupDesc': 'Tambahkan infaq otomatis ke kas masjid afiliasi merchant',
    'qrisGateway.payerName': 'Nama Pembayar / Muzakki',
    'qrisGateway.payerPhone': 'Nomor WhatsApp (Bukti Digital)',
    'qrisGateway.noteLabel': 'Catatan / Niat Akad (Opsional)',
    'qrisGateway.notePlaceholder': 'Contoh: Zakat penghasilan bulan ini / pelunasan invoice #204',
    'qrisGateway.channelLabel': 'Kanal Pembayaran Syariah',
    'qrisGateway.channelQris': 'QRIS Dinamis',
    'qrisGateway.channelBsi': 'VA Bank BSI',
    'qrisGateway.channelMuamalat': 'VA Muamalat',
    'qrisGateway.channelWallet': 'Saldo Baitul Maal',
    'qrisGateway.totalPay': 'Total Pembayaran',
    'qrisGateway.proceedBtn': 'Buat Kode QRIS & Lanjutkan',
    'qrisGateway.backBtn': 'Ubah Detail',
    'qrisGateway.scanHint': 'Pindai QRIS atau klik tombol simulasi di bawah untuk memproses pembayaran',
    'qrisGateway.simulateSuccess': 'Simulasikan Pembayaran Berhasil',
    'qrisGateway.simulateFail': 'Simulasi Gagal',
    'qrisGateway.retryBtn': 'Coba Bayar Ulang',
    'qrisGateway.copyPayload': 'Salin Payload',
    'qrisGateway.copied': 'Tersalin',
    'qrisGateway.processingTitle': 'Memproses Kliring Syariah',
    'qrisGateway.stepValidate': 'Validasi akad & sertifikasi tujuan',
    'qrisGateway.stepClearing': 'Kliring gateway QRIS / Bank Syariah',
    'qrisGateway.stepSettled': 'Settlement tercatat di ledger lokal',
    'qrisGateway.receiptTitle': 'Pembayaran Terverifikasi (Simulasi)',
    'qrisGateway.receiptSubtitle': 'Bukti settlement instan bebas riba ABDICity.cloud',
    'qrisGateway.downloadPdf': 'Unduh Bukti PDF',
    'qrisGateway.copyReceipt': 'Salin Bukti',
    'qrisGateway.newTx': 'Transaksi Baru',
    'qrisGateway.ledgerMosqueTotal': 'Total Donasi & Zakat',
    'qrisGateway.ledgerMerchantTotal': 'Total Settlement UMKM',
    'qrisGateway.ledgerSplitTotal': 'Akumulasi Infaq Split',
    'qrisGateway.filterAll': 'Semua',
    'qrisGateway.filterMosque': 'Donasi & Zakat',
    'qrisGateway.filterMerchant': 'Merchant Halal',
    'qrisGateway.searchPlaceholder': 'Cari penerima, kode referensi, atau akad...',
    'qrisGateway.exportCsv': 'Ekspor CSV',
    'qrisGateway.emptyLedger': 'Belum ada transaksi yang sesuai filter.',
    'qrisGateway.syncNotice': 'Donasi masjid & zakat otomatis tersinkron ke riwayat infaq.',
    'qrisGateway.payNowBtn': 'Bayar QRIS',

    // Pasar 4B
    'pasar4b.eyebrow': 'Ekonomi Umat Berbasis Masjid · 0% Riba',
    'pasar4b.title': 'Pasar 4B ABDICity',
    'pasar4b.subtitle':
      'Pusat niaga halal terpadu yang menyatukan kebutuhan Berdakwah, Bersyariah, Berjamaah, dan Bermuamalah dari UMKM binaan masjid di seluruh kota.',
    'pasar4b.searchPlaceholder': 'Cari kopi Pagar Alam, mushaf, madu, sembako, atau nama toko...',
    'pasar4b.allPillars': 'Semua 4B',
    'pasar4b.allCities': 'Semua Kota',
    'pasar4b.cartBtn': 'Keranjang',
    'pasar4b.openStallBtn': 'Buka Lapak',
    'pasar4b.addToCart': 'Tambah',
    'pasar4b.added': 'Masuk',
    'pasar4b.buyNow': 'Bayar QRIS',
    'pasar4b.showingPrefix': 'Menampilkan',
    'pasar4b.showingSuffix': 'produk kurasi 4B',
    'pasar4b.emptyTitle': 'Produk tidak ditemukan',
    'pasar4b.emptyDesc': 'Coba ubah filter pilar 4B, kota, atau kata kunci pencarian.',
    'pasar4b.resetFilter': 'Reset Filter',
    'pasar4b.bazaarTitle': 'Agenda Pasar Subuh & Jumat Berjamaah',
    'pasar4b.bazaarSubtitle': 'Jadwal bazar komunitas masjid terdekat yang siap dikunjungi atau diikuti pelaku UMKM.',
    'pasar4b.filterCityBtn': 'Lihat Produk',
    'pasar4b.cartTitle': 'Keranjang Pasar 4B',
    'pasar4b.cartEmpty': 'Keranjang Anda masih kosong. Pilih produk dari katalog Pasar 4B.',
    'pasar4b.subtotal': 'Subtotal Produk',
    'pasar4b.infaqLabel': 'Sisihkan Infaq Masjid (2,5%)',
    'pasar4b.total': 'Total Pembayaran',
    'pasar4b.checkoutQris': 'Bayar via QRIS & Zakat Gateway',
    'pasar4b.checkoutWa': 'Konfirmasi via WhatsApp',
    'pasar4b.stallModalTitle': 'Buka Lapak Baru di Pasar 4B',
    'pasar4b.stallModalSubtitle': 'Tambahkan produk halal UMKM binaan masjid ke etalase Pasar 4B (tersimpan di perangkat Anda).',
    'pasar4b.stallSubmit': 'Terbitkan ke Pasar 4B',
    'pasar4b.clearCart': 'Kosongkan'
  },
  ar: {
    // Nav & Header
    'nav.platform': 'استوديو المنصة',
    'nav.berdakwah': '١. الدعوة',
    'nav.bersyariah': '٢. الشريعة',
    'nav.berjamaah': '٣. الجماعة',
    'nav.bermuamalah': '٤. المعاملات',
    'cta.infaq': 'الإنفاق والزكاة',
    'cta.infaqShort': 'إنفاق',
    'theme.dark': 'الوضع الليلي',
    'theme.light': 'الوضع النهاري',
    'lang.toggleTitle': 'تبديل اللغة (العربية / Indonesia)',
    'lang.currentLabel': 'عربي',
    'lang.targetLabel': 'ID',

    // PrayerTimeBanner
    'banner.gpsSync': 'مزامنة الموقع GPS',
    'banner.gpsConnected': 'GPS متصل',
    'banner.gpsSearching': 'جاري التحديد...',
    'banner.cloudConsole': 'وحدة السحابة',
    'banner.userProfile': 'ملف المسلم',
    'banner.towards': 'المتبقي لصلاة',
    'banner.tomorrow': '(غداً)',
    'banner.tomorrowMorning': 'فجر الغد',
    'banner.upcoming': 'القادمة',
    'banner.alarmActive': 'التنبيه مفعل',
    'banner.alarmMuted': 'صامت',
    'banner.testAdzan': 'تجربة الأذان',
    'banner.qibla': 'اتجاه القبلة',
    'banner.dailyAyah': 'آية اليوم الكافة',
    'prayer.Imsak': 'الإمساك',
    'prayer.Subuh': 'الفجر',
    'prayer.Terbit': 'الشروق',
    'prayer.Dzuhur': 'الظهر',
    'prayer.Ashar': 'العصر',
    'prayer.Maghrib': 'المغرب',
    'prayer.Isya': 'العشاء',

    // PlatformStudio
    'platform.eyebrow': 'البنية التحتية للتطبيقات الذكية الفائقة · منظومة ٤ب الشاملة · Gemini 4 Hydrogen',
    'platform.title': 'استوديو منصة ABDICity.cloud',
    'platform.subtitle':
      'مركز الهندسة وتنسيق الذكاء الاصطناعي وبناء الوحدات التطبيقية الذكية لمنظومة ٤ب الكافة (الدعوة، الشريعة، الجماعة، المعاملات) لتطوير خدمات المجتمع المسجدي بكفاءة وموثوقية شرعية.',
    'platform.ctaBuild': 'بناء وحدة ٤ب',
    'platform.ctaSupport': 'دعم وقف البنية التحتية',
    'platform.kpiModules': 'الوحدات النشطة بالمنظومة',
    'platform.kpiModulesBuiltin': 'أساسية',
    'platform.kpiModulesForged': 'مبنية',
    'platform.kpiAi': 'محرك الذكاء الاصطناعي',
    'platform.kpiAiReady': 'اتصال API جاهز',
    'platform.kpiAiPending': 'بانتظار التهيئة',
    'platform.kpiCloud': 'البنية السحابية Cloud Run',
    'platform.kpiCloudActive': 'نشط',
    'platform.kpiPillar': 'الركائز الشرعية المتكاملة',
    'platform.kpiPillarName': '٤ب الكافة',
    'platform.kpiPillarList': 'الدعوة · الشريعة · الجماعة · المعاملات',
    'platform.tabForge': 'صانع التطبيقات ٤ب (App Forge)',
    'platform.tabOrchestrator': 'منسق ٤ب وسجل الوحدات',
    'platform.tabInfra': 'البنية السحابية و IaC',
    'platform.tabFinops': 'الحوكمة المالية الشرعية والتوسع',
    'platform.tabSdgs': 'بوصلة التنمية المستدامة SDGs',
    'platform.tabSdgMetrics': 'لوحة مؤشرات SDGs و ESG',
    'platform.forgeFormTitle': 'تصميم تطبيق ذكي جديد',
    'platform.forgeFormSubtitle':
      'توليد البنية المعمارية الكاملة والضوابط الشرعية ونماذج البيانات وواجهات API وكود React لمنصة ABDICity.cloud.',
    'platform.forgeSubmit': 'بناء مخطط تطبيق ٤ب',
    'platform.forgeForging': 'جاري تصميم البنية الذكية...',

    // Pillar 1: Berdakwah
    'berdakwah.tabTracker': 'متتبع العبادات اليومية',
    'berdakwah.tabDailyAyat': 'آية اليوم (Daily Ayat)',
    'berdakwah.tabHadits': 'الحديث اليومي',
    'berdakwah.tabAiUstadz': 'اسأل الشيخ الذكي ABDICity',
    'berdakwah.tabQuran': 'المصحف الرقمي الشامل',
    'berdakwah.tabPoster': 'منشئ ملصقات الدعوة الذكي',
    'berdakwah.tabKajian': 'جدول المجالس والدروس المباشرة',
    'berdakwah.todayBadge': 'اليوم',

    // Daily Ayat & Hadits Harian + Mode Baca
    'reading.enter': 'وضع القراءة',
    'reading.exit': 'الخروج من وضع القراءة',
    'reading.dark': 'داكن',
    'reading.paper': 'ورقي',
    'dailyAyat.title': 'آية اليوم (Daily Ayat)',
    'dailyAyat.badge': 'مختارات اليوم',
    'dailyAyat.tagline': 'سكينة القلوب ونور الهداية',
    'dailyAyat.tabVerse': 'الآية',
    'dailyAyat.tabFav': 'المفضلة',
    'dailyAyat.tabHistory': 'السجل',
    'dailyAyat.randomBtn': 'آية عشوائية أخرى',
    'dailyAyat.loadingBtn': 'جاري التحميل...',
    'dailyAyat.copyBtn': 'نسخ الآية',
    'dailyAyat.copiedBtn': 'تم النسخ!',
    'dailyAyat.saveBtn': 'حفظ',
    'dailyAyat.savedBtn': 'محفوظة',
    'dailyAyat.shareBtn': 'مشاركة',
    'dailyAyat.translationLabel': 'معاني الآية والتفسير الميسر:',
    'dailyAyat.tadabburLabel': 'لطائف التدبر وهداية الآية:',

    'hadits.title': 'الحديث اليومي ABDICity',
    'hadits.badge': 'مختارات اليوم',
    'hadits.subtitle': 'درر السنة النبوية الشريفة ﷺ لسكينة النفس',
    'hadits.randomBtn': 'حديث آخر',
    'hadits.translationLabel': 'ترجمة ومعنى الحديث:',
    'hadits.lessonLabel': 'الفوائد والدروس المستفادة:',
    'hadits.copyBtn': 'نسخ النص',
    'hadits.shareBtn': 'مشاركة',

    // Pillar 2: Bersyariah
    'bersyariah.tabConsult': 'المستشار الشرعي الذكي',
    'bersyariah.tabZakat': 'حاسبة الزكاة والإنفاق',
    'bersyariah.tabContract': 'تدقيق العقود الشرعية الذكي',
    'bersyariah.tabHalal': 'فحص المكونات الحلال',
    'bersyariah.tabQuiz': 'مسابقة الثقافة الشرعية',

    // Pillar 3: Berjamaah
    'berjamaah.tabMap': 'خريطة المساجد القريبة',
    'berjamaah.tabCalendar': 'تقويم فعاليات المسجد',
    'berjamaah.tabBoard': 'لوحة المسجد الرقمية',
    'berjamaah.tabDirectory': 'دليل المساجد والجماعة',
    'berjamaah.tabWakaf': 'الوقف والإنفاق الجماعي',
    'berjamaah.tabVolunteer': 'أصدقاء ومتطوعو المسجد',

    // Pillar 4: Bermuamalah
    'bermuamalah.tabUmkm': 'دليل مشاريع المجتمع',
    'bermuamalah.tabMarketplace': 'سوق المنتجات الحلال',
    'bermuamalah.tabVision': 'ماسح الرؤية الحلال (Vision)',
    'bermuamalah.tabBarcode': 'فحص باركود الحلال',
    'bermuamalah.tabRecipes': 'وصفات المطبخ الحلال',
    'bermuamalah.tabSyirkah': 'منتدى الشراكة الإسلامية',
    'bermuamalah.tabPromo': 'منشئ الإعلان الحلال الذكي',
    'bermuamalah.tabPasar4B': 'سوق ٤ب',
    'bermuamalah.quickPay': 'الدفع عبر QRIS والزكاة',

    // Footer
    'footer.desc':
      'منصة البنية التحتية للتطبيقات الذكية الفائقة ABDICity.cloud ٤ب الكافة: الدعوة والشريعة والجماعة والمعاملات لبناء تطبيقات إسلامية عالية الأثر.',
    'footer.col1': 'المنصة وركائز ٤ب الكافة',
    'footer.col2': 'البنية التحتية والذكاء الاصطناعي',
    'footer.col3': 'الأمانة والبركة',
    'footer.hadithQuote': '«خَيْرُ النَّاسِ أَنْفَعُهُمْ لِلنَّاسِ» (رواه أحمد)',
    'footer.bottom': 'ABDICity.cloud — البنية التحتية لمنصة التطبيقات الإسلامية الذكية ٤ب الكافة',

    // Virtual Assistant 4B
    'assistant.launcherLabel': 'مساعد ٤ب',
    'assistant.launcherTitle': 'فتح المساعد الافتراضي الذكي ABDICity.cloud 4B',
    'assistant.title': 'المساعد الذكي ABDICity 4B',
    'assistant.subtitle': 'دليل الدعوة والشريعة والمساجد والمعاملات والبنية السحابية',
    'assistant.placeholder': 'اسأل عن الصلاة أو الزكاة أو الحلال أو المساجد أو أهداف الاستدامة...',
    'assistant.send': 'إرسال',
    'assistant.clear': 'محادثة جديدة',
    'assistant.expand': 'توسيع النافذة',
    'assistant.shrink': 'تصغير النافذة',
    'assistant.close': 'إغلاق المساعد',
    'assistant.copy': 'نسخ',
    'assistant.copied': 'تم النسخ',
    'assistant.thinking': 'جاري صياغة الإجابة...',
    'assistant.dalilLabel': 'الدليل',
    'assistant.quickInfaq': 'إنفاق سريع',
    'assistant.errorFallback': 'حدث تعذر مؤقت في الاتصال بالمساعد الذكي. يرجى المحاولة مرة أخرى.',

    // QRIS & Zakat Gateway Quick-Pay
    'qrisGateway.title': 'بوابة QRIS والزكاة الفورية',
    'qrisGateway.subtitle': 'محاكاة الدفع الفوري لتبرعات المساجد وتسويات التجار الحلال بدون ربا',
    'qrisGateway.tabPay': 'دفع فوري',
    'qrisGateway.tabLedger': 'السجل والدفتر',
    'qrisGateway.modeMosque': 'تبرع مسجد وزكاة',
    'qrisGateway.modeMerchant': 'تسوية تاجر حلال',
    'qrisGateway.selectMosque': 'اختر المسجد المستفيد',
    'qrisGateway.selectMerchant': 'اختر التاجر الحلال',
    'qrisGateway.akadLabel': 'نوع العقد / الغرض',
    'qrisGateway.amountLabel': 'مبلغ المعاملة',
    'qrisGateway.customAmountPlaceholder': 'مبلغ مخصص (Rp)...',
    'qrisGateway.roundupLabel': 'إضافة صدقة للمسجد',
    'qrisGateway.roundupDesc': 'إضافة مساهمة تلقائية لصندوق المسجد التابع للتاجر',
    'qrisGateway.payerName': 'اسم الدافع / المزكي',
    'qrisGateway.payerPhone': 'رقم واتساب (لإرسال الإيصال)',
    'qrisGateway.noteLabel': 'ملاحظة / نية العقد (اختياري)',
    'qrisGateway.notePlaceholder': 'مثال: زكاة الراتب الشهري / تسوية فاتورة',
    'qrisGateway.channelLabel': 'قناة الدفع الشرعية',
    'qrisGateway.channelQris': 'QRIS ديناميكي',
    'qrisGateway.channelBsi': 'حساب افتراضي BSI',
    'qrisGateway.channelMuamalat': 'حساب معاملات',
    'qrisGateway.channelWallet': 'رصيد بيت المال',
    'qrisGateway.totalPay': 'إجمالي الدفع',
    'qrisGateway.proceedBtn': 'إنشاء رمز QRIS والمتابعة',
    'qrisGateway.backBtn': 'تعديل التفاصيل',
    'qrisGateway.scanHint': 'امسح رمز QRIS أو اضغط زر المحاكاة أدناه لإتمام الدفع',
    'qrisGateway.simulateSuccess': 'محاكاة نجاح الدفع',
    'qrisGateway.simulateFail': 'محاكاة فشل الدفع',
    'qrisGateway.retryBtn': 'إعادة المحاولة',
    'qrisGateway.copyPayload': 'نسخ الرمز',
    'qrisGateway.copied': 'تم النسخ',
    'qrisGateway.processingTitle': 'جاري تنفيذ التسوية الشرعية',
    'qrisGateway.stepValidate': 'التحقق من العقد والجهة المستفيدة',
    'qrisGateway.stepClearing': 'معالجة بوابة QRIS / البنك الإسلامي',
    'qrisGateway.stepSettled': 'توثيق التسوية في السجل المحلي',
    'qrisGateway.receiptTitle': 'تم التحقق من الدفع (محاكاة)',
    'qrisGateway.receiptSubtitle': 'إيصال تسوية فوري خالٍ من الربا عبر ABDICity.cloud',
    'qrisGateway.downloadPdf': 'تحميل الإيصال PDF',
    'qrisGateway.copyReceipt': 'نسخ الإيصال',
    'qrisGateway.newTx': 'معاملة جديدة',
    'qrisGateway.ledgerMosqueTotal': 'إجمالي التبرعات والزكاة',
    'qrisGateway.ledgerMerchantTotal': 'إجمالي تسويات المتاجر',
    'qrisGateway.ledgerSplitTotal': 'إجمالي الصدقة الإضافية',
    'qrisGateway.filterAll': 'الكل',
    'qrisGateway.filterMosque': 'تبرعات وزكاة',
    'qrisGateway.filterMerchant': 'تجار حلال',
    'qrisGateway.searchPlaceholder': 'ابحث باسم المستفيد أو رقم المرجع...',
    'qrisGateway.exportCsv': 'تصدير CSV',
    'qrisGateway.emptyLedger': 'لا توجد معاملات مطابقة للتصفية.',
    'qrisGateway.syncNotice': 'تتم مزامنة تبرعات المساجد والزكاة تلقائياً مع سجل الإنفاق.',
    'qrisGateway.payNowBtn': 'ادفع عبر QRIS',

    // Pasar 4B
    'pasar4b.eyebrow': 'اقتصاد المجتمع المسجدي · خالٍ من الربا',
    'pasar4b.title': 'سوق ٤ب ABDICity',
    'pasar4b.subtitle':
      'منصة تجارة حلال متكاملة تجمع احتياجات الدعوة والشريعة والجماعة والمعاملات من مشاريع المجتمع التابعة للمساجد.',
    'pasar4b.searchPlaceholder': 'ابحث عن قهوة باجار ألام، المصحف، العسل، أو اسم المتجر...',
    'pasar4b.allPillars': 'الكل ٤ب',
    'pasar4b.allCities': 'كل المدن',
    'pasar4b.cartBtn': 'السلة',
    'pasar4b.openStallBtn': 'افتح متجراً',
    'pasar4b.addToCart': 'أضف',
    'pasar4b.added': 'أُضيف',
    'pasar4b.buyNow': 'ادفع عبر QRIS',
    'pasar4b.showingPrefix': 'عرض',
    'pasar4b.showingSuffix': 'منتج مختار',
    'pasar4b.emptyTitle': 'لم يتم العثور على منتجات',
    'pasar4b.emptyDesc': 'جرّب تغيير تصنيف الركيزة أو المدينة أو كلمة البحث.',
    'pasar4b.resetFilter': 'إعادة ضبط',
    'pasar4b.bazaarTitle': 'جدول أسواق الفجر والجمعة المجتمعية',
    'pasar4b.bazaarSubtitle': 'مواعيد البازارات المجتمعية في المساجد المشاركة في منظومة ٤ب.',
    'pasar4b.filterCityBtn': 'عرض المنتجات',
    'pasar4b.cartTitle': 'سلة سوق ٤ب',
    'pasar4b.cartEmpty': 'سلتك فارغة حالياً. اختر منتجات من سوق ٤ب.',
    'pasar4b.subtotal': 'المجموع الفرعي',
    'pasar4b.infaqLabel': 'تخصيص صدقة للمسجد (٢.٥٪)',
    'pasar4b.total': 'الإجمالي المستحق',
    'pasar4b.checkoutQris': 'الدفع عبر بوابة QRIS والزكاة',
    'pasar4b.checkoutWa': 'تأكيد عبر واتساب',
    'pasar4b.stallModalTitle': 'إضافة منتج جديد إلى سوق ٤ب',
    'pasar4b.stallModalSubtitle': 'اعرض منتجك الحلال ضمن متاجر المجتمع المسجدي (محفوظ محلياً).',
    'pasar4b.stallSubmit': 'نشر في سوق ٤ب',
    'pasar4b.clearCart': 'إفراغ'
  }
};

interface I18nContextType {
  locale: Locale;
  isArabic: boolean;
  dir: 'ltr' | 'rtl';
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
  t: (key: string, fallback?: string) => string;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

const LOCALE_STORAGE_KEY = 'abdicity_locale';

function getInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'id';
  try {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === 'id' || saved === 'ar') {
      return saved;
    }
  } catch (e) {
    console.warn('Could not read locale from storage', e);
  }
  return 'id';
}

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = locale === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch (e) {
      console.warn('Could not persist locale', e);
    }
  }, [locale]);

  const setLocale = useCallback((loc: Locale) => {
    setLocaleState(loc);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => (prev === 'id' ? 'ar' : 'id'));
  }, []);

  const t = useCallback(
    (key: string, fallback?: string) => {
      return TRANSLATIONS[locale][key] || TRANSLATIONS.id[key] || fallback || key;
    },
    [locale]
  );

  return (
    <I18nContext.Provider
      value={{
        locale,
        isArabic: locale === 'ar',
        dir: locale === 'ar' ? 'rtl' : 'ltr',
        setLocale,
        toggleLocale,
        t
      }}
    >
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = (): I18nContextType => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
};
