'use client';

import { useState, useCallback, useEffect } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { Question, QuestionCategory } from '@/types';
import { categoryLabels } from '@/data/questions';
import {
  Sparkles, Briefcase, GraduationCap, Building2, ChevronDown,
  CheckCircle2, AlertCircle, Loader2, Trash2, Eye, EyeOff,
  RefreshCw, FileCheck, Zap, Save, Key, WifiOff, Cloud, Info,
} from 'lucide-react';

const JOB_TITLES = [
  'کارشناس فروش','نماینده فروش','مدیر فروش','کارشناس بازاریابی',
  'مدیر بازاریابی','دیجیتال مارکتر','کارشناس منابع انسانی','مدیر منابع انسانی',
  'کارشناس مالی','حسابدار','مدیر مالی','برنامه‌نویس','مهندس نرم‌افزار',
  'مدیر پروژه IT','طراح UI/UX','کارشناس پشتیبانی','مسئول خدمت مشتریان',
  'مدیر عملیات','کارشناس اداری','کارشناس آموزش','مدیر عامل',
  'مشاور مدیریت','مهندس تولید','کنترل کیفیت',
];

const ORG_LEVELS = [
  { value: 'کارآموز', label: 'کارآموز', icon: '🎓' },
  { value: 'کارشناس جونیر', label: 'کارشناس جونیر (Junior)', icon: '📝' },
  { value: 'کارشناس', label: 'کارشناس (Mid-level)', icon: '💼' },
  { value: 'کارشناس ارشد', label: 'کارشناس ارشد (Senior)', icon: '⭐' },
  { value: 'مدیر میانی', label: 'مدیر میانی (Team Lead)', icon: '👔' },
  { value: 'مدیر ارشد', label: 'مدیر ارشد (C-Level)', icon: '🏢' },
];

const EDUCATION_LEVELS = [
  { value: 'دیپلم', label: 'دیپلم' },
  { value: 'کاردانی', label: 'کاردانی (فوق دیپلم)' },
  { value: 'کارشناسی', label: 'کارشناسی (لیسانس)' },
  { value: 'کارشناسی ارشد', label: 'کارشناسی ارشد (فوق لیسانس)' },
  { value: 'دکتری', label: 'دکتری (PhD)' },
];

const ALL_CATEGORIES: QuestionCategory[] = ['IQ', 'EQ', 'DISC', 'MBTI'];

interface Props { onQuestionsGenerated?: (q: Question[]) => void; }

export default function QuestionGenerator({ onQuestionsGenerated }: Props) {
  const { primaryColor } = useTheme();
  const [genMode, setGenMode] = useState<'local' | 'openai'>('local');
  const [jobTitle, setJobTitle] = useState('');
  const [customJobTitle, setCustomJobTitle] = useState('');
  const [showCustomJob, setShowCustomJob] = useState(false);
  const [orgLevel, setOrgLevel] = useState('');
  const [education, setEducation] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<QuestionCategory[]>([...ALL_CATEGORIES]);
  const [questionCount, setQuestionCount] = useState(5);
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<Question[]>([]);
  const [error, setError] = useState('');
  const [showPreview, setShowPreview] = useState(true);
  const [savedToBank, setSavedToBank] = useState(false);
  const [generationMode, setGenerationMode] = useState('');
  const [savedCount, setSavedCount] = useState(0);

  useEffect(() => {
    try {
      const s = localStorage.getItem('hr-ai-questions');
      if (s) setSavedCount(JSON.parse(s).length || 0);
      const k = localStorage.getItem('hr-openai-key');
      if (k) setApiKey(k);
    } catch {}
  }, []);

  const toggleCategory = (c: QuestionCategory) =>
    setSelectedCategories(p => p.includes(c) ? p.filter(x => x !== c) : [...p, c]);

  const effectiveJob = () => showCustomJob ? customJobTitle.trim() : jobTitle;

  const handleGenerate = useCallback(async () => {
    const job = effectiveJob();
    if (!job || !orgLevel || !education) { setError('لطفا تمام فیلدها را پر کنید'); return; }
    if (!selectedCategories.length) { setError('حداقل یک دسته‌بندی انتخاب کنید'); return; }
    if (genMode === 'openai' && !apiKey.trim()) { setError('لطفا API Key را وارد کنید'); return; }

    setError(''); setIsGenerating(true); setGeneratedQuestions([]); setSavedToBank(false); setGenerationMode('');
    try {
      const res = await fetch('/api/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobTitle: job, orgLevel, education, categories: selectedCategories, questionCount, apiKey: genMode === 'openai' ? apiKey.trim() : '' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'خطا در تولید');
      setGeneratedQuestions(data.questions || []);
      setGenerationMode(data.meta?.mode || '');
      if (genMode === 'openai' && apiKey.trim()) localStorage.setItem('hr-openai-key', apiKey.trim());
    } catch (e: any) { setError(e.message || 'خطای ناشناخته'); }
    finally { setIsGenerating(false); }
  }, [effectiveJob, orgLevel, education, selectedCategories, questionCount, genMode, apiKey]);

  const handleSave = useCallback(() => {
    if (!generatedQuestions.length) return;
    try {
      const existing: Question[] = JSON.parse(localStorage.getItem('hr-ai-questions') || '[]');
      const merged = [...existing, ...generatedQuestions];
      localStorage.setItem('hr-ai-questions', JSON.stringify(merged));
      setSavedCount(merged.length); setSavedToBank(true);
      onQuestionsGenerated?.(merged);
    } catch { setError('خطا در ذخیره‌سازی'); }
  }, [generatedQuestions, onQuestionsGenerated]);

  const canGenerate = effectiveJob() && orgLevel && education && selectedCategories.length > 0;
  const modeInfo = (): { text: string; color: string } => {
    switch (generationMode) {
      case 'openai': return { text: 'تولید شده با OpenAI', color: '#7C3AED' };
      case 'local': return { text: 'تولید محلی (رایگان)', color: '#059669' };
      case 'local-fallback': return { text: 'محلی (OpenAI در دسترس نبود)', color: '#D97706' };
      default: return { text: '', color: '#64748b' };
    }
  };

  const Select = ({ value, onChange, children, className = '' }: any) => (
    <div className="relative">
      <select value={value} onChange={e => onChange(e.target.value)}
        className={`w-full px-4 py-3 border rounded-xl text-sm bg-background appearance-none focus:outline-none focus:ring-2 ${className}`}
        style={{ borderColor: '#e2e8f0', ['--tw-ring-color' as string]: primaryColor }}>
        {children}
      </select>
      <ChevronDown size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-card rounded-xl border p-6" style={{ borderColor: `${primaryColor}30` }}>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${primaryColor}15`, color: primaryColor }}><Sparkles size={24} /></div>
          <div>
            <h2 className="text-lg font-bold">تولید هوشمند سوال</h2>
            <p className="text-sm text-muted-foreground">سوالات ارزیابی مرتبط با شغل، سطح و تحصیلات</p>
          </div>
        </div>
        {savedCount > 0 && <div className="mt-3 inline-flex items-center gap-2 text-xs px-3 py-1.5 rounded-full" style={{ backgroundColor: `${primaryColor}10`, color: primaryColor }}><FileCheck size={14} />{savedCount} سوال هوشمند در بانک</div>}
      </div>

      {/* Mode Selection */}
      <div className="bg-card rounded-xl border p-6">
        <h3 className="text-base font-bold flex items-center gap-2 mb-4"><Zap size={18} style={{ color: primaryColor }} />انتخاب حالت تولید</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[{ k: 'local', icon: <WifiOff size={20} />, title: 'حالت رایگان', desc: 'بدون نیاز به اینترنت و API. سریع و آفلاین.', badge: 'بدون API Key', color: '#059669' },
            { k: 'openai', icon: <Cloud size={20} />, title: 'هوشمند (OpenAI)', desc: 'کیفیت بالاتر، سوالات متنوع‌تر و شخصی‌سازی دقیق‌تر.', badge: 'نیاز به API Key', color: '#7C3AED' },
          ].map(m => (
            <button key={m.k} onClick={() => setGenMode(m.k as any)} className="p-5 rounded-xl border-2 text-right transition-all"
              style={{ borderColor: genMode === m.k ? m.color : '#e2e8f0', backgroundColor: genMode === m.k ? m.color + '08' : 'transparent' }}>
              <div className="flex items-center gap-3 mb-2">
                <span style={{ color: genMode === m.k ? m.color : '#94a3b8' }}>{m.icon}</span>
                <span className="text-sm font-bold" style={{ color: genMode === m.k ? m.color : '#374151' }}>{m.title}</span>
              </div>
              <p className="text-xs text-muted-foreground leading-5">{m.desc}</p>
              <span className="mt-2 inline-block text-xs px-2 py-0.5 rounded-full font-medium" style={{ backgroundColor: genMode === m.k ? m.color + '15' : '#f1f5f9', color: genMode === m.k ? m.color : '#94a3b8' }}>{m.badge}</span>
            </button>
          ))}
        </div>

        {genMode === 'openai' && (
          <div className="mt-5 p-4 rounded-xl border" style={{ borderColor: '#e2e8f0', backgroundColor: '#fafafa' }}>
            <div className="flex items-center gap-2 mb-3"><Key size={16} style={{ color: '#7C3AED' }} /><label className="text-sm font-medium">OpenAI API Key</label></div>
            <div className="relative">
              <input type={showApiKey ? 'text' : 'password'} value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="sk-proj-xxxxxxxxxxxxxxxxxxxx" dir="ltr"
                className="w-full px-4 py-3 pl-12 border rounded-xl text-sm bg-background focus:outline-none focus:ring-2 font-mono text-left" style={{ borderColor: '#e2e8f0', ['--tw-ring-color' as string]: '#7C3AED' }} />
              <button type="button" onClick={() => setShowApiKey(!showApiKey)} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">{showApiKey ? <EyeOff size={16} /> : <Eye size={16} />}</button>
            </div>
            <p className="flex items-start gap-2 mt-2 text-xs text-muted-foreground leading-5"><Info size={12} className="mt-0.5 shrink-0" /><span>API Key فقط در مرورگر ذخیره می‌شود. اگر OpenAI در دسترس نباشد، سیستم خودکار به حالت رایگان برمی‌گردد.</span></p>
            <p className="flex items-start gap-2 mt-1 text-xs text-muted-foreground leading-5"><Info size={12} className="mt-0.5 shrink-0" /><span>دریافت از: platform.openai.com</span></p>
          </div>
        )}
      </div>

      {/* Form */}
      <div className="bg-card rounded-xl border p-6 space-y-6">
        <h3 className="text-base font-bold flex items-center gap-2"><Briefcase size={18} style={{ color: primaryColor }} />تنظیمات تولید</h3>

        <div>
          <label className="block text-sm font-medium mb-2">عنوان شغل</label>
          <Select value={showCustomJob ? 'custom' : jobTitle} onChange={v => { if (v === 'custom') { setShowCustomJob(true); setJobTitle(''); } else { setShowCustomJob(false); setJobTitle(v); setCustomJobTitle(''); } }}>
            <option value="">انتخاب کنید...</option>
            {JOB_TITLES.map(t => <option key={t} value={t}>{t}</option>)}
            <option value="custom">سایر موارد...</option>
          </Select>
          {showCustomJob && <input type="text" value={customJobTitle} onChange={e => setCustomJobTitle(e.target.value)} placeholder="عنوان شغل..." className="w-full mt-2 px-4 py-3 border rounded-xl text-sm bg-background focus:outline-none focus:ring-2" style={{ borderColor: '#e2e8f0', ['--tw-ring-color' as string]: primaryColor }} />}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2"><Building2 size={14} className="inline ml-1" />سطح سازمانی</label>
            <Select value={orgLevel} onChange={v => setOrgLevel(v)}>
              <option value="">انتخاب کنید...</option>
              {ORG_LEVELS.map(l => <option key={l.value} value={l.value}>{l.icon} {l.label}</option>)}
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2"><GraduationCap size={14} className="inline ml-1" />آخرین تحصیلات</label>
            <Select value={education} onChange={v => setEducation(v)}>
              <option value="">انتخاب کنید...</option>
              {EDUCATION_LEVELS.map(e => <option key={e.value} value={e.value}>{e.label}</option>)}
            </Select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-3">دسته‌بندی سوالات</label>
          <div className="flex flex-wrap gap-2">
            {ALL_CATEGORIES.map(c => (
              <button key={c} onClick={() => toggleCategory(c)} className="px-4 py-2.5 rounded-xl text-sm font-medium border transition-all"
                style={{ backgroundColor: selectedCategories.includes(c) ? primaryColor : 'transparent', color: selectedCategories.includes(c) ? '#fff' : '#64748b', borderColor: selectedCategories.includes(c) ? primaryColor : '#e2e8f0' }}>
                {categoryLabels[c]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">تعداد سوال هر دسته</label>
          <div className="flex items-center gap-3">
            {[3, 5, 7, 10].map(n => (
              <button key={n} onClick={() => setQuestionCount(n)} className="w-12 h-12 rounded-xl text-sm font-bold border transition-all"
                style={{ backgroundColor: questionCount === n ? primaryColor : 'transparent', color: questionCount === n ? '#fff' : '#64748b', borderColor: questionCount === n ? primaryColor : '#e2e8f0' }}>{n}</button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-2">مجموعا {selectedCategories.length * questionCount} سوال تولید خواهد شد</p>
        </div>

        <button onClick={handleGenerate} disabled={!canGenerate || isGenerating}
          className="w-full py-4 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-50 flex items-center justify-center gap-3"
          style={{ backgroundColor: genMode === 'openai' ? '#7C3AED' : primaryColor }}>
          {isGenerating ? <><Loader2 size={20} className="animate-spin" />در حال تولید...</> : <><Sparkles size={20} />{genMode === 'openai' ? `تولید ${selectedCategories.length * questionCount} سوال با OpenAI` : `تولید ${selectedCategories.length * questionCount} سوال (رایگان)`}</>}
        </button>
      </div>

      {error && <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3"><AlertCircle size={20} className="text-red-500 shrink-0" /><p className="text-sm text-red-700">{error}</p></div>}

      {generatedQuestions.length > 0 && (
        <div className="bg-card rounded-xl border p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold flex items-center gap-2"><CheckCircle2 size={18} style={{ color: '#059669' }} />{generatedQuestions.length} سوال تولید شد</h3>
            <div className="flex items-center gap-2">
              {generationMode && <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ backgroundColor: `${modeInfo().color}15`, color: modeInfo().color }}>{modeInfo().text}</span>}
              <button onClick={() => setShowPreview(!showPreview)} className="p-2 rounded-lg hover:bg-muted">{showPreview ? <EyeOff size={16} /> : <Eye size={16} />}</button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {ALL_CATEGORIES.map(c => { const cnt = generatedQuestions.filter(q => q.category === c).length; return cnt > 0 ? <span key={c} className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ backgroundColor: `${primaryColor}15`, color: primaryColor }}>{categoryLabels[c]}: {cnt}</span> : null; })}
          </div>
          {showPreview && (
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {generatedQuestions.map((q, i) => (
                <div key={q.id || i} className="border rounded-xl p-4 hover:shadow-sm" style={{ borderColor: '#e2e8f0' }}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0" style={{ backgroundColor: primaryColor }}>{i + 1}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ backgroundColor: `${primaryColor}15`, color: primaryColor }}>{categoryLabels[q.category]}</span>
                        <span className="text-xs text-muted-foreground">{q.timer}s</span>
                      </div>
                      <p className="text-sm font-medium leading-7 mb-2">{q.question}</p>
                      <div className="flex flex-wrap gap-1.5">{q.options.map((o, j) => <span key={j} className="text-xs px-2 py-1 rounded-lg bg-muted/50">{String.fromCharCode(1777 + j)}) {o}</span>)}</div>
                      {q.aiLogic && <p className="text-xs text-muted-foreground mt-2 leading-5 flex items-start gap-1"><Sparkles size={12} className="mt-0.5 shrink-0" style={{ color: primaryColor }} />{q.aiLogic}</p>}
                    </div>
                    <button onClick={() => setGeneratedQuestions(p => p.filter((_, x) => x !== i))} className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-red-500 shrink-0"><Trash2 size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button onClick={handleSave} disabled={savedToBank} className="flex-1 py-3 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-60 flex items-center justify-center gap-2" style={{ backgroundColor: savedToBank ? '#059669' : primaryColor }}>
              {savedToBank ? <><CheckCircle2 size={16} />ذخیره شد</> : <><Save size={16} />ذخیره در بانک سوالات</>}
            </button>
            <button onClick={handleGenerate} disabled={isGenerating} className="px-4 py-3 rounded-xl text-sm font-medium border flex items-center justify-center gap-2 hover:bg-muted" style={{ borderColor: primaryColor, color: primaryColor }}><RefreshCw size={16} className={isGenerating ? 'animate-spin' : ''} />تولید مجدد</button>
          </div>
        </div>
      )}
    </div>
  );
}
