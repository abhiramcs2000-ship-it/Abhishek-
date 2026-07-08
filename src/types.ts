export interface UserProfile {
  fullName: string;
  email: string;
  mobileNumber: string;
  classGrade: string;
  examType: string;
  profilePhoto: string;
  studyGoals: string;
  targetExamDate: string;
  xpPoints: number;
  streak: number;
  badges: string[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  type: 'mcq' | 'boolean' | 'blank';
  options?: string[];
  correctAnswer: string;
  explanation: string;
  userAnswer?: string;
  isCorrect?: boolean;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  bookmarked?: boolean;
  difficulty?: 'easy' | 'medium' | 'hard';
}

export interface MindMapNode {
  id: string;
  label: string;
  description?: string;
  children?: MindMapNode[];
}

export interface StudyPlanDay {
  day: string;
  title: string;
  topics: string[];
  duration: string;
  milestone: string;
}

export interface RecentActivity {
  id: string;
  type: 'search' | 'notes' | 'quiz' | 'flashcard' | 'doubt' | 'plan';
  title: string;
  timestamp: string;
  xpEarned: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  xpAwarded: number;
}
