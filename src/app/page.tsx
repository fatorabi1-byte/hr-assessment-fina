'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { ViewType } from '@/types';
import Navigation, { ThemeSettingsPanel } from '@/components/Navigation';
import Dashboard from '@/components/Dashboard';
import QuestionBank from '@/components/QuestionBank';
import QuestionGenerator from '@/components/QuestionGenerator';
import TestEngine from '@/components/TestEngine';
import ResultsView from '@/components/ResultsView';
import { Loader2 } from 'lucide-react';

export default function AdminPage() {
  const [activeView, setActiveView] = useState<ViewType>('dashboard');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [testAnswers, setTestAnswers] = useState<Record<string, number>>({});
  const [candidateName, setCandidateName] = useState('');
  const [selectedToken, setSelectedToken] = useState<string | null>(null);

  // Load result from API when a token is selected
  const loadResultByToken = useCallback(async (token: string) => {
    try {
      const res = await fetch('/api/results');
      const data = await res.json();
      const result = data.results?.find((r: any) => r.token === token);
      if (result) {
        setTestAnswers(result.answers);
        setCandidateName(result.candidateName);
        setActiveView('results');
      }
    } catch (err) {
      console.error('Load result error:', err);
    }
  }, []);

  const handleViewCandidateResults = useCallback((token: string) => {
    setSelectedToken(token);
    loadResultByToken(token);
  }, [loadResultByToken]);

  const handleTestComplete = (answers: Record<string, number>, name: string) => {
    setTestAnswers(answers);
    setCandidateName(name);
    setActiveView('results');
  };

  const handleRetake = () => {
    setTestAnswers({});
    setCandidateName('');
    setSelectedToken(null);
    setActiveView('test-engine');
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation
        activeView={activeView}
        onViewChange={setActiveView}
        onSettingsClick={() => setSettingsOpen(true)}
      />

      <ThemeSettingsPanel
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />

      <main className="flex-1 max-w-7xl mx-auto w-full px-3 sm:px-6 py-4 sm:py-8">
        {activeView === 'dashboard' && (
          <Dashboard onViewCandidateResults={handleViewCandidateResults} />
        )}
        {activeView === 'question-bank' && <QuestionBank />}
        {activeView === 'ai-generator' && <QuestionGenerator />}
        {activeView === 'test-engine' && (
          <TestEngine onComplete={handleTestComplete} />
        )}
        {activeView === 'results' && (
          <ResultsView
            answers={testAnswers}
            candidateName={candidateName}
            onRetake={handleRetake}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t bg-card mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 text-center text-xs sm:text-sm text-muted-foreground">
          <p>© ۱۴۰۴ پلتفرم ارزیابی هوشمند منابع انسانی - تمامی حقوق محفوظ است</p>
        </div>
      </footer>
    </div>
  );
}
