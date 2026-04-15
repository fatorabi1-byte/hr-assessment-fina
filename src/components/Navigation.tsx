'use client';

import { useTheme } from '@/context/ThemeContext';
import { ViewType } from '@/types';
import {
  LayoutDashboard,
  Database,
  PlayCircle,
  BarChart3,
  Settings,
  Sparkles,
  Menu,
  X,
} from 'lucide-react';
import { useState, useEffect } from 'react';

interface NavigationProps {
  activeView: ViewType;
  onViewChange: (view: ViewType) => void;
  onSettingsClick: () => void;
}

const navItems: { id: ViewType; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'داشبورد', icon: <LayoutDashboard size={18} /> },
  { id: 'question-bank', label: 'بانک سوالات', icon: <Database size={18} /> },
  { id: 'ai-generator', label: 'تولید هوشمند', icon: <Sparkles size={18} /> },
  { id: 'test-engine', label: 'شروع آزمون', icon: <PlayCircle size={18} /> },
  { id: 'results', label: 'نتایج', icon: <BarChart3 size={18} /> },
];

export default function Navigation({
  activeView,
  onViewChange,
  onSettingsClick,
}: NavigationProps) {
  const { primaryColor, companyName } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const handleNavChange = (view: ViewType) => {
    onViewChange(view);
    setMobileMenuOpen(false);
  };

  // Mobile: Bottom tab bar + hamburger menu
  if (isMobile) {
    // Show only first 4 in bottom nav
    const bottomNavItems = navItems.slice(0, 4);

    return (
      <>
        {/* Top bar */}
        <header
          className="sticky top-0 z-50 border-b backdrop-blur-md"
          style={{
            borderColor: `${primaryColor}20`,
            backgroundColor: `${primaryColor}08`,
          }}
        >
          <div className="flex items-center justify-between h-14 px-4">
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm"
                style={{ backgroundColor: primaryColor }}
              >
                HR
              </div>
              <div>
                <h1 className="text-xs font-bold text-foreground leading-tight">
                  {companyName.length > 20 ? companyName.slice(0, 20) + '...' : companyName}
                </h1>
                <p className="text-[10px] text-muted-foreground">سیستم ارزیابی هوشمند</p>
              </div>
            </div>

            <button
              onClick={onSettingsClick}
              className="p-2 rounded-lg hover:bg-muted transition-colors"
              title="تنظیمات"
            >
              <Settings size={18} className="text-muted-foreground" />
            </button>
          </div>
        </header>

        {/* Bottom navigation bar for mobile */}
        <nav
          className="fixed bottom-0 left-0 right-0 z-50 border-t bg-card backdrop-blur-md safe-area-bottom"
          style={{ borderColor: `${primaryColor}15` }}
        >
          <div className="flex items-center justify-around h-16 px-1">
            {bottomNavItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavChange(item.id)}
                  className="flex flex-col items-center justify-center gap-0.5 py-1 px-2 rounded-lg transition-colors min-w-0"
                  style={{
                    color: isActive ? primaryColor : '#94a3b8',
                  }}
                >
                  <div className="relative">
                    {item.icon}
                    {isActive && (
                      <div
                        className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                        style={{ backgroundColor: primaryColor }}
                      />
                    )}
                  </div>
                  <span className="text-[10px] font-medium leading-tight truncate max-w-[60px]">
                    {item.label}
                  </span>
                </button>
              );
            })}
            {/* More button for remaining items */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex flex-col items-center justify-center gap-0.5 py-1 px-2 rounded-lg transition-colors"
              style={{ color: mobileMenuOpen ? primaryColor : '#94a3b8' }}
            >
              <Menu size={18} />
              <span className="text-[10px] font-medium">بیشتر</span>
            </button>
          </div>
        </nav>

        {/* Mobile slide-up menu for remaining items */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-[60]">
            <div className="absolute inset-0 bg-black/30" onClick={() => setMobileMenuOpen(false)} />
            <div className="absolute bottom-16 left-0 right-0 bg-card border-t rounded-t-2xl shadow-xl p-4 space-y-1">
              <div className="flex items-center justify-between mb-3 pb-3 border-b">
                <span className="text-sm font-bold">منو</span>
                <button onClick={() => setMobileMenuOpen(false)} className="p-1 rounded-lg hover:bg-muted">
                  <X size={18} />
                </button>
              </div>
              {navItems.map((item) => {
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavChange(item.id)}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors"
                    style={{
                      backgroundColor: isActive ? `${primaryColor}10` : 'transparent',
                      color: isActive ? primaryColor : '#374151',
                    }}
                  >
                    {item.icon}
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </>
    );
  }

  // Desktop: Full horizontal navigation
  return (
    <header
      className="sticky top-0 z-50 border-b backdrop-blur-md"
      style={{
        borderColor: `${primaryColor}20`,
        backgroundColor: `${primaryColor}08`,
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Top bar */}
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg"
              style={{ backgroundColor: primaryColor }}
            >
              HR
            </div>
            <div className="hidden sm:block">
              <h1 className="text-base font-bold text-foreground leading-tight">
                {companyName}
              </h1>
              <p className="text-xs text-muted-foreground">
                سیستم ارزیابی هوشمند
              </p>
            </div>
          </div>

          <button
            onClick={onSettingsClick}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
            title="تنظیمات"
          >
            <Settings size={20} className="text-muted-foreground" />
          </button>
        </div>

        {/* Navigation tabs */}
        <nav className="flex gap-1 -mb-px overflow-x-auto pb-0 scrollbar-hide">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className="flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-all rounded-t-lg"
              style={{
                borderColor: activeView === item.id ? primaryColor : 'transparent',
                color: activeView === item.id ? primaryColor : '#64748b',
                backgroundColor: activeView === item.id ? `${primaryColor}10` : 'transparent',
              }}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function ThemeSettingsPanel({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { primaryColor, companyName, setPrimaryColor, setCompanyName } = useTheme();
  const [localColor, setLocalColor] = useState(primaryColor);
  const [localName, setLocalName] = useState(companyName);

  useEffect(() => {
    setLocalColor(primaryColor);
    setLocalName(companyName);
  }, [primaryColor, companyName]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-card rounded-2xl shadow-2xl p-5 sm:p-6 w-[calc(100%-1.5rem)] max-w-md border max-h-[90vh] overflow-y-auto">
        <h2 className="text-base sm:text-lg font-bold mb-5 sm:mb-6">تنظیمات پوسته</h2>

        <div className="space-y-5 sm:space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">رنگ اصلی</label>
            <div className="flex items-center gap-3">
              <input type="color" value={localColor} onChange={(e) => setLocalColor(e.target.value)}
                className="w-12 h-12 rounded-lg border cursor-pointer" />
              <input type="text" value={localColor} onChange={(e) => setLocalColor(e.target.value)}
                className="flex-1 px-3 py-2 border rounded-lg text-sm font-mono" dir="ltr" />
            </div>
            <div className="flex gap-2 mt-3">
              {['#2563EB', '#059669', '#DC2626', '#D97706', '#7C3AED', '#DB2777'].map((color) => (
                <button key={color} onClick={() => setLocalColor(color)}
                  className="w-8 h-8 rounded-full border-2 transition-transform hover:scale-110"
                  style={{ backgroundColor: color, borderColor: localColor === color ? color : 'transparent' }} />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">نام شرکت</label>
            <input type="text" value={localName} onChange={(e) => setLocalName(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm" dir="rtl" />
          </div>
        </div>

        <div className="flex gap-3 mt-6 sm:mt-8">
          <button onClick={onClose} className="flex-1 px-4 py-2 border rounded-lg text-sm font-medium hover:bg-muted transition-colors">انصراف</button>
          <button onClick={() => { setPrimaryColor(localColor); setCompanyName(localName); onClose(); }}
            className="flex-1 px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors" style={{ backgroundColor: primaryColor }}>
            ذخیره تغییرات
          </button>
        </div>
      </div>
    </div>
  );
}
