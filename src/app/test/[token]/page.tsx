'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams } from 'next/navigation';
import { QuestionCategory } from '@/types';
import { questions, categoryLabels } from '@/data/questions';
import {
  AlertTriangle,
  Shield,
  Lock,
  User,
  Phone,
  Play,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Loader2,
  XCircle,
  RefreshCw,
} from 'lucide-react';

// ─── Types ──────────────────────────────────────────────────
type Step = 'loading' | 'expired' | 'not-found' | 'already-done' | 'welcome' | 'test' | 'complete' | 'error';

interface TestLinkInfo {
  token: string;
  candidateName: string;
  mobile: string;
  jobTitle?: string;
  orgLevel?: string;
  createdAt: string;
  status: string;
  expiresAt?: string;
}

interface TestResultInfo {
  token: string;
  candidateName: string;
  mobile: string;
  scores: { IQ: number; EQ: number; DISC: number; MBTI: number };
  overallScore: number;
  completedAt: string;
}

// ─── Anti-Cheat Modal ───────────────────────────────────────
function AntiCheatModal({
  type,
  isOpen,
  onClose,
}: {
  type: 'warning' | 'locked';
  isOpen: boolean;
  onClose?: () => void;
}) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div className="relative bg-white rounded-2xl shadow-2xl p-6 sm:p-8 w-[calc(100%-2rem)] max-w-md text-center">
        <div
          className="w-14 h-14 sm:w-16 sm:h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
          style={{
            backgroundColor: type === 'warning' ? '#FEF3C7' : '#FEE2E2',
          }}
        >
          {type === 'warning' ? (
            <AlertTriangle size={28} className="text-amber-600" />
          ) : (
            <Lock size={28} className="text-red-600" />
          )}
        </div>
        <h3
          className="text-base sm:text-lg font-bold mb-2"
          style={{
            color: type === 'warning' ? '#D97706' : '#DC2626',
          }}
        >
          {type === 'warning'
            ? 'هشدار: خروج از صفحه تشخیص داده شد'
            : 'آزمون شما قفل شد'}
        </h3>
        <p className="text-xs sm:text-sm text-gray-500 mb-5 leading-6">
          {type === 'warning'
            ? 'تغییر زبانه یا خروج از صفحه ثبت شد. در صورت تکرار بیشتر، آزمون لغو خواهد شد.'
            : 'بیش از حد مجاز از صفحه خارج شدید. نتایج ذخیره نخواهد شد.'}
        </p>
        {type === 'warning' && onClose && (
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-sm font-medium text-white"
            style={{ backgroundColor: '#D97706' }}
          >
            متوجه شدم
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Loading / Error / Expired Screens ──────────────────────
function InfoScreen({
  icon,
  title,
  message,
  actionLabel,
  onAction,
}: {
  icon: React.ReactNode;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg p-6 sm:p-8 text-center">
          <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center bg-gray-100">
            {icon}
          </div>
          <h2 className="text-lg font-bold text-gray-800 mb-2">{title}</h2>
          <p className="text-sm text-gray-500 leading-6 mb-6">{message}</p>
          {actionLabel && onAction && (
            <button
              onClick={onAction}
              className="w-full py-3 rounded-xl text-sm font-bold text-white bg-blue-600"
            >
              {actionLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Welcome Screen (Mobile-First) ──────────────────────────
function WelcomeScreen({
  linkInfo,
  onStart,
  primaryColor,
  companyName,
}: {
  linkInfo: TestLinkInfo;
  onStart: (name: string, mobile: string) => void;
  primaryColor: string;
  companyName: string;
}) {
  const [name, setName] = useState(linkInfo.candidateName || '');
  const [mobile, setMobile] = useState(linkInfo.mobile || '');

  const canStart = name.trim().length >= 2 && mobile.trim().length >= 10;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 py-4 sm:py-6">
        <div className="max-w-lg mx-auto px-4 flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg shrink-0"
            style={{ backgroundColor: primaryColor }}
          >
            HR
          </div>
          <div>
            <h1 className="text-sm font-bold text-gray-800 leading-tight">{companyName}</h1>
            <p className="text-xs text-gray-400">سیستم ارزیابی هوشمند منابع انسانی</p>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-lg">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sm:p-8">
            <div
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl mx-auto mb-5 sm:mb-6 flex items-center justify-center"
              style={{ backgroundColor: `${primaryColor}10` }}
            >
              <ClipboardCheck size={32} style={{ color: primaryColor }} />
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-center text-gray-800 mb-1">
              آزمون ارزیابی شایستگی شغلی
            </h2>
            {linkInfo.jobTitle && (
              <p className="text-sm font-medium text-center mb-1" style={{ color: primaryColor }}>
                {linkInfo.jobTitle}
              </p>
            )}
            <p className="text-xs text-gray-400 text-center mb-6 sm:mb-8 leading-6">
              این آزمون شامل ۲۰ سوال در ۴ دسته‌بندی (IQ، EQ، DISC، MBTI) است.
              لطفاً تا پایان آزمون از تب‌دری یا خروج از صفحه خودداری کنید.
            </p>

            {/* Category badges */}
            <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-6 sm:mb-8">
              {(['IQ', 'EQ', 'DISC', 'MBTI'] as const).map((cat) => (
                <div
                  key={cat}
                  className="p-2.5 sm:p-3 rounded-xl border text-center"
                  style={{ borderColor: `${primaryColor}15`, backgroundColor: `${primaryColor}05` }}
                >
                  <span className="text-xs sm:text-sm font-medium" style={{ color: primaryColor }}>
                    {categoryLabels[cat]}
                  </span>
                  <p className="text-[10px] sm:text-xs text-gray-400 mt-0.5">
                    {cat === 'IQ' ? '۵ سوال · ۲۰ ثانیه‌ای' : '۵ سوال · ۶۰ ثانیه‌ای'}
                  </p>
                </div>
              ))}
            </div>

            {/* Form */}
            <div className="space-y-3 sm:space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5 text-gray-700">نام و نام خانوادگی</label>
                <div className="relative">
                  <User size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="نام خود را وارد کنید"
                    className="w-full pr-10 pl-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:border-transparent bg-gray-50 focus:bg-white transition-colors"
                    style={{ ['--tw-ring-color' as string]: primaryColor }}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5 text-gray-700">شماره موبایل</label>
                <div className="relative">
                  <Phone size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                    dir="ltr"
                    inputMode="numeric"
                    className="w-full pr-10 pl-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:border-transparent bg-gray-50 focus:bg-white transition-colors text-left"
                    style={{ ['--tw-ring-color' as string]: primaryColor }}
                  />
                </div>
              </div>

              {/* Rules */}
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-100">
                <p className="text-xs text-amber-700 leading-6">
                  <strong>قوانین آزمون:</strong> تب‌دری یا خروج از صفحه بیش از ۲ بار باعث قفل شدن آزمون می‌شود. لطفاً در طول آزمون از تغییر تب خودداری کنید.
                </p>
              </div>

              <button
                onClick={() => canStart && onStart(name.trim(), mobile.trim())}
                disabled={!canStart}
                className="w-full py-3.5 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 active:scale-[0.98]"
                style={{ backgroundColor: primaryColor }}
              >
                <Play size={16} />
                ورود به آزمون
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-100 py-3 mt-auto">
        <div className="max-w-lg mx-auto px-4 text-center text-[10px] sm:text-xs text-gray-400">
          <p>© ۱۴۰۴ پلتفرم ارزیابی هوشمند منابع انسانی - تمامی حقوق محفوظ است</p>
        </div>
      </footer>
    </div>
  );
}

// ─── Test Engine (Mobile-First) ─────────────────────────────
function TestEngineScreen({
  token,
  candidateName,
  mobile,
  primaryColor,
  companyName,
  onComplete,
}: {
  token: string;
  candidateName: string;
  mobile: string;
  primaryColor: string;
  companyName: string;
  onComplete: () => void;
}) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [showWarning, setShowWarning] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [timerDisplay, setTimerDisplay] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sectionTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isLockedRef = useRef(false);
  const isFinishedRef = useRef(false);
  const answersRef = useRef(answers);
  const currentQuestionIndexRef = useRef(currentQuestionIndex);
  const startTimeRef = useRef(Date.now());

  useEffect(() => { isLockedRef.current = isLocked; }, [isLocked]);
  useEffect(() => { isFinishedRef.current = isFinished; }, [isFinished]);
  useEffect(() => { answersRef.current = answers; }, [answers]);
  useEffect(() => { currentQuestionIndexRef.current = currentQuestionIndex; }, [currentQuestionIndex]);

  // Mark test as in_progress
  useEffect(() => {
    fetch(`/api/tests/${token}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'in_progress' }),
    }).catch(() => {});
  }, [token]);

  const allQuestions = questions;
  const currentQuestion = allQuestions[currentQuestionIndex];
  const currentCategory = currentQuestion?.category;

  const finishTest = useCallback(async () => {
    if (isFinishedRef.current) return;
    setIsFinished(true);
    isFinishedRef.current = true;
    if (timerRef.current) clearInterval(timerRef.current);
    if (sectionTimerRef.current) clearInterval(sectionTimerRef.current);
    timerRef.current = null;
    sectionTimerRef.current = null;

    setIsSubmitting(true);
    const durationSeconds = Math.round((Date.now() - startTimeRef.current) / 1000);

    try {
      const res = await fetch(`/api/tests/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answers: answersRef.current,
          candidateName,
          mobile,
          durationSeconds,
        }),
      });
      if (res.ok) {
        onComplete();
      }
    } catch (err) {
      console.error('Submit error:', err);
      // Still complete locally
      onComplete();
    }
    setIsSubmitting(false);
  }, [token, candidateName, mobile, onComplete]);

  // Timer management
  useEffect(() => {
    if (isLocked || isFinished || !currentQuestion || !currentCategory) {
      if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
      if (sectionTimerRef.current) { clearInterval(sectionTimerRef.current); sectionTimerRef.current = null; }
      return;
    }

    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    if (sectionTimerRef.current) { clearInterval(sectionTimerRef.current); sectionTimerRef.current = null; }

    if (currentCategory === 'IQ') {
      let remaining = currentQuestion.timer;
      requestAnimationFrame(() => setTimerDisplay(remaining));
      timerRef.current = setInterval(() => {
        remaining -= 1;
        setTimerDisplay(remaining);
        if (remaining <= 0) {
          if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
          const ci = currentQuestionIndexRef.current;
          if (ci < allQuestions.length - 1) {
            setCurrentQuestionIndex(ci + 1);
          }
        }
      }, 1000);
    } else {
      requestAnimationFrame(() => setTimerDisplay(currentQuestion.timer));
      const sectionStartIdx = allQuestions.findIndex((q) => q.category === currentCategory);
      const isFirstInSection = sectionStartIdx === currentQuestionIndexRef.current;
      if (isFirstInSection) {
        let sectionRemaining = 60;
        requestAnimationFrame(() => setTimerDisplay(sectionRemaining));
        sectionTimerRef.current = setInterval(() => {
          sectionRemaining -= 1;
          setTimerDisplay(sectionRemaining);
          if (sectionRemaining <= 0) {
            if (sectionTimerRef.current) { clearInterval(sectionTimerRef.current); sectionTimerRef.current = null; }
            const sectionQuestions = allQuestions.filter((q) => q.category === currentCategory);
            const sectionEndIdx = sectionStartIdx + sectionQuestions.length - 1;
            const nextIdx = sectionEndIdx + 1;
            if (nextIdx < allQuestions.length) {
              setCurrentQuestionIndex(nextIdx);
            } else {
              finishTest();
            }
          }
        }, 1000);
      }
    }

    return () => {
      if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
      if (sectionTimerRef.current) { clearInterval(sectionTimerRef.current); sectionTimerRef.current = null; }
    };
  }, [currentQuestionIndex, isFinished, isLocked, currentCategory, currentQuestion, allQuestions, finishTest]);

  // Anti-cheat
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && !isFinishedRef.current) {
        setTabSwitchCount((prev) => {
          const newCount = prev + 1;
          if (newCount >= 1) setShowWarning(true);
          if (newCount >= 3) { setIsLocked(true); isLockedRef.current = true; }
          return newCount;
        });
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  const handleSelectAnswer = useCallback(
    (optionIndex: number) => {
      if (isLocked || isFinished || !currentQuestion) return;
      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }));
    },
    [currentQuestion, isLocked, isFinished]
  );

  const handleNext = useCallback(() => {
    if (currentQuestionIndex < allQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      finishTest();
    }
  }, [currentQuestionIndex, allQuestions.length, finishTest]);

  // دکمه برگشت غیرفعال شد — بدون امکان بازگشت

  if (isLocked) {
    return <InfoScreen
      icon={<Lock size={28} className="text-red-500" />}
      title="آزمون قفل شد"
      message="بیش از حد مجاز از صفحه آزمون خارج شدید. نتایج شما ذخیره نخواهد شد. لطفاً با مدیریت منابع انسانی تماس بگیرید."
    />;
  }

  if (isSubmitting) {
    return <InfoScreen
      icon={<Loader2 size={28} className="text-blue-500 animate-spin" />}
      title="در حال ثبت نتایج..."
      message="لطفاً صبر کنید، پاسخ‌های شما در حال ذخیره‌سازی است."
    />;
  }

  if (!currentQuestion) return null;

  const progressPercent = ((currentQuestionIndex + 1) / allQuestions.length) * 100;
  const selectedAnswer = answers[currentQuestion.id];
  const timerColor = timerDisplay <= 10 ? '#DC2626' : timerDisplay <= 30 ? '#D97706' : primaryColor;
  const sectionStartIdx = allQuestions.findIndex((q) => q.category === currentCategory);
  const sectionQuestions = allQuestions.filter((q) => q.category === currentCategory);
  const questionInSection = currentQuestionIndex - sectionStartIdx + 1;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Minimal header */}
      <header className="bg-white border-b border-gray-100 py-2.5 sticky top-0 z-50">
        <div className="max-w-3xl mx-auto px-3 sm:px-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-xs"
              style={{ backgroundColor: primaryColor }}
            >
              HR
            </div>
            <span className="text-xs sm:text-sm font-medium hidden sm:inline text-gray-600">{companyName}</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="text-xs text-gray-500 truncate max-w-[80px] sm:max-w-none">{candidateName}</span>
            {tabSwitchCount > 0 && (
              <span className="text-[10px] sm:text-xs text-amber-600 flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-full">
                <Shield size={11} /> {tabSwitchCount}/۳
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl mx-auto w-full px-3 sm:px-4 py-4 sm:py-6 space-y-3 sm:space-y-4">
        {/* Progress */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-3 sm:p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs sm:text-sm font-medium text-gray-700">
              سوال {currentQuestionIndex + 1} از {allQuestions.length}
            </span>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span
                className="text-[10px] sm:text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ backgroundColor: `${primaryColor}12`, color: primaryColor }}
              >
                {categoryLabels[currentCategory]}
              </span>
              <span className="text-[10px] sm:text-xs text-gray-400">
                {questionInSection}/{sectionQuestions.length}
              </span>
            </div>
          </div>
          <div className="w-full h-1.5 sm:h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%`, backgroundColor: primaryColor }}
            />
          </div>
        </div>

        {/* Timer */}
        <div
          className="bg-white rounded-xl shadow-sm border p-3 sm:p-4 text-center"
          style={{ borderColor: timerDisplay <= 10 ? '#FCA5A5' : '#f3f4f6' }}
        >
          <p className="text-[10px] sm:text-xs text-gray-400 mb-0.5">
            {currentCategory === 'IQ' ? 'زمان باقی‌مانده سوال' : 'زمان باقی‌مانده بخش'}
          </p>
          <p className="text-2xl sm:text-3xl font-bold tabular-nums" style={{ color: timerColor }} dir="ltr">
            {Math.floor(Math.max(0, timerDisplay) / 60)}:{String(Math.max(0, timerDisplay) % 60).padStart(2, '0')}
          </p>
        </div>

        {/* Question */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6">
          <p className="text-sm sm:text-base font-medium leading-7 sm:leading-8 mb-4 sm:mb-6 text-gray-800">
            {currentQuestion.question}
          </p>
          <div className="space-y-2 sm:space-y-3">
            {currentQuestion.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => handleSelectAnswer(i)}
                className="w-full flex items-center gap-2.5 sm:gap-3 p-3 sm:p-4 rounded-xl border text-xs sm:text-sm text-right transition-all active:scale-[0.99]"
                style={{
                  borderColor: selectedAnswer === i ? primaryColor : '#e5e7eb',
                  backgroundColor: selectedAnswer === i ? `${primaryColor}08` : 'transparent',
                  color: selectedAnswer === i ? primaryColor : '#374151',
                  borderWidth: selectedAnswer === i ? 2 : 1,
                }}
              >
                <span
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[10px] sm:text-xs font-bold shrink-0"
                  style={{
                    backgroundColor: selectedAnswer === i ? primaryColor : `${primaryColor}12`,
                    color: selectedAnswer === i ? '#fff' : primaryColor,
                  }}
                >
                  {String.fromCharCode(1777 + i)}
                </span>
                <span className="font-medium">{opt}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Navigation — بدون دکمه قبلی */}
        <div className="flex items-center justify-end pb-6 sm:pb-8">
          <button
            onClick={handleNext}
            className="w-full sm:w-auto px-8 sm:px-10 py-3 rounded-xl text-xs sm:text-sm font-bold text-white transition-colors active:scale-[0.98]"
            style={{ backgroundColor: primaryColor }}
          >
            {currentQuestionIndex === allQuestions.length - 1 ? 'پایان آزمون' : 'بعدی'}
          </button>
        </div>
      </main>

      <AntiCheatModal type="warning" isOpen={showWarning} onClose={() => setShowWarning(false)} />
    </div>
  );
}

// ─── Complete Screen ────────────────────────────────────────
function CompleteScreen({ primaryColor, companyName }: { primaryColor: string; companyName: string }) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="bg-white border-b border-gray-100 py-4 sm:py-6">
        <div className="max-w-lg mx-auto px-4 flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg shrink-0"
            style={{ backgroundColor: primaryColor }}
          >
            HR
          </div>
          <div>
            <h1 className="text-sm font-bold text-gray-800 leading-tight">{companyName}</h1>
            <p className="text-xs text-gray-400">سیستم ارزیابی هوشمند منابع انسانی</p>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-lg">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sm:p-8 text-center">
            <div
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-full mx-auto mb-5 sm:mb-6 flex items-center justify-center"
              style={{ backgroundColor: `${primaryColor}12` }}
            >
              <CheckCircle2 size={32} style={{ color: primaryColor }} />
            </div>
            <h2 className="text-lg sm:text-xl font-bold mb-2 text-gray-800" style={{ color: primaryColor }}>
              آزمون شما با موفقیت ثبت شد
            </h2>
            <p className="text-sm font-medium text-gray-600 mb-2">با تشکر از صبر و همکاری شما</p>
            <p className="text-xs sm:text-sm text-gray-400 leading-7 mb-6 sm:mb-8">
              نتایج آزمون پس از بررسی توسط تیم منابع انسانی به اطلاع شما خواهد رسید.
              در صورت نیاز به تماس، از طریق شماره‌ای که در ابتدا ثبت کردید با شما ارتباط خواهیم گرفت.
            </p>
            <div
              className="p-3 sm:p-4 rounded-xl border mb-5 sm:mb-6"
              style={{ borderColor: `${primaryColor}15`, backgroundColor: `${primaryColor}05` }}
            >
              <div className="flex items-center justify-center gap-2 text-xs sm:text-sm text-gray-500">
                <Clock size={14} style={{ color: primaryColor }} />
                <span>زمان ثبت: {new Date().toLocaleDateString('fa-IR')}</span>
              </div>
            </div>
            <p className="text-[10px] sm:text-xs text-gray-400">
              برای اطلاع از وضعیت آزمون، لطفاً منتظر تماس تیم منابع انسانی بمانید.
            </p>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-100 py-3 mt-auto">
        <div className="max-w-lg mx-auto px-4 text-center text-[10px] sm:text-xs text-gray-400">
          <p>© ۱۴۰۴ پلتفرم ارزیابی هوشمند منابع انسانی - تمامی حقوق محفوظ است</p>
        </div>
      </footer>
    </div>
  );
}

// ─── Main Page Component ────────────────────────────────────
export default function CandidateTestPage() {
  const params = useParams();
  const token = params.token as string;

  const [step, setStep] = useState<Step>('loading');
  const [linkInfo, setLinkInfo] = useState<TestLinkInfo | null>(null);
  const [candidateName, setCandidateName] = useState('');
  const [mobile, setMobile] = useState('');

  // Default theme (candidate page doesn't have access to admin theme)
  const primaryColor = '#2563EB';
  const companyName = 'پلتفرم ارزیابی هوشمند منابع انسانی';

  // Fetch test info on mount
  useEffect(() => {
    async function fetchInfo() {
      try {
        const res = await fetch(`/api/tests/${token}`);
        const data = await res.json();

        if (!res.ok) {
          if (res.status === 410) setStep('expired');
          else if (res.status === 404) setStep('not-found');
          else setStep('error');
          return;
        }

        if (data.type === 'result') {
          setStep('already-done');
          return;
        }

        if (data.type === 'link') {
          if (data.data.status === 'completed') {
            setStep('already-done');
            return;
          }
          setLinkInfo(data.data);
          setCandidateName(data.data.candidateName || '');
          setMobile(data.data.mobile || '');
          setStep('welcome');
        }
      } catch {
        setStep('error');
      }
    }
    fetchInfo();
  }, [token]);

  const handleStart = (name: string, mob: string) => {
    setCandidateName(name);
    setMobile(mob);
    setStep('test');
  };

  const handleComplete = () => {
    setStep('complete');
  };

  // Loading
  if (step === 'loading') {
    return <InfoScreen
      icon={<Loader2 size={28} className="text-blue-500 animate-spin" />}
      title="در حال بارگذاری..."
      message="اطلاعات آزمون در حال دریافت است."
    />;
  }

  // Not found
  if (step === 'not-found') {
    return <InfoScreen
      icon={<XCircle size={28} className="text-red-500" />}
      title="لینک آزمون نامعتبر است"
      message="این لینک وجود ندارد یا حذف شده است. لطفاً لینک صحیح را از مدیریت منابع انسانی دریافت کنید."
      actionLabel="تلاش مجدد"
      onAction={() => { setStep('loading'); window.location.reload(); }}
    />;
  }

  // Expired
  if (step === 'expired') {
    return <InfoScreen
      icon={<Clock size={28} className="text-amber-500" />}
      title="لینک آزمون منقضی شده"
      message="مهلت شرکت در این آزمون به پایان رسیده است. لطفاً با مدیریت منابع انسانی تماس بگیرید."
    />;
  }

  // Already done
  if (step === 'already-done') {
    return <InfoScreen
      icon={<CheckCircle2 size={28} className="text-green-500" />}
      title="آزمون قبلاً تکمیل شده"
      message="شما قبلاً در این آزمون شرکت کرده‌اید. نتایج پس از بررسی به اطلاع شما خواهد رسید."
    />;
  }

  // Error
  if (step === 'error') {
    return <InfoScreen
      icon={<RefreshCw size={28} className="text-gray-500" />}
      title="خطا در بارگذاری"
      message="مشکلی در دریافت اطلاعات آزمون پیش آمده. لطفاً اتصال اینترنت خود را بررسی و دوباره تلاش کنید."
      actionLabel="تلاش مجدد"
      onAction={() => { setStep('loading'); window.location.reload(); }}
    />;
  }

  // Welcome
  if (step === 'welcome' && linkInfo) {
    return <WelcomeScreen
      linkInfo={linkInfo}
      onStart={handleStart}
      primaryColor={primaryColor}
      companyName={companyName}
    />;
  }

  // Test
  if (step === 'test') {
    return <TestEngineScreen
      token={token}
      candidateName={candidateName}
      mobile={mobile}
      primaryColor={primaryColor}
      companyName={companyName}
      onComplete={handleComplete}
    />;
  }

  // Complete
  if (step === 'complete') {
    return <CompleteScreen primaryColor={primaryColor} companyName={companyName} />;
  }

  return null;
}
