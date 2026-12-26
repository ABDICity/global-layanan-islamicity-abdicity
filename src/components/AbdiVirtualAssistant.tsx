import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowUpRight,
  Bot,
  Check,
  Copy,
  HeartHandshake,
  Maximize2,
  MessageSquareText,
  Mic,
  MicOff,
  Minimize2,
  RefreshCw,
  RotateCcw,
  Send,
  X
} from 'lucide-react';
import { PillarType } from '../types';
import { useI18n } from '../context/I18nContext';

interface AbdiVirtualAssistantProps {
  activePillar: PillarType;
  selectedCity: string;
  onNavigatePillar: (pillar: PillarType) => void;
  onOpenInfaqModal: (title?: string, amount?: number) => void;
}

interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  dalilRef?: string;
  recommendedPillar?: PillarType;
  actionLabel?: string;
  followUpSuggestions?: string[];
  isError?: boolean;
}

const STORAGE_KEY = 'abdicity_virtual_assistant_history_v1';

const PILLAR_DISPLAY_NAMES: Record<'id' | 'ar', Record<PillarType, string>> = {
  id: {
    platform: 'Platform Studio',
    berdakwah: '1. Berdakwah',
    bersyariah: '2. Bersyariah',
    berjamaah: '3. Berjamaah',
    bermuamalah: '4. Bermuamalah'
  },
  ar: {
    platform: 'استوديو المنصة',
    berdakwah: '١. الدعوة',
    bersyariah: '٢. الشريعة',
    berjamaah: '٣. الجماعة',
    bermuamalah: '٤. المعاملات'
  }
};

function createWelcomeMessage(locale: 'id' | 'ar', city: string): AssistantMessage {
  const time = new Date().toLocaleTimeString(locale === 'ar' ? 'ar-EG' : 'id-ID', {
    hour: '2-digit',
    minute: '2-digit'
  });

  if (locale === 'ar') {
    return {
      id: 'welcome-ar',
      role: 'assistant',
      text: `السلام عليكم ورحمة الله وبركاته.\n\nأهلاً بك في المساعد الافتراضي الذكي لمنصة ABDICity.cloud 4B الكافة. أنا جاهز لمساعدتك في شؤون الدعوة، والزكاة والشريعة، والبحث عن المساجد القريبة في ${city}، وفحص المنتجات الحلال، وكذلك تخطيط حلول المدن الذكية وأهداف التنمية المستدامة SDGs.`,
      timestamp: time,
      dalilRef: 'QS. Al-Ma’idah [5]: 2',
      recommendedPillar: 'platform',
      actionLabel: 'استوديو المنصة',
      followUpSuggestions: [
        'كيف أحسب زكاة المال والدخل وفق النصاب؟',
        'ما دور أهداف التنمية المستدامة SDGs في المساجد الذكية؟',
        'أرني ميزات التحقق من المنتجات الحلال'
      ]
    };
  }

  return {
    id: 'welcome-id',
    role: 'assistant',
    text: `Assalamu'alaikum Warahmatullahi Wabarakatuh.\n\nSelamat datang di Virtual Assistant Cerdas ABDICity.cloud 4B Kaffah. Saya siap membantu Anda seputar ibadah & dakwah, konsultasi syariah & zakat, masjid terdekat di ${city}, verifikasi produk halal & UMKM, hingga perancangan arsitektur smart city berbasis Al-Qur'an, Sunnah, dan SDGs.`,
    timestamp: time,
    dalilRef: "QS. Al-Ma'idah [5]: 2",
    recommendedPillar: 'platform',
    actionLabel: 'Jelajahi Platform 4B',
    followUpSuggestions: [
      'Bagaimana cara menghitung zakat penghasilan bulanan?',
      'Rekomendasikan langkah Eco-Mosque hemat air & surya',
      'Bagaimana cara cek produk halal lewat Halal Vision?'
    ]
  };
}

export const AbdiVirtualAssistant: React.FC<AbdiVirtualAssistantProps> = ({
  activePillar,
  selectedCity,
  onNavigatePillar,
  onOpenInfaqModal
}) => {
  const { locale, isArabic, t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);

  const [messages, setMessages] = useState<AssistantMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed reading virtual assistant history', e);
    }
    return [createWelcomeMessage(locale, selectedCity)];
  });

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const recognitionRef = useRef<any>(null);

  const supportsSpeech = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    } catch (e) {
      console.warn('Failed persisting virtual assistant history', e);
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isLoading]);

  const starterChips = useMemo(() => {
    if (isArabic) {
      return [
        `ملخص أثر المدينة الذكية في ${selectedCity}`,
        'ما ضوابط المضاربة والشراكة بلا ربا؟',
        'اقتراح ورد تدبر وعبادة يومية'
      ];
    }
    return [
      `Solusi Eco-Mosque & dakwah untuk ${selectedCity}`,
      'Jelaskan akad Musyarakah bebas riba bagi UMKM',
      'Susun jadwal amalan harian dari Subuh hingga Isya'
    ];
  }, [isArabic, selectedCity]);

  const handleSend = async (customText?: string) => {
    const trimmed = (customText ?? input).trim();
    if (!trimmed || isLoading) return;

    const nowStr = new Date().toLocaleTimeString(isArabic ? 'ar-EG' : 'id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });

    const userMessage: AssistantMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: nowStr
    };

    const nextHistory = [...messages, userMessage];
    setMessages(nextHistory);
    if (!customText) setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/platform/virtual-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory
            .filter((m) => !m.isError)
            .slice(-8)
            .map((m) => ({ role: m.role, text: m.text })),
          activePillar,
          selectedCity,
          locale
        })
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || t('assistant.errorFallback'));
      }

      const aiMessage: AssistantMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString(isArabic ? 'ar-EG' : 'id-ID', {
          hour: '2-digit',
          minute: '2-digit'
        }),
        dalilRef: data.dalilRef || undefined,
        recommendedPillar: data.recommendedPillar as PillarType,
        actionLabel: data.actionLabel || undefined,
        followUpSuggestions: Array.isArray(data.followUpSuggestions)
          ? data.followUpSuggestions
          : undefined
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (err: any) {
      const errorMessage: AssistantMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        text: err?.message || t('assistant.errorFallback'),
        timestamp: new Date().toLocaleTimeString(isArabic ? 'ar-EG' : 'id-ID', {
          hour: '2-digit',
          minute: '2-digit'
        }),
        isError: true
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleClearChat = () => {
    const fresh = [createWelcomeMessage(locale, selectedCity)];
    setMessages(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore storage errors
    }
  };

  const handleToggleVoice = () => {
    if (!supportsSpeech) return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognitionCtor =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) return;

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = isArabic ? 'ar-SA' : 'id-ID';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: any) => {
      const transcript = event?.results?.[0]?.[0]?.transcript;
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
      setIsListening(false);
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  const handleNavigate = (pillar: PillarType) => {
    onNavigatePillar(pillar);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Floating Launcher Button (positioned above docked MurottalFloatingPlayer) */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsOpen(true)}
            title={t('assistant.launcherTitle')}
            aria-label={t('assistant.launcherTitle')}
            className="fixed bottom-24 end-4 sm:end-6 z-40 flex items-center gap-2.5 bg-emerald-900 hover:bg-emerald-800 dark:bg-emerald-800 dark:hover:bg-emerald-700 text-white border border-amber-400/70 rounded-full ps-3 pe-4 py-2.5 shadow-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <span className="w-8 h-8 rounded-full bg-amber-400 text-emerald-950 flex items-center justify-center shrink-0">
              <MessageSquareText className="w-4 h-4" />
            </span>
            <span className="text-xs sm:text-sm font-bold whitespace-nowrap">
              {t('assistant.launcherLabel')}
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Interactive Virtual Assistant Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            role="dialog"
            aria-label={t('assistant.title')}
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={`fixed bottom-24 end-3 sm:end-6 z-50 flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl overflow-hidden transition-all ${
              isExpanded
                ? 'w-[calc(100vw-1.5rem)] sm:w-[580px] h-[calc(100vh-8.5rem)] max-h-[720px]'
                : 'w-[calc(100vw-1.5rem)] sm:w-[410px] h-[calc(100vh-9rem)] max-h-[580px]'
            }`}
          >
            {/* Header */}
            <div className="bg-emerald-950 dark:bg-slate-950 text-white px-4 py-3.5 border-b border-emerald-800/80 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-amber-400 text-emerald-950 flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-white truncate">{t('assistant.title')}</h2>
                  <p className="text-[11px] text-emerald-200 dark:text-slate-400 truncate">
                    {PILLAR_DISPLAY_NAMES[locale][activePillar]} · {selectedCity}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={handleClearChat}
                  title={t('assistant.clear')}
                  aria-label={t('assistant.clear')}
                  className="p-2 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-800/70 dark:hover:bg-slate-800 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsExpanded((prev) => !prev)}
                  title={isExpanded ? t('assistant.shrink') : t('assistant.expand')}
                  aria-label={isExpanded ? t('assistant.shrink') : t('assistant.expand')}
                  className="hidden sm:inline-flex p-2 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-800/70 dark:hover:bg-slate-800 transition-colors"
                >
                  {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title={t('assistant.close')}
                  aria-label={t('assistant.close')}
                  className="p-2 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-800/70 dark:hover:bg-slate-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Subtitle & Quick Infaq Shortcut */}
            <div className="px-4 py-2 bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-[11px] shrink-0">
              <span className="text-slate-600 dark:text-slate-400 truncate">
                {t('assistant.subtitle')}
              </span>
              <button
                type="button"
                onClick={() => onOpenInfaqModal('Infaq & Wakaf Digital ABDICity 4B', 50000)}
                className="flex items-center gap-1 text-emerald-800 dark:text-amber-300 font-semibold hover:underline shrink-0"
              >
                <HeartHandshake className="w-3.5 h-3.5" />
                <span>{t('assistant.quickInfaq')}</span>
              </button>
            </div>

            {/* Conversation Stream */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white dark:bg-slate-900">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1.5`}
                  >
                    <div
                      className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line ${
                        isUser
                          ? 'bg-emerald-800 text-white rounded-be-sm'
                          : msg.isError
                          ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 border border-rose-200 dark:border-rose-800 rounded-bs-sm'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-bs-sm'
                      }`}
                    >
                      {msg.text}

                      {!isUser && msg.dalilRef && (
                        <div className="mt-2.5 pt-2 border-t border-slate-200/80 dark:border-slate-700 text-[11px] font-medium text-emerald-800 dark:text-amber-300">
                          {t('assistant.dalilLabel')}: {msg.dalilRef}
                        </div>
                      )}
                    </div>

                    {/* Meta & Quick Actions */}
                    <div className="flex flex-wrap items-center gap-2 px-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-mono tabular-nums">{msg.timestamp}</span>

                      {!isUser && !msg.isError && (
                        <>
                          <span aria-hidden="true">·</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(msg.id, msg.text)}
                            className="inline-flex items-center gap-1 hover:text-emerald-800 dark:hover:text-emerald-300 transition-colors"
                          >
                            {copiedId === msg.id ? (
                              <Check className="w-3 h-3 text-emerald-700 dark:text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                            <span>{copiedId === msg.id ? t('assistant.copied') : t('assistant.copy')}</span>
                          </button>

                          {msg.recommendedPillar && msg.actionLabel && (
                            <button
                              type="button"
                              onClick={() => handleNavigate(msg.recommendedPillar!)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors"
                            >
                              <span>{msg.actionLabel}</span>
                              <ArrowUpRight className="w-3 h-3 shrink-0" />
                            </button>
                          )}
                        </>
                      )}
                    </div>

                    {/* Follow-up Suggestions */}
                    {!isUser &&
                      msg.followUpSuggestions &&
                      msg.followUpSuggestions.length > 0 &&
                      msg.id === messages[messages.length - 1]?.id && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {msg.followUpSuggestions.map((sug, idx) => (
                            <button
                              type="button"
                              key={idx}
                              disabled={isLoading}
                              onClick={() => handleSend(sug)}
                              className="text-start text-[11px] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-600 dark:hover:border-emerald-500 transition-colors disabled:opacity-50"
                            >
                              {sug}
                            </button>
                          ))}
                        </div>
                      )}
                  </div>
                );
              })}

              {isLoading && (
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 px-1 py-1">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-700 dark:text-emerald-400" />
                  <span>{t('assistant.thinking')}</span>
                </div>
              )}

              <div ref={scrollEndRef} />
            </div>

            {/* Quick Contextual Prompts when chat is fresh */}
            {messages.length <= 1 && (
              <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 flex items-center gap-1.5 overflow-x-auto scrollbar-none shrink-0">
                {starterChips.map((chip, idx) => (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => handleSend(chip)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-600 whitespace-nowrap shrink-0 transition-colors"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-3 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-end gap-2 shrink-0"
            >
              {supportsSpeech && (
                <button
                  type="button"
                  onClick={handleToggleVoice}
                  aria-label={isListening ? 'Hentikan rekaman suara' : 'Input suara'}
                  title={isListening ? 'Hentikan rekaman suara' : 'Input suara'}
                  className={`p-2.5 rounded-xl border transition-colors shrink-0 ${
                    isListening
                      ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-400 text-rose-700 dark:text-rose-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              )}

              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={t('assistant.placeholder')}
                className="flex-1 resize-none max-h-24 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-700 dark:focus:border-emerald-500"
              />

              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                aria-label={t('assistant.send')}
                className="px-3.5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">{t('assistant.send')}</span>
              </button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
};
