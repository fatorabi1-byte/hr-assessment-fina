'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { QuestionCategory, CompletedTestResult } from '@/types';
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
} from 'lucide-react';

// ─── Anti-Cheat Modal ────────────────────────────────────────────────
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
      <div className="relative bg-card rounded-2xl shadow-2xl p-8 w-full max-w-md mx-4 border text-center">
        <div
          className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
          style={{
            backgroundColor: type === 'warning' ? '#FEF3C7' : '#FEE2E2',
          }}
        >
          {type === 'warning' ? (
            <AlertTriangle size={32} className="text-amber-600" />
          ) : (
            <Lock size={32} className="text-red-600" />
          )}
        </div>
        <h3
          className="text-lg font-bold mb-2"
          style={{
            color: type === 'warning' ? '#D97706' : '#DC2626',
          }}
        >
          {type === 'warning'
            ? 'هشدار: خروج از صفحه آزمون تشخیص داده شد'
            : 'آزمون شما به دلیل نقض قوانین قفل شد'}
        </h3>
        <p className="text-sm text-muted-foreground mb-6 leading-6">
          {type === 'warning'
            ? 'تغییر زبانه یا خروج از صفحه آزمون ثبت شد. در صورت تکرار بیشتر، آزمون شما لغو خواهد شد.'
            : 'بیش از حد مجاز از صفحه آزمون خارج شدید. نتایج شما ذخیره نخواهد شد.'}
        </p>
        {type === 'warning' && onClose && (
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl text-sm font-medium text-white transition-colors"
            style={{ backgroundColor: '#D97706' }}
          >
            متوجه شدم
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Step 1: Welcome Screen ─────────────────────────────────────────
function CandidateWelcome({
  onStart,
}: {
  onStart: (name: string, mobile: string) => void;
}) {
  const { primaryColor, companyName } = useTheme();
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');

  const handleStart = () => {
    if (name.trim() && mobile.trim()) {
      onStart(name.trim(), mobile.trim());
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Top branded bar */}
      <header
        className="border-b py-6"
        style={{
          borderColor: `${primaryColor}20`,
          backgroundColor: `${primaryColor}08`,
        }}
      >
        <div className="max-w-lg mx-auto px-4 flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg shrink-0"
            style={{ backgroundColor: primaryColor }}
          >
            HR
          </div>
          <div>
            <h1 className="text-sm font-bold text-foreground leading-tight">
              {companyName}
            </h1>
            <p className="text-xs text-muted-foreground">
              سیستم ارزیابی هوشمند منابع انسانی
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-lg">
          <div className="bg-card rounded-2xl border p-6 sm:p-8">
            {/* Icon */}
            <div
              className="w-20 h-20 rounded-2xl mx-auto mb-6 flex items-center justify-center"
              style={{ backgroundColor: `${primaryColor}15` }}
            >
              <ClipboardCheck size={40} style={{ color: primaryColor }} />
            </div>

            {/* Title */}
            <h2 className="text-xl font-bold text-center mb-2">
              آزمون ارزیابی شایستگی شغلی
            </h2>
            <p className="text-sm text-muted-foreground text-center mb-1">
              کارشناس فروش
            </p>
            <p className="text-xs text-muted-foreground text-center mb-8 leading-6">
              این آزمون شامل ۲۰ سوال در ۴ دسته‌بندی (IQ، EQ، DISC، MBTI) است.
              لطفاً تا پایان آزمون از تب‌دری یا خروج از صفحه خودداری کنید.
            </p>

            {/* Category badges */}
            <div className="grid grid-cols-2 gap-3 mb-8">
              {(['IQ', 'EQ', 'DISC', 'MBTI'] as const).map((cat) => (
                <div
                  key={cat}
                  className="p-3 rounded-xl border text-center"
                  style={{ borderColor: `${primaryColor}20`, backgroundColor: `${primaryColor}05` }}
                >
                  <span className="text-sm font-medium" style={{ color: primaryColor }}>
                    {categoryLabels[cat]}
                  </span>
                  <p className="text-xs text-muted-foreground mt-1">
                    {cat === 'IQ' ? '۵ سوال · ۲۰ ثانیه‌ای' : '۵ سوال · ۶۰ ثانیه‌ای'}
                  </p>
                </div>
              ))}
            </div>

            {/* Form */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  نام و نام خانوادگی
                </label>
                <div className="relative">
                  <User size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="نام خود را وارد کنید"
                    className="w-full pr-10 pl-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 bg-background"
                    style={{
                      borderColor: '#e2e8f0',
                      ['--tw-ring-color' as string]: primaryColor,
                    }}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  شماره موبایل
                </label>
                <div className="relative">
                  <Phone size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                    dir="ltr"
                    className="w-full pr-10 pl-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 bg-background text-left"
                    style={{
                      borderColor: '#e2e8f0',
                      ['--tw-ring-color' as string]: primaryColor,
                    }}
                  />
                </div>
              </div>
              <button
                onClick={handleStart}
                disabled={!name.trim() || !mobile.trim()}
                className="w-full py-3 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                style={{ backgroundColor: primaryColor }}
              >
                <Play size={16} />
                ورود به آزمون
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-card py-4 mt-auto">
        <div className="max-w-lg mx-auto px-4 text-center text-xs text-muted-foreground">
          <p>© ۱۴۰۴ پلتفرم ارزیابی هوشمند منابع انسانی - تمامی حقوق محفوظ است</p>
        </div>
      </footer>
    </div>
  );
}

// ─── Step 2: Test Engine ─────────────────────────────────────────────
function CandidateTest({
  token,
  candidateName,
  mobile,
  onComplete,
}: {
  token: string;
  candidateName: string;
  mobile: string;
  onComplete: () => void;
}) {
  const { primaryColor, companyName } = useTheme();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [showWarning, setShowWarning] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [timerDisplay, setTimerDisplay] = useState(0);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sectionTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isLockedRef = useRef(false);
  const isFinishedRef = useRef(false);
  const answersRef = useRef(answers);
  const currentQuestionIndexRef = useRef(currentQuestionIndex);

  useEffect(() => { isLockedRef.current = isLocked; }, [isLocked]);
  useEffect(() => { isFinishedRef.current = isFinished; }, [isFinished]);
  useEffect(() => { answersRef.current = answers; }, [answers]);
  useEffect(() => { currentQuestionIndexRef.current = currentQuestionIndex; }, [currentQuestionIndex]);

  // Load saved state for this token
  useEffect(() => {
    const loadSaved = () => {
      try {
        const saved = localStorage.getItem(`hr-candidate-${token}`);
        if (saved) {
          const state = JSON.parse(saved);
          if (state.currentQuestionIndex !== undefined) setCurrentQuestionIndex(state.currentQuestionIndex);
          if (state.answers) setAnswers(state.answers);
          if (state.isFinished) {
            setIsFinished(true);
            isFinishedRef.current = true;
          }
        }
      } catch {
        // ignore
      }
    };
    const id = requestAnimationFrame(loadSaved);
    return () => cancelAnimationFrame(id);
  }, [token]);

  // Update test link status to in_progress
  useEffect(() => {
    try {
      const linksRaw = localStorage.getItem('hr-test-links');
      if (linksRaw) {
        const links = JSON.parse(linksRaw);
        const updated = links.map((l: { token: string; status: string }) =>
          l.token === token ? { ...l, status: 'in_progress' } : l
        );
        localStorage.setItem('hr-test-links', JSON.stringify(updated));
      }
    } catch {
      // ignore
    }
  }, [token]);

  // Auto-save answers per token
  useEffect(() => {
    if (!isFinished) {
      localStorage.setItem(
        `hr-candidate-${token}`,
        JSON.stringify({
          answers,
          currentQuestionIndex,
          isFinished: false,
        })
      );
    }
  }, [answers, currentQuestionIndex, isFinished, token]);

  const allQuestions = questions;
  const currentQuestion = allQuestions[currentQuestionIndex];
  const currentCategory = currentQuestion?.category;

  const finishTest = useCallback(() => {
    setIsFinished(true);
    isFinishedRef.current = true;
    if (timerRef.current) clearInterval(timerRef.current);
    if (sectionTimerRef.current) clearInterval(sectionTimerRef.current);
    timerRef.current = null;
    sectionTimerRef.current = null;

    // Save completed test result
    const result: CompletedTestResult = {
      token,
      answers: answersRef.current,
      completedAt: new Date().toISOString(),
      candidateName,
      mobile,
    };
    localStorage.setItem(`hr-completed-${token}`, JSON.stringify(result));

    // Mark test link as completed
    try {
      const linksRaw = localStorage.getItem('hr-test-links');
      if (linksRaw) {
        const links = JSON.parse(linksRaw);
        const updated = links.map((l: { token: string; status: string }) =>
          l.token === token ? { ...l, status: 'completed' } : l
        );
        localStorage.setItem('hr-test-links', JSON.stringify(updated));
      }
    } catch {
      // ignore
    }

    localStorage.removeItem(`hr-candidate-${token}`);
    onComplete();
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

      const sectionStartIdx = allQuestions.findIndex(
        (q) => q.category === currentCategory
      );
      const isFirstInSection = sectionStartIdx === currentQuestionIndexRef.current;

      if (isFirstInSection) {
        let sectionRemaining = 120;
        requestAnimationFrame(() => setTimerDisplay(sectionRemaining));

        sectionTimerRef.current = setInterval(() => {
          sectionRemaining -= 1;
          setTimerDisplay(sectionRemaining);
          if (sectionRemaining <= 0) {
            if (sectionTimerRef.current) { clearInterval(sectionTimerRef.current); sectionTimerRef.current = null; }
            const sectionQuestions = allQuestions.filter(
              (q) => q.category === currentCategory
            );
            const sectionEndIdx = sectionStartIdx + sectionQuestions.length - 1;
            const nextSectionIndex = sectionEndIdx + 1;
            if (nextSectionIndex < allQuestions.length) {
              setCurrentQuestionIndex(nextSectionIndex);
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
          if (newCount === 1) setShowWarning(true);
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

  const handlePrev = useCallback(() => {
    if (currentQuestionIndex > 0) setCurrentQuestionIndex(currentQuestionIndex - 1);
  }, [currentQuestionIndex]);

  if (isLocked) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <div className="flex-1 flex items-center justify-center p-4">
          <AntiCheatModal type="locked" isOpen={true} />
        </div>
      </div>
    );
  }

  const progressPercent = ((currentQuestionIndex + 1) / allQuestions.length) * 100;
  const selectedAnswer = currentQuestion ? answers[currentQuestion.id] : undefined;
  const timerColor = timerDisplay <= 10 ? '#DC2626' : timerDisplay <= 30 ? '#D97706' : primaryColor;

  if (!currentQuestion) return null;

  // Get current section range for display
  const sectionStartIdx = allQuestions.findIndex((q) => q.category === currentCategory);
  const sectionQuestions = allQuestions.filter((q) => q.category === currentCategory);
  const questionInSection = currentQuestionIndex - sectionStartIdx + 1;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Minimal branded header */}
      <header
        className="border-b py-3"
        style={{
          borderColor: `${primaryColor}20`,
          backgroundColor: `${primaryColor}08`,
        }}
      >
        <div className="max-w-3xl mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-xs"
              style={{ backgroundColor: primaryColor }}
            >
              HR
            </div>
            <span className="text-sm font-medium hidden sm:inline">{companyName}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground">{candidateName}</span>
            {tabSwitchCount > 0 && (
              <span className="text-xs text-amber-600 flex items-center gap-1">
                <Shield size={12} /> {tabSwitchCount}/۳
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-6 space-y-5">
        {/* Progress bar */}
        <div className="bg-card rounded-xl border p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">
              سوال {currentQuestionIndex + 1} از {allQuestions.length}
            </span>
            <div className="flex items-center gap-2">
              <span
                className="text-xs px-2.5 py-1 rounded-full font-medium"
                style={{ backgroundColor: `${primaryColor}15`, color: primaryColor }}
              >
                {categoryLabels[currentCategory]}
              </span>
              <span className="text-xs text-muted-foreground">
                {questionInSection}/{sectionQuestions.length}
              </span>
            </div>
          </div>
          <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%`, backgroundColor: primaryColor }}
            />
          </div>
        </div>

        {/* Timer */}
        <div
          className="bg-card rounded-xl border p-4 text-center"
          style={{ borderColor: timerDisplay <= 10 ? '#FCA5A5' : '#e2e8f0' }}
        >
          <p className="text-xs text-muted-foreground mb-1">
            {currentCategory === 'IQ' ? 'زمان باقی‌مانده سوال' : 'زمان باقی‌مانده بخش'}
          </p>
          <p className="text-3xl font-bold tabular-nums" style={{ color: timerColor }} dir="ltr">
            {Math.floor(Math.max(0, timerDisplay) / 60)}:{String(Math.max(0, timerDisplay) % 60).padStart(2, '0')}
          </p>
        </div>

        {/* Question */}
        <div className="bg-card rounded-xl border p-6">
          <p className="text-base font-medium leading-8 mb-6">{currentQuestion.question}</p>
          <div className="space-y-3">
            {currentQuestion.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => handleSelectAnswer(i)}
                className="w-full flex items-center gap-3 p-4 rounded-xl border text-sm text-right transition-all hover:shadow-sm"
                style={{
                  borderColor: selectedAnswer === i ? primaryColor : '#e2e8f0',
                  backgroundColor: selectedAnswer === i ? `${primaryColor}08` : 'transparent',
                  color: selectedAnswer === i ? primaryColor : '#374151',
                  borderWidth: selectedAnswer === i ? 2 : 1,
                }}
              >
                <span
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                  style={{
                    backgroundColor: selectedAnswer === i ? primaryColor : `${primaryColor}15`,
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
        <div className="flex items-center justify-end pb-8">
          <button
            onClick={handleNext}
            className="px-6 py-3 rounded-xl text-sm font-bold text-white transition-colors"
            style={{ backgroundColor: primaryColor }}
          >
            {currentQuestionIndex === allQuestions.length - 1 ? 'پایان آزمون' : 'سوال بعدی'}
          </button>
        </div>
      </main>

      <AntiCheatModal
        type="warning"
        isOpen={showWarning}
        onClose={() => setShowWarning(false)}
      />
    </div>
  );
}

// ─── Step 3: Completion Screen ───────────────────────────────────────
function CandidateComplete() {
  const { primaryColor, companyName } = useTheme();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Branded header */}
      <header
        className="border-b py-6"
        style={{
          borderColor: `${primaryColor}20`,
          backgroundColor: `${primaryColor}08`,
        }}
      >
        <div className="max-w-lg mx-auto px-4 flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg shrink-0"
            style={{ backgroundColor: primaryColor }}
          >
            HR
          </div>
          <div>
            <h1 className="text-sm font-bold text-foreground leading-tight">
              {companyName}
            </h1>
            <p className="text-xs text-muted-foreground">
              سیستم ارزیابی هوشمند منابع انسانی
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-lg">
          <div className="bg-card rounded-2xl border p-6 sm:p-8 text-center">
            {/* Success icon */}
            <div
              className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{ backgroundColor: `${primaryColor}15` }}
            >
              <CheckCircle2 size={40} style={{ color: primaryColor }} />
            </div>

            <h2 className="text-xl font-bold mb-3" style={{ color: primaryColor }}>
              آزمون شما با موفقیت ثبت شد
            </h2>

            <p className="text-base text-foreground font-medium mb-2">
              با تشکر از صبر و همکاری شما
            </p>

            <p className="text-sm text-muted-foreground leading-7 mb-8">
              نتایج آزمون پس از بررسی توسط تیم منابع انسانی به اطلاع شما خواهد رسید.
              <br />
              در صورت نیاز به تماس، از طریق شماره‌ای که در ابتدا ثبت کردید با شما ارتباط خواهیم گرفت.
            </p>

            {/* Additional info */}
            <div
              className="p-4 rounded-xl border mb-6"
              style={{
                borderColor: `${primaryColor}20`,
                backgroundColor: `${primaryColor}05`,
              }}
            >
              <div className="flex items-center justify-center gap-2 text-sm">
                <Clock size={16} style={{ color: primaryColor }} />
                <span className="text-muted-foreground">
                  زمان ثبت: {new Date().toLocaleDateString('fa-IR')}
                </span>
              </div>
            </div>

            <p className="text-xs text-muted-foreground">
              برای اطلاع از وضعیت آزمون، لطفاً منتظر تماس تیم منابع انسانی بمانید.
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t bg-card py-4 mt-auto">
        <div className="max-w-lg mx-auto px-4 text-center text-xs text-muted-foreground">
          <p>© ۱۴۰۴ پلتفرم ارزیابی هوشمند منابع انسانی - تمامی حقوق محفوظ است</p>
        </div>
      </footer>
    </div>
  );
}

// ─── CandidateView Wrapper ───────────────────────────────────────────
type CandidateStep = 'welcome' | 'test' | 'complete';

export default function CandidateView({ token }: { token: string }) {
  const [step, setStep] = useState<CandidateStep>('welcome');
  const [candidateName, setCandidateName] = useState('');
  const [mobile, setMobile] = useState('');

  // Check if test was already completed or in progress
  useEffect(() => {
    const checkState = () => {
      try {
        const completed = localStorage.getItem(`hr-completed-${token}`);
        if (completed) {
          const data = JSON.parse(completed);
          setCandidateName(data.candidateName || '');
          setMobile(data.mobile || '');
          setStep('complete');
          return;
        }

        // Check if there's a saved in-progress test
        const saved = localStorage.getItem(`hr-candidate-${token}`);
        if (saved) {
          // Check the test links for candidate info
          const linksRaw = localStorage.getItem('hr-test-links');
          if (linksRaw) {
            const links = JSON.parse(linksRaw);
            const link = links.find((l: { token: string }) => l.token === token);
            if (link) {
              setCandidateName(link.candidateName || '');
              setMobile(link.mobile || '');
              setStep('test');
            }
          }
        }
      } catch {
        // ignore
      }
    };
    const id = requestAnimationFrame(checkState);
    return () => cancelAnimationFrame(id);
  }, [token]);

  const handleWelcomeStart = (name: string, mob: string) => {
    setCandidateName(name);
    setMobile(mob);
    setStep('test');
  };

  const handleTestComplete = () => {
    setStep('complete');
  };

  switch (step) {
    case 'welcome':
      return <CandidateWelcome onStart={handleWelcomeStart} />;
    case 'test':
      return (
        <CandidateTest
          token={token}
          candidateName={candidateName}
          mobile={mobile}
          onComplete={handleTestComplete}
        />
      );
    case 'complete':
      return <CandidateComplete />;
    default:
      return <CandidateWelcome onStart={handleWelcomeStart} />;
  }
}
