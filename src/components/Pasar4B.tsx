import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  X,
  QrCode,
  MessageSquare,
  MapPin,
  Clock,
  Check,
  Store,
  ShieldCheck,
  RotateCcw
} from 'lucide-react';
import { useI18n } from '../context/I18nContext';
import { UMKM_LIST } from '../data/mockData';
import type { QrisGatewayPreset } from './QrisZakatGatewayModal';

import heroImg from '../assets/images/pasar_4b_hero_1798259520090.jpg';
import imgBerdakwah from '../assets/images/pasar_b_berdakwah_1798259521727.jpg';
import imgBersyariah from '../assets/images/pasar_b_bersyariah_1798259520472.jpg';
import imgBerjamaah from '../assets/images/pasar_b_berjamaah_1798259519416.jpg';
import imgBermuamalah from '../assets/images/pasar_b_bermuamalah_1798259522160.jpg';

export type Pillar4BCategory = 'Berdakwah' | 'Bersyariah' | 'Berjamaah' | 'Bermuamalah';

export interface Pasar4BItem {
  id: string;
  title: string;
  pillar: Pillar4BCategory;
  price: number;
  unit: string;
  city: string;
  mosqueAffiliation: string;
  merchantName: string;
  merchantId?: string;
  merchantWhatsapp: string;
  halalLabel?: string;
  image: string;
  description: string;
}

interface CartEntry {
  item: Pasar4BItem;
  qty: number;
}

interface Pasar4BProps {
  onOpenQrisGateway: (preset: QrisGatewayPreset) => void;
}

const CART_STORAGE_KEY = 'abdicity_pasar4b_cart_v1';
const CUSTOM_ITEMS_STORAGE_KEY = 'abdicity_pasar4b_custom_items_v1';

const PILLAR_IMAGE_MAP: Record<Pillar4BCategory, string> = {
  Berdakwah: imgBerdakwah,
  Bersyariah: imgBersyariah,
  Berjamaah: imgBerjamaah,
  Bermuamalah: imgBermuamalah
};

const INITIAL_ITEMS: Pasar4BItem[] = [
  {
    id: 'p4b-1',
    title: 'Kopi Arabika Highland Dempo 250g',
    pillar: 'Bermuamalah',
    price: 78000,
    unit: 'Pouch',
    city: 'Pagar Alam',
    mosqueAffiliation: 'Masjid Agung Kota Pagar Alam',
    merchantName: 'Roastery Besemah Berkah',
    merchantWhatsapp: '6281271001122',
    halalLabel: 'Halal MUI',
    image: imgBermuamalah,
    description:
      'Biji kopi arabika pilihan dari lereng Gunung Dempo, Pagar Alam, sangrai medium roast segar tanpa campuran.'
  },
  {
    id: 'p4b-2',
    title: 'Mushaf Al-Qur’an Hafalan & Rehal Jati',
    pillar: 'Berdakwah',
    price: 185000,
    unit: 'Set',
    city: 'Tangerang',
    mosqueAffiliation: 'Masjid Al-Barkah Bermuamalah',
    merchantName: 'Pustaka & Penerbitan Kitab Syariah',
    merchantId: 'u-5',
    merchantWhatsapp: '6281590001122',
    halalLabel: 'Tashih Kemenag',
    image: imgBerdakwah,
    description:
      'Paket mushaf tajwid warna ukuran A5 lengkap dengan rehal kayu jati ukir tangan untuk majelis dan keluarga.'
  },
  {
    id: 'p4b-3',
    title: 'Madu Hutan & Habbatussauda Thibbun',
    pillar: 'Bersyariah',
    price: 135000,
    unit: 'Paket',
    city: 'Bekasi',
    mosqueAffiliation: 'Masjid Al-Barkah Bermuamalah',
    merchantName: 'Herbal Thibbun Nabawi Al-Afiya',
    merchantId: 'u-4',
    merchantWhatsapp: '6281233445566',
    halalLabel: 'Halal ID31110003',
    image: imgBersyariah,
    description:
      'Kombinasi madu hutan murni 500g dan minyak habbatussauda perasan dingin dengan pengawasan kualitas syar’i.'
  },
  {
    id: 'p4b-4',
    title: 'Parcel Sembako Jumat Berbagi Umat',
    pillar: 'Berjamaah',
    price: 150000,
    unit: 'Keranjang',
    city: 'Jakarta Pusat',
    mosqueAffiliation: 'Masjid Agung Islamicity ABDICity Central',
    merchantName: 'Koperasi BMT Bersama Jamaah Istiqlal',
    merchantId: 'u-6',
    merchantWhatsapp: '628111223344',
    halalLabel: 'Amanah DKM',
    image: imgBerjamaah,
    description:
      'Beras pandan wangi 2kg, minyak goreng murni, kurma sukari, dan teh hijau untuk disalurkan kepada warga prasejahtera.'
  },
  {
    id: 'p4b-5',
    title: 'Kurma Ajwa Madinah Pilihan 500g',
    pillar: 'Bersyariah',
    price: 115000,
    unit: 'Kotak',
    city: 'Jakarta Selatan',
    mosqueAffiliation: 'Masjid Al-Azhar ABDICity Branch',
    merchantName: 'Herbal Thibbun Nabawi Al-Afiya',
    merchantId: 'u-4',
    merchantWhatsapp: '6281233445566',
    halalLabel: 'Halal MUI',
    image: imgBersyariah,
    description:
      'Kurma Ajwa asli kualitas premium untuk sahur, buka puasa sunnah, dan oleh-oleh keluarga penuh berkah.'
  },
  {
    id: 'p4b-6',
    title: 'Paket Wakaf 5 Kitab Fiqih Muamalah',
    pillar: 'Berdakwah',
    price: 260000,
    unit: 'Paket',
    city: 'Palembang',
    mosqueAffiliation: 'Masjid Agung Sultan Mahmud Badaruddin I Palembang',
    merchantName: 'Pustaka & Penerbitan Kitab Syariah',
    merchantId: 'u-5',
    merchantWhatsapp: '6281590001122',
    halalLabel: 'Wakaf Buku',
    image: imgBerdakwah,
    description:
      'Set buku panduan fiqih muamalah, adab bisnis Islam, dan sirah nabawiyah untuk perpustakaan masjid dan pesantren.'
  },
  {
    id: 'p4b-7',
    title: 'Paket Beras & Teh Hijau Posko Masjid',
    pillar: 'Berjamaah',
    price: 120000,
    unit: 'Paket',
    city: 'Pagar Alam',
    mosqueAffiliation: 'Masjid Agung Kota Pagar Alam',
    merchantName: 'Koperasi Jamaah Besemah',
    merchantWhatsapp: '6281271001199',
    halalLabel: 'Halal Lokal',
    image: imgBerjamaah,
    description:
      'Kebutuhan pokok dan teh hijau pegunungan Pagar Alam untuk santunan dhuafa serta jamuan kajian Subuh.'
  },
  {
    id: 'p4b-8',
    title: 'Sari Kopi Robusta & Gula Aren Besemah',
    pillar: 'Bermuamalah',
    price: 92000,
    unit: 'Bundel',
    city: 'Pagar Alam',
    mosqueAffiliation: 'Masjid Agung Kota Pagar Alam',
    merchantName: 'UMKM Kopi & Aren Pagar Alam',
    merchantWhatsapp: '6281271002288',
    halalLabel: 'Halal PIRT',
    image: imgBermuamalah,
    description:
      'Kopi robusta petik merah khas dataran tinggi Pagar Alam berpadu gula aren organik produksi petani binaan masjid.'
  },
  {
    id: 'p4b-9',
    title: 'Paket Pendampingan Sertifikasi Halal UMKM',
    pillar: 'Bersyariah',
    price: 1500000,
    unit: 'Program',
    city: 'Depok',
    mosqueAffiliation: 'Masjid Dian Al-Mahri (Masjid Kubah Emas)',
    merchantName: 'Jasa Konsultasi Keuangan & Pembukuan Syariah',
    merchantId: 'u-3',
    merchantWhatsapp: '6281122334455',
    halalLabel: 'Akad Ijarah',
    image: imgBersyariah,
    description:
      'Layanan konsultasi bahan baku, penyusunan dokumen SJPH, dan pendampingan hingga terbit sertifikat halal resmi.'
  }
];

const BAZAAR_SCHEDULES = [
  {
    id: 'bz-1',
    city: 'Pagar Alam',
    mosque: 'Masjid Agung Kota Pagar Alam',
    schedule: 'Ahad · 05:30 – 09:30 WIB',
    highlight: 'Kopi Dempo, teh pegunungan, hasil tani halal & lapak wakaf buku'
  },
  {
    id: 'bz-2',
    city: 'Jakarta Pusat',
    mosque: 'Masjid Agung Islamicity ABDICity Central',
    schedule: 'Jumat · 09:00 – 14:30 WIB',
    highlight: 'Pasar Jumat Berjamaah, parcel sembako berbagi & kuliner halal'
  },
  {
    id: 'bz-3',
    city: 'Palembang',
    mosque: 'Masjid Agung Sultan Mahmud Badaruddin I Palembang',
    schedule: 'Sabtu · 06:00 – 10:30 WIB',
    highlight: 'Bazar kuliner halal khas Palembang, busana syar’i & herbal sunnah'
  },
  {
    id: 'bz-4',
    city: 'Depok',
    mosque: 'Masjid Dian Al-Mahri (Masjid Kubah Emas)',
    schedule: 'Ahad · 06:00 – 11:00 WIB',
    highlight: 'Klinik halal UMKM, pustaka Al-Qur’an & bazar keluarga muslim'
  }
];

const PILLAR_OPTIONS: Array<'Semua' | Pillar4BCategory> = [
  'Semua',
  'Berdakwah',
  'Bersyariah',
  'Berjamaah',
  'Bermuamalah'
];

export const Pasar4B: React.FC<Pasar4BProps> = ({ onOpenQrisGateway }) => {
  const { t } = useI18n();

  const [selectedPillar, setSelectedPillar] = useState<'Semua' | Pillar4BCategory>('Semua');
  const [selectedCity, setSelectedCity] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isStallModalOpen, setIsStallModalOpen] = useState<boolean>(false);
  const [includeInfaq, setIncludeInfaq] = useState<boolean>(true);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  // Custom listings created by user via "Buka Lapak"
  const [customItems, setCustomItems] = useState<Pasar4BItem[]>(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_ITEMS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });

  // Persistent cart
  const [cart, setCart] = useState<CartEntry[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });

  // New stall form state
  const [newTitle, setNewTitle] = useState('');
  const [newPillar, setNewPillar] = useState<Pillar4BCategory>('Bermuamalah');
  const [newPrice, setNewPrice] = useState('');
  const [newUnit, setNewUnit] = useState('Pcs');
  const [newCity, setNewCity] = useState('Pagar Alam');
  const [newMerchant, setNewMerchant] = useState('');
  const [newDesc, setNewDesc] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_ITEMS_STORAGE_KEY, JSON.stringify(customItems));
    } catch {
      // ignore
    }
  }, [customItems]);

  const allItems = useMemo(() => [...customItems, ...INITIAL_ITEMS], [customItems]);

  const availableCities = useMemo(() => {
    const unique = Array.from(new Set<string>(allItems.map((item) => item.city))).sort((a, b) =>
      a.localeCompare(b, 'id')
    );
    return ['Semua', ...unique];
  }, [allItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allItems.filter((item) => {
      if (selectedPillar !== 'Semua' && item.pillar !== selectedPillar) return false;
      if (selectedCity !== 'Semua' && item.city !== selectedCity) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.merchantName.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.pillar.toLowerCase().includes(q)
      );
    });
  }, [allItems, selectedPillar, selectedCity, searchQuery]);

  const totalCartCount = useMemo(
    () => cart.reduce((acc, entry) => acc + entry.qty, 0),
    [cart]
  );

  const subtotal = useMemo(
    () => cart.reduce((acc, entry) => acc + entry.item.price * entry.qty, 0),
    [cart]
  );

  const infaqSuggestion = includeInfaq ? Math.round(subtotal * 0.025) : 0;
  const grandTotal = subtotal + infaqSuggestion;

  const addToCart = (item: Pasar4BItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.item.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.item.id === item.id ? { ...c, qty: c.qty + 1 } : c
        );
      }
      return [...prev, { item, qty: 1 }];
    });
    setRecentlyAddedId(item.id);
    window.setTimeout(() => {
      setRecentlyAddedId((curr) => (curr === item.id ? null : curr));
    }, 1200);
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.item.id === id ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((c) => c.item.id !== id));
  };

  const handleDirectQris = (item: Pasar4BItem) => {
    const matched = UMKM_LIST.find(
      (u) => u.id === item.merchantId || u.name === item.merchantName
    );
    onOpenQrisGateway({
      mode: 'merchant',
      merchantId: matched?.id || UMKM_LIST[0].id,
      akad: 'Pembayaran Produk Halal',
      amount: item.price,
      note: `Pasar 4B: 1x ${item.title} (${item.city})`
    });
  };

  const handleCartCheckoutQris = () => {
    if (cart.length === 0) return;
    const first = cart[0].item;
    const matched = UMKM_LIST.find(
      (u) => u.id === first.merchantId || u.name === first.merchantName
    );
    const noteSummary = cart
      .map((c) => `${c.qty}x ${c.item.title}`)
      .join(', ')
      .slice(0, 120);
    setIsCartOpen(false);
    onOpenQrisGateway({
      mode: 'merchant',
      merchantId: matched?.id || UMKM_LIST[0].id,
      akad: 'Pembayaran Produk Halal',
      amount: grandTotal,
      note: `Pasar 4B (${cart.length} item): ${noteSummary}`
    });
  };

  const handleCreateStallItem = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(newPrice.replace(/\D/g, ''));
    if (!newTitle.trim() || !numericPrice || numericPrice < 1000) return;

    const item: Pasar4BItem = {
      id: `p4b-custom-${Date.now()}`,
      title: newTitle.trim(),
      pillar: newPillar,
      price: numericPrice,
      unit: newUnit.trim() || 'Pcs',
      city: newCity,
      mosqueAffiliation: `Komunitas Masjid ${newCity}`,
      merchantName: newMerchant.trim() || `UMKM Berkah ${newCity}`,
      merchantWhatsapp: '6281234567890',
      halalLabel: 'Lapak Warga',
      image: PILLAR_IMAGE_MAP[newPillar],
      description:
        newDesc.trim() ||
        `Produk halal pilihan warga ${newCity} untuk pilar ${newPillar} di Pasar 4B.`
    };

    setCustomItems((prev) => [item, ...prev]);
    setNewTitle('');
    setNewPrice('');
    setNewMerchant('');
    setNewDesc('');
    setSelectedPillar('Semua');
    setSelectedCity('Semua');
    setIsStallModalOpen(false);
  };

  const resetFilters = () => {
    setSelectedPillar('Semua');
    setSelectedCity('Semua');
    setSearchQuery('');
  };

  const waOrderUrl = useMemo(() => {
    const lines = cart
      .map(
        (c) =>
          `- ${c.qty}x ${c.item.title} (Rp ${(
            c.item.price * c.qty
          ).toLocaleString('id-ID')})`
      )
      .join('\n');
    const msg = `Assalamu'alaikum Pasar 4B ABDICity,\n\nSaya ingin memesan:\n${lines}\n\nSubtotal: Rp ${subtotal.toLocaleString(
      'id-ID'
    )}${
      infaqSuggestion > 0
        ? `\nInfaq Masjid (2,5%): Rp ${infaqSuggestion.toLocaleString('id-ID')}`
        : ''
    }\nTotal: Rp ${grandTotal.toLocaleString('id-ID')}\n\nMohon konfirmasi ketersediaan. Terima kasih.`;
    return `https://wa.me/6281271001122?text=${encodeURIComponent(msg)}`;
  }, [cart, subtotal, infaqSuggestion, grandTotal]);

  return (
    <div className="space-y-8">
      {/* Editorial Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900">
        <img
          src={heroImg}
          alt="Pasar 4B ABDICity"
          referrerPolicy="no-referrer"
          className="w-full h-72 sm:h-80 object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-slate-950/20" />
        <div className="absolute inset-0 p-6 sm:p-8 flex flex-col justify-end">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-medium text-amber-300 tracking-wide">
                {t('pasar4b.eyebrow')}
              </p>
              <h2 className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
                {t('pasar4b.title')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-xl">
                {t('pasar4b.subtitle')}
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsStallModalOpen(true)}
                className="h-10 px-4 rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-xs border border-white/25 text-white text-xs font-semibold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Store className="w-4 h-4 shrink-0" />
                <span>{t('pasar4b.openStallBtn')}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="h-10 px-4 rounded-lg bg-amber-400 hover:bg-amber-300 text-emerald-950 text-xs font-bold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <ShoppingCart className="w-4 h-4 shrink-0" />
                <span>{t('pasar4b.cartBtn')}</span>
                <span className="font-mono tabular-nums">({totalCartCount})</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <div className="space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Segmented 4B Pillar Filter */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg overflow-x-auto scrollbar-none">
            {PILLAR_OPTIONS.map((pillar) => {
              const active = selectedPillar === pillar;
              return (
                <button
                  key={pillar}
                  type="button"
                  onClick={() => setSelectedPillar(pillar)}
                  className={`px-3.5 py-2 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {pillar === 'Semua' ? t('pasar4b.allPillars') : pillar}
                </button>
              );
            })}
          </div>

          {/* Search + City Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 lg:max-w-lg">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('pasar4b.searchPlaceholder')}
                className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 ps-9 pe-8 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Hapus pencarian"
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 shrink-0"
            >
              {availableCities.map((city) => (
                <option key={city} value={city}>
                  {city === 'Semua' ? t('pasar4b.allCities') : city}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-0.5">
          <span>
            {t('pasar4b.showingPrefix')}{' '}
            <strong className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {filteredItems.length}
            </strong>{' '}
            {t('pasar4b.showingSuffix')}
          </span>
          {(selectedPillar !== 'Semua' || selectedCity !== 'Semua' || searchQuery) && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-semibold text-emerald-800 dark:text-emerald-300 hover:underline"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t('pasar4b.resetFilter')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Product Grid */}
      {filteredItems.length === 0 ? (
        <div className="py-14 px-4 text-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-3">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t('pasar4b.emptyTitle')}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            {t('pasar4b.emptyDesc')}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="h-9 px-4 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold transition-colors"
          >
            {t('pasar4b.resetFilter')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const isAdded = recentlyAddedId === item.id;
            return (
              <article
                key={item.id}
                className="group bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <img
                      src={item.image}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-4 space-y-2">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {item.pillar}
                      <span aria-hidden="true"> · </span>
                      {item.city}
                      {item.halalLabel ? (
                        <>
                          <span aria-hidden="true"> · </span>
                          {item.halalLabel}
                        </>
                      ) : null}
                    </p>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate pt-1 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                      <span className="truncate">{item.merchantName}</span>
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      Rp {item.price.toLocaleString('id-ID')}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      / {item.unit}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => addToCart(item)}
                      className={`h-9 px-3 rounded-lg border text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                        isAdded
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-600 text-emerald-800 dark:text-emerald-300'
                          : 'bg-white dark:bg-slate-950 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-emerald-600'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span>{t('pasar4b.added')}</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5 shrink-0" />
                          <span>{t('pasar4b.addToCart')}</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDirectQris(item)}
                      className="h-9 px-3 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <QrCode className="w-3.5 h-3.5 shrink-0" />
                      <span>{t('pasar4b.buyNow')}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Community Bazaar Schedule Section */}
      <section className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {t('pasar4b.bazaarTitle')}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t('pasar4b.bazaarSubtitle')}
          </p>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
          {BAZAAR_SCHEDULES.map((bz) => (
            <div
              key={bz.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
            >
              <div className="space-y-1 min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {bz.mosque}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    {bz.city}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    {bz.schedule}
                  </span>
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">{bz.highlight}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedCity(bz.city);
                  setSelectedPillar('Semua');
                  window.scrollTo({ top: 180, behavior: 'smooth' });
                }}
                className="h-9 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-emerald-600 text-xs font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0 self-start sm:self-center"
              >
                {t('pasar4b.filterCityBtn')}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Slide-Over Cart Drawer */}
      <AnimatePresence>
        {isCartOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex justify-end"
            onClick={() => setIsCartOpen(false)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md h-full bg-white dark:bg-slate-900 border-s border-slate-200 dark:border-slate-800 flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {t('pasar4b.cartTitle')}
                  </h3>
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    ({totalCartCount})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {cart.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCart([])}
                      className="text-xs font-medium text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400"
                    >
                      {t('pasar4b.clearCart')}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsCartOpen(false)}
                    aria-label="Tutup keranjang"
                    className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4 divide-y divide-slate-200 dark:divide-slate-800">
                {cart.length === 0 ? (
                  <div className="py-16 text-center text-xs text-slate-500 dark:text-slate-400 space-y-3">
                    <ShoppingCart className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700" />
                    <p>{t('pasar4b.cartEmpty')}</p>
                  </div>
                ) : (
                  cart.map(({ item, qty }) => (
                    <div key={item.id} className="py-3.5 flex gap-3">
                      <img
                        src={item.image}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-lg object-cover shrink-0 bg-slate-100 dark:bg-slate-800"
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 line-clamp-1">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {item.pillar} · {item.city}
                        </p>
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-xs font-bold font-mono tabular-nums text-emerald-800 dark:text-emerald-300">
                            Rp {(item.price * qty).toLocaleString('id-ID')}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => updateQty(item.id, -1)}
                              aria-label="Kurangi"
                              className="w-7 h-7 rounded-md border border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-6 text-center text-xs font-mono tabular-nums font-semibold">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQty(item.id, 1)}
                              aria-label="Tambah"
                              className="w-7 h-7 rounded-md border border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.id)}
                              aria-label="Hapus"
                              className="w-7 h-7 rounded-md text-slate-400 hover:text-red-600 flex items-center justify-center"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800 space-y-3 bg-slate-50 dark:bg-slate-950/60">
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                      <span>{t('pasar4b.subtotal')}</span>
                      <span className="font-mono tabular-nums font-semibold">
                        Rp {subtotal.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <label className="flex items-center justify-between gap-2 cursor-pointer text-slate-700 dark:text-slate-300">
                      <span className="inline-flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={includeInfaq}
                          onChange={(e) => setIncludeInfaq(e.target.checked)}
                          className="rounded text-emerald-700 focus:ring-emerald-600"
                        />
                        <span>{t('pasar4b.infaqLabel')}</span>
                      </span>
                      <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                        Rp {infaqSuggestion.toLocaleString('id-ID')}
                      </span>
                    </label>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800 text-sm font-bold">
                      <span>{t('pasar4b.total')}</span>
                      <span className="font-mono tabular-nums text-emerald-800 dark:text-emerald-300">
                        Rp {grandTotal.toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={handleCartCheckoutQris}
                      className="w-full h-11 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                    >
                      <QrCode className="w-4 h-4 shrink-0" />
                      <span>{t('pasar4b.checkoutQris')}</span>
                    </button>
                    <a
                      href={waOrderUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                    >
                      <MessageSquare className="w-4 h-4 shrink-0" />
                      <span>{t('pasar4b.checkoutWa')}</span>
                    </a>
                  </div>
                </div>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Open New Stall Modal */}
      <AnimatePresence>
        {isStallModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setIsStallModalOpen(false)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleCreateStallItem}
              className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {t('pasar4b.stallModalTitle')}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {t('pasar4b.stallModalSubtitle')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsStallModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nama Produk / Layanan Halal
                  </label>
                  <input
                    required
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Contoh: Teh Hijau Gunung Dempo 100g"
                    className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Pilar 4B
                    </label>
                    <select
                      value={newPillar}
                      onChange={(e) => setNewPillar(e.target.value as Pillar4BCategory)}
                      className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    >
                      <option value="Berdakwah">Berdakwah</option>
                      <option value="Bersyariah">Bersyariah</option>
                      <option value="Berjamaah">Berjamaah</option>
                      <option value="Bermuamalah">Bermuamalah</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Kota
                    </label>
                    <select
                      value={newCity}
                      onChange={(e) => setNewCity(e.target.value)}
                      className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    >
                      <option value="Pagar Alam">Pagar Alam</option>
                      <option value="Palembang">Palembang</option>
                      <option value="Jakarta Pusat">Jakarta Pusat</option>
                      <option value="Jakarta Selatan">Jakarta Selatan</option>
                      <option value="Depok">Depok</option>
                      <option value="Bandung">Bandung</option>
                      <option value="Tangerang">Tangerang</option>
                      <option value="Bekasi">Bekasi</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Harga (Rp)
                    </label>
                    <input
                      required
                      type="text"
                      inputMode="numeric"
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value.replace(/\D/g, ''))}
                      placeholder="45000"
                      className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Satuan
                    </label>
                    <input
                      type="text"
                      value={newUnit}
                      onChange={(e) => setNewUnit(e.target.value)}
                      placeholder="Pcs / Kotak / Set"
                      className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nama Toko / UMKM
                  </label>
                  <input
                    type="text"
                    value={newMerchant}
                    onChange={(e) => setNewMerchant(e.target.value)}
                    placeholder="Contoh: Kebun Teh Berkah Dempo"
                    className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Deskripsi Singkat
                  </label>
                  <textarea
                    rows={2}
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Keunggulan halal, bahan alami, atau manfaat bagi umat..."
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsStallModalOpen(false)}
                  className="h-10 px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="h-10 px-4 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold"
                >
                  {t('pasar4b.stallSubmit')}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
