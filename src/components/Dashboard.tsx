'use client';

import { useState, useCallback, useEffect } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { ViewType } from '@/types';
import {
  Users,
  FileCheck,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Link2,
  Copy,
  Send,
  Plus,
  UserPlus,
  Phone,
  X,
  Check,
  Eye,
  Trash2,
  BarChart3,
} from 'lucide-react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from 'recharts';

// ─── Types ──────────────────────────────────────────────────
interface TestLinkData {
  token: string;
  candidateName: string;
  mobile: string;
  jobTitle?: string;
  createdAt: string;
  status: 'waiting' | 'in_progress' | 'completed' | 'expired';
  expiresAt?: string;
}

interface TestResultData {
  token: string;
  candidateName: string;
  mobile: string;
  scores: { IQ: number; EQ: number; DISC: number; MBTI: number };
  overallScore: number;
  completedAt: string;
}

interface ResultsSummary {
  totalCandidates: number;
  completedTests: number;
  activeTests: number;
  waitingTests: number;
  averageScore: number;
}

interface DashboardProps {
  onViewCandidateResults: (token: string) => void;
}

// ─── Status Maps ────────────────────────────────────────────
const testLinkStatusMap: Record<
  string,
  { label: string; color: string; icon: React.ReactNode }
> = {
  waiting: { label: 'در انتظار', color: '#D97706', icon: <Clock size={14} /> },
  in_progress: { label: 'در حال آزمون', color: '#2563EB', icon: <Loader2 size={14} className="animate-spin" /> },
  completed: { label: 'تکمیل شده', color: '#059669', icon: <CheckCircle2 size={14} /> },
  expired: { label: 'منقضی', color: '#DC2626', icon: <AlertCircle size={14} /> },
};

// ─── Dashboard Component ────────────────────────────────────
export default function Dashboard({ onViewCandidateResults }: DashboardProps) {
  const { primaryColor } = useTheme();

  // Data state
  const [testLinks, setTestLinks] = useState<TestLinkData[]>([]);
  const [results, setResults] = useState<TestResultData[]>([]);
  const [summary, setSummary] = useState<ResultsSummary | null>(null);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [selectedResult, setSelectedResult] = useState<TestResultData | null>(null);
  const [formName, setFormName] = useState('');
  const [formMobile, setFormMobile] = useState('');
  const [formJobTitle, setFormJobTitle] = useState('');
  const [generatedLink, setGeneratedLink] = useState<{ token: string; testUrl: string; candidateName: string; mobile: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [smsSent, setSmsSent] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Toast
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  // Fetch data on mount
  const fetchData = useCallback(async () => {
    try {
      const [linksRes, resultsRes] = await Promise.all([
        fetch('/api/tests'),
        fetch('/api/results'),
      ]);
      const linksData = await linksRes.json();
      const resultsData = await resultsRes.json();

      setTestLinks(linksData.links || []);
      setResults(resultsData.results || []);
      setSummary(resultsData.summary || null);
    } catch (err) {
      console.error('Fetch data error:', err);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Create test link
  const handleCreateLink = useCallback(async () => {
    if (!formName.trim() || !formMobile.trim()) return;
    setIsCreating(true);

    try {
      const res = await fetch('/api/tests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateName: formName.trim(),
          mobile: formMobile.trim(),
          jobTitle: formJobTitle.trim() || undefined,
          expiresInHours: 72,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setGeneratedLink({
          token: data.link.token,
          testUrl: data.testUrl,
          candidateName: data.link.candidateName,
          mobile: data.link.mobile,
        });
        setCopied(false);
        setSmsSent(false);
        fetchData();
      } else {
        showToastMsg(data.error || 'خطا در ایجاد لینک', 'error');
      }
    } catch {
      showToastMsg('خطا در ارتباط با سرور', 'error');
    }
    setIsCreating(false);
  }, [formName, formMobile, formJobTitle, fetchData]);

  // Delete test link
  const handleDeleteLink = useCallback(async (token: string) => {
    if (!confirm('آیا از حذف این لینک اطمینان دارید؟')) return;
    try {
      await fetch(`/api/tests?token=${token}`, { method: 'DELETE' });
      fetchData();
    } catch {
      // ignore
    }
  }, [fetchData]);

  // Copy link
  const handleCopyLink = useCallback(() => {
    if (!generatedLink) return;
    navigator.clipboard.writeText(generatedLink.testUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {
      const ta = document.createElement('textarea');
      ta.value = generatedLink.testUrl;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [generatedLink]);

  // SMS simulation
  const handleSendSms = useCallback(() => {
    if (!generatedLink) return;
    setSmsSent(true);
    showToastMsg(`لینک آزمون به شماره ${generatedLink.mobile} ارسال شد`, 'success');
    setTimeout(() => setSmsSent(false), 3000);
  }, [generatedLink]);

  // Close modal
  const handleCloseModal = useCallback(() => {
    setShowLinkModal(false);
    setFormName('');
    setFormMobile('');
    setFormJobTitle('');
    setGeneratedLink(null);
    setCopied(false);
    setSmsSent(false);
  }, []);

  // View result
  const handleViewResult = useCallback((result: TestResultData) => {
    setSelectedResult(result);
    setShowResultModal(true);
  }, []);

  // Toast helper
  const showToastMsg = useCallback((msg: string, type: 'success' | 'error') => {
    setToastMessage(msg);
    setToastType(type);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  }, []);

  // Radar data for last completed result
  const lastResult = results.length > 0 ? results[0] : null;
  const radarData = lastResult ? [
    { dimension: 'هوش ریاضی (IQ)', candidate: lastResult.scores.IQ, average: summary?.averageScore ? Math.round(summary.averageScore * 0.85) : 60 },
    { dimension: 'هوش هیجانی (EQ)', candidate: lastResult.scores.EQ, average: summary?.averageScore ? Math.round(summary.averageScore * 0.9) : 65 },
    { dimension: 'رفتارشناسی (DISC)', candidate: lastResult.scores.DISC, average: summary?.averageScore ? Math.round(summary.averageScore * 0.8) : 58 },
    { dimension: 'شخصیت‌شناسی (MBTI)', candidate: lastResult.scores.MBTI, average: summary?.averageScore ? Math.round(summary.averageScore * 0.88) : 62 },
  ] : [];

  // Stats
  const stats = [
    {
      title: 'کل کارجویان',
      value: summary ? String(summary.totalCandidates) : '۰',
      icon: <Users size={22} />,
    },
    {
      title: 'تکمیل شده',
      value: summary ? String(summary.completedTests) : '۰',
      icon: <CheckCircle2 size={22} />,
    },
    {
      title: 'میانگین نمرات',
      value: summary ? String(summary.averageScore) : '—',
      icon: <TrendingUp size={22} />,
    },
    {
      title: 'در انتظار',
      value: summary ? String(summary.waitingTests) : '۰',
      icon: <Clock size={22} />,
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Stats Grid - Mobile responsive */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="bg-card rounded-xl border p-4 sm:p-5 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground mb-1">{stat.title}</p>
                <p className="text-xl sm:text-2xl font-bold">{stat.value}</p>
              </div>
              <div
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${primaryColor}15`, color: primaryColor }}
              >
                {stat.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Generate Test Link Section */}
      <div className="bg-card rounded-xl border p-4 sm:p-6" style={{ borderColor: `${primaryColor}30` }}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${primaryColor}15`, color: primaryColor }}
            >
              <UserPlus size={20} />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold">ارسال آزمون به کارجو جدید</h3>
              <p className="text-xs text-muted-foreground hidden sm:block">
                لینک یکتای آزمون تولید کرده و برای کارجو ارسال کنید
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowLinkModal(true)}
            className="px-4 py-2.5 rounded-xl text-sm font-bold text-white transition-all flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98]"
            style={{ backgroundColor: primaryColor }}
          >
            <Plus size={16} />
            ایجاد لینک آزمون
          </button>
        </div>

        {/* Test Links Table */}
        {testLinks.length > 0 && (
          <div className="mt-4 border-t pt-4">
            <h4 className="text-xs sm:text-sm font-medium text-muted-foreground mb-3">
              لینک‌های آزمون ({testLinks.length})
            </h4>
            {/* Desktop Table */}
            <div className="hidden sm:block overflow-x-auto max-h-72 overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-card">
                  <tr className="border-b">
                    <th className="text-right py-2.5 px-2 font-medium text-muted-foreground text-xs">نام کارجو</th>
                    <th className="text-right py-2.5 px-2 font-medium text-muted-foreground text-xs">شغل</th>
                    <th className="text-right py-2.5 px-2 font-medium text-muted-foreground text-xs">توکن</th>
                    <th className="text-right py-2.5 px-2 font-medium text-muted-foreground text-xs">تاریخ</th>
                    <th className="text-right py-2.5 px-2 font-medium text-muted-foreground text-xs">وضعیت</th>
                    <th className="text-right py-2.5 px-2 font-medium text-muted-foreground text-xs">عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {testLinks.map((link) => {
                    const status = testLinkStatusMap[link.status] || testLinkStatusMap.waiting;
                    const hasResult = results.some(r => r.token === link.token);
                    return (
                      <tr key={link.token} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                        <td className="py-2.5 px-2 font-medium text-sm">{link.candidateName}</td>
                        <td className="py-2.5 px-2 text-xs text-muted-foreground">{link.jobTitle || '—'}</td>
                        <td className="py-2.5 px-2">
                          <code className="text-xs px-1.5 py-0.5 rounded font-mono" style={{ backgroundColor: `${primaryColor}10`, color: primaryColor }}>
                            {link.token.slice(0, 8)}...
                          </code>
                        </td>
                        <td className="py-2.5 px-2 text-xs text-muted-foreground">
                          {new Date(link.createdAt).toLocaleDateString('fa-IR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="py-2.5 px-2">
                          <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full" style={{ backgroundColor: `${status.color}15`, color: status.color }}>
                            {status.icon} {status.label}
                          </span>
                        </td>
                        <td className="py-2.5 px-2">
                          <div className="flex items-center gap-1">
                            {hasResult && (
                              <button onClick={() => { const r = results.find(rr => rr.token === link.token); if (r) handleViewResult(r); }} className="p-1.5 rounded-lg hover:bg-muted transition-colors" title="مشاهده نتیجه">
                                <Eye size={14} className="text-blue-500" />
                              </button>
                            )}
                            <button onClick={() => handleDeleteLink(link.token)} className="p-1.5 rounded-lg hover:bg-red-50 transition-colors" title="حذف">
                              <Trash2 size={14} className="text-red-400" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="sm:hidden space-y-2 max-h-80 overflow-y-auto">
              {testLinks.map((link) => {
                const status = testLinkStatusMap[link.status] || testLinkStatusMap.waiting;
                const hasResult = results.some(r => r.token === link.token);
                return (
                  <div key={link.token} className="bg-muted/30 rounded-xl p-3 border border-border/50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">{link.candidateName}</span>
                      <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full" style={{ backgroundColor: `${status.color}15`, color: status.color }}>
                        {status.icon} {status.label}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{link.jobTitle || '—'}</span>
                      <span>{new Date(link.createdAt).toLocaleDateString('fa-IR', { month: 'short', day: 'numeric' })}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      {hasResult && (
                        <button onClick={() => { const r = results.find(rr => rr.token === link.token); if (r) handleViewResult(r); }} className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-600 font-medium">
                          <Eye size={12} /> مشاهده نتیجه
                        </button>
                      )}
                      <button onClick={() => handleDeleteLink(link.token)} className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-red-50 text-red-400 font-medium">
                        <Trash2 size={12} /> حذف
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Results + Radar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Radar Chart */}
        <div className="bg-card rounded-xl border p-4 sm:p-6">
          <h3 className="text-sm sm:text-base font-bold mb-1">نمودار عملکرد</h3>
          <p className="text-xs sm:text-sm text-muted-foreground mb-4">
            {lastResult ? `نمودار نمرات ${lastResult.candidateName}` : 'هنوز آزمونی تکمیل نشده'}
          </p>
          {radarData.length > 0 ? (
            <div className="h-56 sm:h-72" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 10, fill: '#64748b' }} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 9 }} />
                  <Radar name="کارجو" dataKey="candidate" stroke={primaryColor} fill={primaryColor} fillOpacity={0.2} strokeWidth={2} />
                  <Radar name="میانگین" dataKey="average" stroke="#94a3b8" fill="#94a3b8" fillOpacity={0.1} strokeWidth={1} strokeDasharray="5 5" />
                  <Legend />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-56 sm:h-72 flex items-center justify-center text-sm text-muted-foreground">
              <div className="text-center">
                <BarChart3 size={32} className="mx-auto mb-2 text-muted-foreground/50" />
                <p>هنوز نتیجه‌ای ثبت نشده</p>
              </div>
            </div>
          )}
        </div>

        {/* Completed Results */}
        <div className="bg-card rounded-xl border p-4 sm:p-6">
          <h3 className="text-sm sm:text-base font-bold mb-1">نتایج آزمون‌ها</h3>
          <p className="text-xs sm:text-sm text-muted-foreground mb-4">
            کارجویانی که آزمون را تکمیل کرده‌اند ({results.length})
          </p>
          {results.length > 0 ? (
            <div className="overflow-y-auto max-h-72 space-y-2">
              {results.map((r) => (
                <button
                  key={r.token}
                  onClick={() => handleViewResult(r)}
                  className="w-full flex items-center justify-between p-3 rounded-xl border hover:shadow-sm transition-all text-right"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs text-white" style={{ backgroundColor: primaryColor }}>
                      {r.overallScore}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{r.candidateName}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {new Date(r.completedAt).toLocaleDateString('fa-IR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  <Eye size={16} className="text-muted-foreground" />
                </button>
              ))}
            </div>
          ) : (
            <div className="h-56 flex items-center justify-center text-sm text-muted-foreground">
              <div className="text-center">
                <CheckCircle2 size={32} className="mx-auto mb-2 text-muted-foreground/50" />
                <p>هنوز نتیجه‌ای ثبت نشده</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Generate Link Modal */}
      {showLinkModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={handleCloseModal} />
          <div className="relative bg-card rounded-2xl shadow-2xl p-5 sm:p-6 w-[calc(100%-1.5rem)] max-w-md border max-h-[90vh] overflow-y-auto">
            <button onClick={handleCloseModal} className="absolute top-4 left-4 p-1.5 rounded-lg hover:bg-muted transition-colors">
              <X size={18} className="text-muted-foreground" />
            </button>

            {!generatedLink ? (
              <>
                <div className="flex items-center gap-3 mb-5 sm:mb-6">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${primaryColor}15`, color: primaryColor }}>
                    <Link2 size={20} />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-bold">ایجاد لینک آزمون</h2>
                    <p className="text-xs text-muted-foreground">اطلاعات کارجو را وارد کنید</p>
                  </div>
                </div>

                <div className="space-y-3 sm:space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1.5">نام کارجو *</label>
                    <div className="relative">
                      <UserPlus size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input type="text" value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="مثال: علی محمدی"
                        className="w-full pr-10 pl-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 bg-background" style={{ ['--tw-ring-color' as string]: primaryColor }} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5">شماره موبایل *</label>
                    <div className="relative">
                      <Phone size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input type="tel" value={formMobile} onChange={(e) => setFormMobile(e.target.value)} placeholder="۰۹۱۲۳۴۵۶۷۸۹" dir="ltr" inputMode="numeric"
                        className="w-full pr-10 pl-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 bg-background text-left" style={{ ['--tw-ring-color' as string]: primaryColor }} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5">عنوان شغل (اختیاری)</label>
                    <div className="relative">
                      <FileCheck size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input type="text" value={formJobTitle} onChange={(e) => setFormJobTitle(e.target.value)} placeholder="مثال: کارشناس فروش"
                        className="w-full pr-10 pl-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 bg-background" style={{ ['--tw-ring-color' as string]: primaryColor }} />
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 mt-5 sm:mt-6">
                  <button onClick={handleCloseModal} className="flex-1 px-4 py-2.5 border rounded-xl text-sm font-medium hover:bg-muted transition-colors">انصراف</button>
                  <button onClick={handleCreateLink} disabled={!formName.trim() || !formMobile.trim() || isCreating}
                    className="flex-1 px-4 py-2.5 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    style={{ backgroundColor: primaryColor }}>
                    {isCreating ? <Loader2 size={16} className="animate-spin" /> : <Link2 size={16} />}
                    {isCreating ? 'در حال ایجاد...' : 'تولید لینک'}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="text-center mb-5">
                  <div className="w-14 h-14 rounded-full mx-auto mb-3 flex items-center justify-center" style={{ backgroundColor: `${primaryColor}15` }}>
                    <CheckCircle2 size={28} style={{ color: primaryColor }} />
                  </div>
                  <h2 className="text-base sm:text-lg font-bold mb-1">لینک آزمون ایجاد شد</h2>
                  <p className="text-sm text-muted-foreground">برای {generatedLink.candidateName}</p>
                </div>

                <div className="mb-4">
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">لینک آزمون</label>
                  <div className="p-3 rounded-xl border text-xs font-mono break-all leading-6" dir="ltr" style={{ borderColor: `${primaryColor}30`, backgroundColor: `${primaryColor}05` }}>
                    {generatedLink.testUrl}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button onClick={handleCopyLink} className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium border transition-colors flex items-center justify-center gap-2"
                    style={{ borderColor: primaryColor, color: primaryColor }}>
                    {copied ? <><Check size={16} /> کپی شد!</> : <><Copy size={16} /> کپی لینک</>}
                  </button>
                  <button onClick={handleSendSms} disabled={smsSent} className="flex-1 px-4 py-2.5 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                    style={{ backgroundColor: primaryColor }}>
                    <Send size={16} /> {smsSent ? 'ارسال شد' : 'ارسال پیامک'}
                  </button>
                </div>

                <button onClick={handleCloseModal} className="w-full mt-3 px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors">بستن</button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Result Detail Modal */}
      {showResultModal && selectedResult && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowResultModal(false)} />
          <div className="relative bg-card rounded-2xl shadow-2xl p-5 sm:p-6 w-[calc(100%-1.5rem)] max-w-md border max-h-[90vh] overflow-y-auto">
            <button onClick={() => setShowResultModal(false)} className="absolute top-4 left-4 p-1.5 rounded-lg hover:bg-muted transition-colors">
              <X size={18} className="text-muted-foreground" />
            </button>

            <div className="text-center mb-5">
              <div className="w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center text-white text-xl font-bold" style={{ backgroundColor: primaryColor }}>
                {selectedResult.overallScore}
              </div>
              <h2 className="text-lg font-bold">{selectedResult.candidateName}</h2>
              <p className="text-xs text-muted-foreground">
                {new Date(selectedResult.completedAt).toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>

            <div className="space-y-3">
              {(['IQ', 'EQ', 'DISC', 'MBTI'] as const).map((cat) => {
                const score = selectedResult.scores[cat];
                const labels: Record<string, string> = { IQ: 'هوش ریاضی', EQ: 'هوش هیجانی', DISC: 'رفتارشناسی', MBTI: 'شخصیت‌شناسی' };
                const color = score >= 75 ? '#059669' : score >= 50 ? '#D97706' : '#DC2626';
                return (
                  <div key={cat} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{labels[cat]}</span>
                      <span className="font-bold" style={{ color }}>{score}</span>
                    </div>
                    <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${score}%`, backgroundColor: color }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <button onClick={() => { setShowResultModal(false); onViewCandidateResults(selectedResult.token); }}
              className="w-full mt-5 px-4 py-2.5 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2" style={{ backgroundColor: primaryColor }}>
              <BarChart3 size={16} /> مشاهده گزارش کامل
            </button>
          </div>
        </div>
      )}

      {/* Toast */}
      {showToast && (
        <div className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-[200] animate-in fade-in slide-in-from-bottom-4">
          <div className="flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl shadow-lg text-xs sm:text-sm text-white" style={{ backgroundColor: toastType === 'success' ? primaryColor : '#DC2626' }}>
            {toastType === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            {toastMessage}
          </div>
        </div>
      )}
    </div>
  );
}
