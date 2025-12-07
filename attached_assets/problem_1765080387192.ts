// src/types/problem.ts
import { ProblemMaterial } from './material'; 

export type Problem = {
  id: string;
  type: 'OXText' | 'OXImage' | 'ChoiceText' | 'ChoiceImage';
  subject: string;
  unit: string;
  question: string;
  imageUrl?: string | number;

  // 신규 자료 구조
  material?: ProblemMaterial;

  choices?: string[];
  correctAnswer: string;
  explanation?: string;
  source?: string;
  questionNumber?: number;
  totalQuestions?: number;
  isWrong: boolean;
};