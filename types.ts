
export enum EmotionLabel {
  JOY = 'Joy',
  SADNESS = 'Tristesse',
  ANGER = 'Colère',
  NEUTRAL = 'Neutre',
  SURPRISE = 'Surprise',
  FEAR = 'Peur',
  DISGUST = 'Dégoût'
}

export interface User {
  id: string;
  email: string;
  createdAt: string;
}

export interface UserPreferences {
  theme: 'dark' | 'light';
}

export interface AnalysisResult {
  id: string;
  userId: string;
  emotion: EmotionLabel;
  confidence: number;
  description: string;
  suggestions: string[];
  motivation: string;
  timestamp: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  preferences: UserPreferences;
}
