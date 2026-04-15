'use client';

import { useState } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { Question, QuestionCategory } from '@/types';
import { questions, categoryLabels, categoryDescriptions } from '@/data/questions';
import { ChevronDown, ChevronUp, Code2, Sparkles, Eye, EyeOff } from 'lucide-react';

export function JsonModal({
  isOpen,
  onClose,
  questions: data,
  categoryName,
}: {
  isOpen: boolean;
  onClose: () => void;
  questions: Question[];
  categoryName: string;
}) {
  if (!isOpen) return null;

  const formattedJson = JSON.stringify(
    data.map((q) => ({
      id: q.id,
      category: q.category,
      question: q.question,
      options: q.options,
      timer: q.timer,
      aiLogic: q.aiLogic || null,
    })),
    null,
    2
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-card rounded-2xl shadow-2xl w-full max-w-2xl mx-4 max-h-[80vh] flex flex-col border">
        <div className="flex items-center justify-between p-5 border-b">
          <div>
            <h2 className="text-lg font-bold">ساختار داده - {categoryName}</h2>
            <p className="text-sm text-muted-foreground mt-1">
              فرمت JSON سوالات این دسته
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors text-lg"
          >
            ✕
          </button>
        </div>
        <div className="p-5 overflow-y-auto flex-1">
          <pre
            dir="ltr"
            className="bg-muted rounded-xl p-4 text-sm font-mono overflow-x-auto leading-relaxed"
            style={{ tabSize: 2 }}
          >
            {formattedJson}
          </pre>
        </div>
      </div>
    </div>
  );
}

export default function QuestionBank() {
  const { primaryColor } = useTheme();
  const [activeCategory, setActiveCategory] = useState<QuestionCategory>('IQ');
  const [expandedAI, setExpandedAI] = useState<Set<string>>(new Set());
  const [jsonModalOpen, setJsonModalOpen] = useState(false);

  const categories: QuestionCategory[] = ['IQ', 'EQ', 'DISC', 'MBTI'];
  const filteredQuestions = questions.filter(
    (q) => q.category === activeCategory
  );

  const toggleAI = (id: string) => {
    setExpandedAI((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div className="space-y-6">
      {/* Description */}
      <div className="bg-card rounded-xl border p-5">
        <div className="flex items-center gap-3 mb-2">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{
              backgroundColor: `${primaryColor}15`,
              color: primaryColor,
            }}
          >
            <Code2 size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold">بانک سوالات</h2>
            <p className="text-sm text-muted-foreground">
              {categoryDescriptions[activeCategory]}
            </p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mt-2">
          مجموعاً {questions.length} سوال در {categories.length} دسته‌بندی
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className="px-5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap border transition-all"
            style={{
              backgroundColor:
                activeCategory === cat ? primaryColor : 'transparent',
              color: activeCategory === cat ? '#fff' : '#64748b',
              borderColor:
                activeCategory === cat ? primaryColor : '#e2e8f0',
            }}
          >
            {categoryLabels[cat]}
            <span
              className="mr-2 text-xs opacity-70"
              style={{
                color: activeCategory === cat ? 'rgba(255,255,255,0.8)' : '#94a3b8',
              }}
            >
              ({questions.filter((q) => q.category === cat).length})
            </span>
          </button>
        ))}
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {filteredQuestions.map((q, index) => (
          <div
            key={q.id}
            className="bg-card rounded-xl border overflow-hidden hover:shadow-md transition-shadow"
          >
            <div className="p-5">
              {/* Question Header */}
              <div className="flex items-start gap-3 mb-4">
                <span
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold shrink-0"
                  style={{ backgroundColor: primaryColor }}
                >
                  {index + 1}
                </span>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{
                        backgroundColor: `${primaryColor}15`,
                        color: primaryColor,
                      }}
                    >
                      {categoryLabels[q.category]}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {q.timer} ثانیه
                    </span>
                  </div>
                  <p className="text-sm font-medium leading-7">{q.question}</p>
                </div>
              </div>

              {/* Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mr-11">
                {q.options.map((opt, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 text-sm"
                  >
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                      style={{
                        backgroundColor: `${primaryColor}20`,
                        color: primaryColor,
                      }}
                    >
                      {String.fromCharCode(1777 + i)}
                    </span>
                    {opt}
                  </div>
                ))}
              </div>

              {/* AI Logic Toggle */}
              {q.aiLogic && (
                <div className="mr-11 mt-3">
                  <button
                    onClick={() => toggleAI(q.id)}
                    className="flex items-center gap-2 text-sm font-medium transition-colors"
                    style={{ color: primaryColor }}
                  >
                    <Sparkles size={14} />
                    <span>منطق هوش مصنوعی</span>
                    {expandedAI.has(q.id) ? (
                      <ChevronUp size={14} />
                    ) : (
                      <ChevronDown size={14} />
                    )}
                  </button>
                  {expandedAI.has(q.id) && (
                    <div
                      className="mt-2 p-3 rounded-lg text-sm leading-6"
                      style={{ backgroundColor: `${primaryColor}08` }}
                    >
                      🤖 {q.aiLogic}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Show Data Structure Button */}
      <div className="flex justify-center">
        <button
          onClick={() => setJsonModalOpen(true)}
          className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium border hover:shadow-md transition-all"
          style={{
            borderColor: primaryColor,
            color: primaryColor,
          }}
        >
          <Code2 size={16} />
          نمایش ساختار داده
        </button>
      </div>

      {/* JSON Modal */}
      <JsonModal
        isOpen={jsonModalOpen}
        onClose={() => setJsonModalOpen(false)}
        questions={filteredQuestions}
        categoryName={categoryLabels[activeCategory]}
      />
    </div>
  );
}
