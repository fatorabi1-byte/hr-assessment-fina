export type QuestionCategory = 'IQ' | 'EQ' | 'DISC' | 'MBTI';

export interface Question {
  id: string;
  category: QuestionCategory;
  question: string;
  options: string[];
  correctAnswer?: number; // index of correct option (for scoring simulation)
  timer: number; // seconds
  aiLogic?: string;
}

export interface TestResult {
  candidateName: string;
  scores: {
    IQ: number;
    EQ: number;
    DISC: number;
    MBTI: number;
  };
  answers: Record<string, number>; // questionId -> selectedOptionIndex
  completedAt: string;
}

export type ViewType = 'dashboard' | 'question-bank' | 'ai-generator' | 'test-engine' | 'results';

export interface ThemeConfig {
  primaryColor: string;
  logoUrl: string;
  companyName: string;
}

export interface CandidateInfo {
  id: string;
  name: string;
  status: 'active' | 'completed' | 'pending' | 'review';
  score?: number;
  testDate: string;
  category: QuestionCategory;
}

export type TestLinkStatus = 'waiting' | 'in_progress' | 'completed';

export interface TestLink {
  token: string;
  candidateName: string;
  mobile: string;
  createdAt: string;
  status: TestLinkStatus;
}

export interface CompletedTestResult {
  token: string;
  answers: Record<string, number>;
  completedAt: string;
  candidateName: string;
  mobile: string;
}
