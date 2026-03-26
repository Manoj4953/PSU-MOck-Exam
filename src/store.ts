export interface Question {
  id: string;
  text: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctAnswer: 'A' | 'B' | 'C' | 'D';
}

export interface Test {
  id: string;
  title: string;
  duration: number;
  questionCount: number;
  isPublished: boolean;
  questions: Question[];
  createdAt: number;
}

export interface Attempt {
  id: string;
  testId: string;
  score: number;
  totalQuestions: number;
  answers: Record<string, string>;
  submittedAt: number;
}

// Simple local storage wrapper
export const store = {
  getTests: (): Test[] => JSON.parse(localStorage.getItem('tests') || '[]'),
  saveTest: (test: Test) => {
    const tests = store.getTests();
    const existingIndex = tests.findIndex(t => t.id === test.id);
    if (existingIndex >= 0) {
      tests[existingIndex] = test;
    } else {
      tests.push(test);
    }
    localStorage.setItem('tests', JSON.stringify(tests));
  },
  deleteTest: (id: string) => {
    const tests = store.getTests().filter(t => t.id !== id);
    localStorage.setItem('tests', JSON.stringify(tests));
  },
  getAttempts: (): Attempt[] => JSON.parse(localStorage.getItem('attempts') || '[]'),
  saveAttempt: (attempt: Attempt) => {
    const attempts = store.getAttempts();
    const existingIndex = attempts.findIndex(a => a.id === attempt.id);
    if (existingIndex >= 0) {
      attempts[existingIndex] = attempt;
    } else {
      attempts.push(attempt);
    }
    localStorage.setItem('attempts', JSON.stringify(attempts));
  },
  deleteAttempt: (id: string) => {
    const attempts = store.getAttempts().filter(a => a.id !== id);
    localStorage.setItem('attempts', JSON.stringify(attempts));
  },
  getRole: (): 'admin' | 'student' | null => localStorage.getItem('role') as any,
  setRole: (role: 'admin' | 'student' | null) => {
    if (role) localStorage.setItem('role', role);
    else localStorage.removeItem('role');
  }
};
