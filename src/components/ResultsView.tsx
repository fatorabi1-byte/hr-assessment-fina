'use client';

import { useMemo, useRef } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { QuestionCategory } from '@/types';
import { questions, categoryLabels } from '@/data/questions';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { Download, RotateCcw, Award, TrendingUp, Brain, Heart, Users, Fingerprint } from 'lucide-react';

interface ResultsViewProps {
  answers: Record<string, number>;
  candidateName: string;
  onRetake: () => void;
}

const categoryIcons: Record<QuestionCategory, React.ReactNode> = {
  IQ: <Brain size={20} />,
  EQ: <Heart size={20} />,
  DISC: <Users size={20} />,
  MBTI: <Fingerprint size={20} />,
};

const aiAnalysisTemplates: Record<QuestionCategory, string[]> = {
  IQ: [
    'عملکرد تحلیلی و منطقی شما در سطح بالایی قرار دارد. توانایی تشخیص الگوها و حل مسائل ریاضی نشان‌دهنده ذهن قوی و ساختاریافته است.',
    'شما در استدلال منطقی و تحلیل داده‌ها مهارت خوبی دارید. با تمرین بیشتر می‌توانید سرعت محاسبات خود را افزایش دهید.',
    'شما در درک الگوهای عددی و استدلال قیاسی عملکرد متوسطی داشتید. تقویت مهارت‌های حل مسئله به بهبود عملکرد شما کمک می‌کند.',
  ],
  EQ: [
    'هوش هیجانی شما در سطح بسیار بالایی ارزیابی شده است. توانایی درک احساسات دیگران و مدیریت واکنش‌های هیجانی از نقاط قوت شماست.',
    'مهارت‌های ارتباطی شما خوب است اما در مدیریت تنش‌ها و برخورد با شرایط بحرانی نیاز به تقویت دارید.',
    'شما در فهمیدن احساسات مشتریان و همکاران عملکرد مناسبی دارید. توسعه همدلی فعال می‌تواند به بهبود بیشتر کمک کند.',
  ],
  DISC: [
    'سبک رفتاری شما بیشتر به سمت Dominance (تسلط) و Influence (تاثیرگذاری) متمایل است. شما رهبری naturally و قاطعیت در تصمیم‌گیری دارید.',
    'شما ترکیبی از Steadiness (ثبات) و Compliance (دقت) را نشان می‌دهید. شما حامی قابل اعتماد تیم هستید و به جزئیات اهمیت می‌دهید.',
    'پروفایل رفتاری شما متعادل است و از نقاط قوت هر چهار سبک بهره می‌برید. این انعطاف‌پذیری در محیط‌های پویا مزیت بزرگی است.',
  ],
  MBTI: [
    'بر اساس نتایج، شما بیشتر تمایل به Extraversion (برون‌گرایی) و Intuition (شهود) دارید. دیدگاه بزرگ‌نگر و ارتباطات اجتماعی از ویژگی‌های بارز شماست.',
    'شما بیشتر Introvert (درون‌گرا) و Thinking (منطقی) هستید. تحلیل دقیق و تفکر عمیق از نقاط قوت شما در تصمیم‌گیری‌هاست.',
    'ترکیب Judging (سنجشگر) با Feeling (احساسی) نشان‌دهنده تعادل خوب بین منطق و همدلی در تصمیم‌گیری‌های شماست.',
  ],
};

function calculateCategoryDetails(
  category: QuestionCategory,
  answers: Record<string, number>
): { score: number; correct: number; wrong: number; unanswered: number; total: number } {
  const categoryQuestions = questions.filter((q) => q.category === category);
  let correct = 0;
  let wrong = 0;
  let unanswered = 0;
  const total = categoryQuestions.length;

  categoryQuestions.forEach((q) => {
    const selectedAnswer = answers[q.id];
    if (selectedAnswer === undefined) {
      // سوال بی‌جواب = کمترین نمره (صفر)
      unanswered++;
    } else if (selectedAnswer === q.correctAnswer) {
      correct++;
    } else {
      // پاسخ اشتباه = کمترین نمره (صفر)
      wrong++;
    }
  });

  if (total === 0) return { score: 0, correct: 0, wrong: 0, unanswered: 0, total: 0 };
  const score = Math.min(100, Math.round((correct / total) * 100));
  return { score, correct, wrong, unanswered, total };
}

function getLevelLabel(score: number): { label: string; color: string } {
  if (score >= 85) return { label: 'عالی', color: '#059669' };
  if (score >= 70) return { label: 'خوب', color: '#2563EB' };
  if (score >= 50) return { label: 'متوسط', color: '#D97706' };
  return { label: 'نیازمند تقویت', color: '#DC2626' };
}

export default function ResultsView({
  answers,
  candidateName,
  onRetake,
}: ResultsViewProps) {
  const { primaryColor } = useTheme();
  const resultsRef = useRef<HTMLDivElement>(null);

  const scores = useMemo(() => {
    return {
      IQ: calculateCategoryDetails('IQ', answers),
      EQ: calculateCategoryDetails('EQ', answers),
      DISC: calculateCategoryDetails('DISC', answers),
      MBTI: calculateCategoryDetails('MBTI', answers),
    };
  }, [answers]);

  const totalUnanswered = (scores.IQ.unanswered + scores.EQ.unanswered + scores.DISC.unanswered + scores.MBTI.unanswered);
  const totalCorrect = (scores.IQ.correct + scores.EQ.correct + scores.DISC.correct + scores.MBTI.correct);

  const radarData = [
    {
      dimension: 'هوش ریاضی',
      نمره: scores.IQ.score,
      fullMark: 100,
    },
    {
      dimension: 'هوش هیجانی',
      نمره: scores.EQ.score,
      fullMark: 100,
    },
    {
      dimension: 'رفتارشناسی',
      نمره: scores.DISC.score,
      fullMark: 100,
    },
    {
      dimension: 'شخصیت‌شناسی',
      نمره: scores.MBTI.score,
      fullMark: 100,
    },
  ];

  const overallScore = Math.round(
    (scores.IQ.score + scores.EQ.score + scores.DISC.score + scores.MBTI.score) / 4
  );

  const getAiAnalysis = (category: QuestionCategory, score: number): string => {
    const templates = aiAnalysisTemplates[category];
    if (score >= 75) return templates[0];
    if (score >= 50) return templates[1];
    return templates[2];
  };

  const handleExportPDF = async () => {
    if (!resultsRef.current) return;

    try {
      const html2canvas = (await import('html2canvas')).default;
      const jsPDF = (await import('jspdf')).default;

      const canvas = await html2canvas(resultsRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      let heightLeft = pdfHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
      heightLeft -= pdf.internal.pageSize.getHeight();

      while (heightLeft > 0) {
        position = heightLeft - pdfHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pdf.internal.pageSize.getHeight();
      }

      pdf.save(`${candidateName || 'result'}-assessment.pdf`);
    } catch (error) {
      console.error('PDF export failed:', error);
      window.print();
    }
  };

  const categories: QuestionCategory[] = ['IQ', 'EQ', 'DISC', 'MBTI'];

  return (
    <div className="space-y-6" ref={resultsRef}>
      {/* Header Card */}
      <div
        className="bg-card rounded-2xl border p-6 text-center"
        style={{ borderColor: `${primaryColor}30` }}
      >
        <div
          className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center"
          style={{ backgroundColor: `${primaryColor}15` }}
        >
          <Award size={32} style={{ color: primaryColor }} />
        </div>
        <h2 className="text-xl font-bold mb-1">
          کارنامه ارزیابی {candidateName || 'کارجو'}
        </h2>
        <p className="text-sm text-muted-foreground">
          نتایج آزمون جامع ارزیابی منابع انسانی
        </p>
        <div className="mt-4 flex items-center justify-center gap-6">
          <div>
            <p
              className="text-4xl font-bold"
              style={{ color: primaryColor }}
            >
              {overallScore}
            </p>
            <p className="text-xs text-muted-foreground">نمره کلی</p>
          </div>
          <div className="w-px h-12 bg-border" />
          <div>
            <p className="text-lg font-bold">
              {getLevelLabel(overallScore).label}
            </p>
            <p className="text-xs text-muted-foreground">سطح ارزیابی</p>
          </div>
          <div className="w-px h-12 bg-border" />
          <div>
            <p className="text-lg font-bold text-green-600">
              {totalCorrect} از {questions.length}
            </p>
            <p className="text-xs text-muted-foreground">پاسخ صحیح</p>
          </div>
          <div className="w-px h-12 bg-border" />
          <div>
            <p className="text-lg font-bold text-red-500">
              {totalUnanswered > 0 ? totalUnanswered : 0}
            </p>
            <p className="text-xs text-muted-foreground">بی‌پاسخ</p>
          </div>
        </div>
      </div>

      {/* Radar Chart */}
      <div className="bg-card rounded-2xl border p-6">
        <h3 className="text-base font-bold mb-1">نمودار عملکرد</h3>
        <p className="text-sm text-muted-foreground mb-4">
          نمایش بصری نمرات در چهار دسته‌بندی
        </p>
        <div className="h-72" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis
                dataKey="dimension"
                tick={{ fontSize: 12, fill: '#374151' }}
              />
              <PolarRadiusAxis
                angle={90}
                domain={[0, 100]}
                tick={{ fontSize: 10 }}
              />
              <Radar
                name="نمره"
                dataKey="نمره"
                stroke={primaryColor}
                fill={primaryColor}
                fillOpacity={0.25}
                strokeWidth={2}
              />
              <Tooltip
                formatter={(value: number) => [`${value} از ۱۰۰`, 'نمره']}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Score Breakdown */}
      <div className="bg-card rounded-2xl border p-6">
        <h3 className="text-base font-bold mb-4">جزئیات نمرات</h3>
        <div className="space-y-4">
          {categories.map((cat) => {
            const detail = scores[cat];
            const score = detail.score;
            const level = getLevelLabel(score);
            return (
              <div key={cat} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center"
                      style={{
                        backgroundColor: `${primaryColor}15`,
                        color: primaryColor,
                      }}
                    >
                      {categoryIcons[cat]}
                    </div>
                    <div>
                      <p className="text-sm font-medium">
                        {categoryLabels[cat]}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        صحیح: {detail.correct} | اشتباه: {detail.wrong} | بی‌پاسخ: {detail.unanswered}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className="text-xs px-2.5 py-1 rounded-full font-medium"
                      style={{
                        backgroundColor: `${level.color}15`,
                        color: level.color,
                      }}
                    >
                      {level.label}
                    </span>
                    <span
                      className="text-lg font-bold"
                      style={{ color: primaryColor }}
                    >
                      {score}
                    </span>
                  </div>
                </div>
                <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-1000"
                    style={{
                      width: `${score}%`,
                      backgroundColor: level.color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Analysis */}
      <div className="bg-card rounded-2xl border p-6">
        <h3 className="text-base font-bold mb-1">تحلیل هوشمند</h3>
        <p className="text-sm text-muted-foreground mb-4">
          گزارش تحلیلی بر اساس پاسخ‌های شما
        </p>
        <div className="space-y-4">
          {categories.map((cat) => (
            <div
              key={cat}
              className="p-4 rounded-xl border-r-4"
              style={{
                borderColor: primaryColor,
                backgroundColor: `${primaryColor}05`,
              }}
            >
              <div className="flex items-center gap-2 mb-2">
                <span
                  className="text-xs px-2 py-0.5 rounded-full font-medium"
                  style={{
                    backgroundColor: `${primaryColor}15`,
                    color: primaryColor,
                  }}
                >
                  {categoryLabels[cat]}
                </span>
                <TrendingUp
                  size={14}
                  style={{ color: primaryColor }}
                />
              </div>
              <p className="text-sm leading-7">{getAiAnalysis(cat, scores[cat].score)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center pb-8">
        <button
          onClick={handleExportPDF}
          className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white transition-colors"
          style={{ backgroundColor: primaryColor }}
        >
          <Download size={16} />
          دانلود گزارش PDF
        </button>
        <button
          onClick={onRetake}
          className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-medium border transition-colors"
          style={{
            borderColor: primaryColor,
            color: primaryColor,
          }}
        >
          <RotateCcw size={16} />
          آزمون مجدد
        </button>
      </div>
    </div>
  );
}
