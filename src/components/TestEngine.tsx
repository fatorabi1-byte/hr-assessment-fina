'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { QuestionCategory } from '@/types';
import { questions, categoryLabels } from '@/data/questions';
import { AlertTriangle, Shield, Lock, User, Play } from 'lucide-react';

export function AntiCheatModal({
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

interface TestEngineProps {
  onComplete: (answers: Record<string, number>, candidateName: string) => void;
}

export default function TestEngine({ onComplete }: TestEngineProps) {
  const { primaryColor } = useTheme();

  // Test states
  const [started, setStarted] = useState(false);
  const [candidateName, setCandidateName] = useState('');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [showWarning, setShowWarning] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  // Timer display - derived from refs that track the interval state
  const [timerDisplay, setTimerDisplay] = useState(0);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sectionTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isLockedRef = useRef(false);
  const isFinishedRef = useRef(false);
  const answersRef = useRef(answers);
  const candidateNameRef = useRef(candidateName);
  const currentQuestionIndexRef = useRef(currentQuestionIndex);

  // Sync refs via effects
  useEffect(() => { isLockedRef.current = isLocked; }, [isLocked]);
  useEffect(() => { isFinishedRef.current = isFinished; }, [isFinished]);
  useEffect(() => { answersRef.current = answers; }, [answers]);
  useEffect(() => { candidateNameRef.current = candidateName; }, [candidateName]);
  useEffect(() => { currentQuestionIndexRef.current = currentQuestionIndex; }, [currentQuestionIndex]);

  const allQuestions = questions;
  const currentQuestion = allQuestions[currentQuestionIndex];
  const currentCategory = currentQuestion?.category;

  // finishTest
  const finishTest = useCallback(() => {
    setIsFinished(true);
    isFinishedRef.current = true;
    if (timerRef.current) clearInterval(timerRef.current);
    if (sectionTimerRef.current) clearInterval(sectionTimerRef.current);
    timerRef.current = null;
    sectionTimerRef.current = null;
    localStorage.removeItem('hr-test-state');
    onComplete(answersRef.current, candidateNameRef.current);
  }, [onComplete]);

  // Load saved state on mount
  useEffect(() => {
    const loadSaved = () => {
      try {
        const saved = localStorage.getItem('hr-test-state');
        if (saved) {
          const state = JSON.parse(saved);
          if (state.started) setStarted(true);
          if (state.candidateName) setCandidateName(state.candidateName);
          if (state.currentQuestionIndex !== undefined) setCurrentQuestionIndex(state.currentQuestionIndex);
          if (state.answers) setAnswers(state.answers);
        }
      } catch {
        // ignore
      }
    };
    // Defer setState calls to avoid synchronous setState in effect
    const id = requestAnimationFrame(loadSaved);
    return () => cancelAnimationFrame(id);
  }, []);

  // Auto-save
  useEffect(() => {
    if (started && !isFinished) {
      localStorage.setItem(
        'hr-test-state',
        JSON.stringify({
          answers,
          currentQuestionIndex,
          candidateName,
          started: true,
        })
      );
    }
  }, [answers, currentQuestionIndex, candidateName, started, isFinished]);

  // Timer management
  useEffect(() => {
    if (!started || isLocked || isFinished || !currentQuestion || !currentCategory) {
      if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
      if (sectionTimerRef.current) { clearInterval(sectionTimerRef.current); sectionTimerRef.current = null; }
      return;
    }

    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    if (sectionTimerRef.current) { clearInterval(sectionTimerRef.current); sectionTimerRef.current = null; }

    if (currentCategory === 'IQ') {
      let remaining = currentQuestion.timer;
      // Use rAF to defer initial timer display update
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
  }, [currentQuestionIndex, started, isFinished, isLocked, currentCategory, currentQuestion, allQuestions, finishTest]);

  // Anti-cheat
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && started && !isFinishedRef.current) {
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
  }, [started]);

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

  const startTest = () => {
    if (!candidateName.trim()) return;
    setAnswers({});
    setCurrentQuestionIndex(0);
    setStarted(true);
    setTabSwitchCount(0);
    localStorage.removeItem('hr-test-state');
  };

  // Start screen
  if (!started) {
    return (
      <div className="max-w-lg mx-auto">
        <div className="bg-card rounded-2xl border p-8 text-center">
          <div
            className="w-20 h-20 rounded-2xl mx-auto mb-6 flex items-center justify-center"
            style={{ backgroundColor: `${primaryColor}15` }}
          >
            <Play size={40} style={{ color: primaryColor }} />
          </div>
          <h2 className="text-xl font-bold mb-2">آزمون ارزیابی جامع</h2>
          <p className="text-sm text-muted-foreground mb-6 leading-6">
            این آزمون شامل ۲۰ سوال در ۴ دسته‌بندی (IQ، EQ، DISC، MBTI) است.
            لطفاً تا پایان آزمون از تب‌دری یا خروج از صفحه خودداری کنید.
          </p>
          <div className="grid grid-cols-2 gap-3 mb-6 text-sm">
            {(['IQ', 'EQ', 'DISC', 'MBTI'] as const).map((cat) => (
              <div key={cat} className="p-3 rounded-xl bg-muted/50">
                <span className="font-medium">{categoryLabels[cat]}</span>
                <p className="text-muted-foreground text-xs mt-1">
                  {cat === 'IQ' ? '۵ سوال · ۲۰ ثانیه‌ای' : '۵ سوال · ۶۰ ثانیه‌ای'}
                </p>
              </div>
            ))}
          </div>
          <div className="space-y-4 text-right">
            <div>
              <label className="block text-sm font-medium mb-2">نام و نام خانوادگی</label>
              <div className="relative">
                <User size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  placeholder="نام خود را وارد کنید"
                  className="w-full pr-10 pl-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2"
                  style={{ borderColor: '#e2e8f0', ['--tw-ring-color' as string]: primaryColor }}
                />
              </div>
            </div>
            <button
              onClick={startTest}
              disabled={!candidateName.trim()}
              className="w-full py-3 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: primaryColor }}
            >
              شروع آزمون
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isLocked) {
    return (
      <div className="max-w-md mx-auto text-center">
        <AntiCheatModal type="locked" isOpen={true} />
      </div>
    );
  }

  const progressPercent = ((currentQuestionIndex + 1) / allQuestions.length) * 100;
  const selectedAnswer = currentQuestion ? answers[currentQuestion.id] : undefined;
  const timerColor = timerDisplay <= 10 ? '#DC2626' : timerDisplay <= 30 ? '#D97706' : primaryColor;

  if (!currentQuestion) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-card rounded-xl border p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">
            سوال {currentQuestionIndex + 1} از {allQuestions.length}
          </span>
          <div className="flex items-center gap-3">
            <span
              className="text-xs px-2.5 py-1 rounded-full font-medium"
              style={{ backgroundColor: `${primaryColor}15`, color: primaryColor }}
            >
              {categoryLabels[currentCategory]}
            </span>
            {tabSwitchCount > 0 && (
              <span className="text-xs text-amber-600 flex items-center gap-1">
                <Shield size={12} /> هشدار: {tabSwitchCount}/۳
              </span>
            )}
          </div>
        </div>
        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%`, backgroundColor: primaryColor }}
          />
        </div>
      </div>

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

      <div className="flex items-center justify-end">
        <button
          onClick={handleNext}
          className="px-6 py-3 rounded-xl text-sm font-bold text-white transition-colors"
          style={{ backgroundColor: primaryColor }}
        >
          {currentQuestionIndex === allQuestions.length - 1 ? 'پایان آزمون' : 'سوال بعدی'}
        </button>
      </div>

      <AntiCheatModal
        type="warning"
        isOpen={showWarning}
        onClose={() => setShowWarning(false)}
      />
    </div>
  );
}
