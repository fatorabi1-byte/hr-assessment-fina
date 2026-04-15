'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { ThemeConfig } from '@/types';

interface ThemeContextType extends ThemeConfig {
  setPrimaryColor: (color: string) => void;
  setLogoUrl: (url: string) => void;
  setCompanyName: (name: string) => void;
}

const defaultTheme: ThemeConfig = {
  primaryColor: '#2563EB',
  logoUrl: '',
  companyName: 'پلتفرم ارزیابی هوشمند مصاحبه کارجو',
};

const ThemeContext = createContext<ThemeContextType>({
  ...defaultTheme,
  setPrimaryColor: () => {},
  setLogoUrl: () => {},
  setCompanyName: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeConfig>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('hr-theme');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // ignore
        }
      }
    }
    return defaultTheme;
  });

  const setPrimaryColor = useCallback((color: string) => {
    setTheme((prev) => {
      const next = { ...prev, primaryColor: color };
      localStorage.setItem('hr-theme', JSON.stringify(next));
      return next;
    });
  }, []);

  const setLogoUrl = useCallback((url: string) => {
    setTheme((prev) => {
      const next = { ...prev, logoUrl: url };
      localStorage.setItem('hr-theme', JSON.stringify(next));
      return next;
    });
  }, []);

  const setCompanyName = useCallback((name: string) => {
    setTheme((prev) => {
      const next = { ...prev, companyName: name };
      localStorage.setItem('hr-theme', JSON.stringify(next));
      return next;
    });
  }, []);

  return (
    <ThemeContext.Provider
      value={{ ...theme, setPrimaryColor, setLogoUrl, setCompanyName }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
