// src/types/material.ts

// 1. 자료형 타입 리스트
export type MaterialType = 'table' | 'conversation' | 'chart' | 'image' | 'text_box';

// 2. 표 (Table)
export interface TableMaterial {
  type: 'table';
  title?: string;
  headers: string[];
  rows: string[][];
  note?: string;
}

// 3. 대화 (Conversation)
export interface ConversationLine {
  speaker: string;
  text: string;
}

export interface ConversationMaterial {
  type: 'conversation';
  lines: ConversationLine[];
}

// 4. 차트 (Chart)
export interface ChartMaterial {
  type: 'chart';
  chart_type: 'bar' | 'pie' | 'line';
  data: {
    labels: string[];
    values: number[];
  };
  title?: string;
}

// 5. 이미지 (Image)
// 기존 imageUrl 필드를 대체하거나 보완하기 위한 구조
export interface ImageMaterial {
  type: 'image';
  url: string | number; // require('...')나 import된 이미지는 number, 원격 URL은 string
  alt_text?: string;
}

// 6. 텍스트 박스 (지문)
export interface TextBoxMaterial {
  type: 'text_box';
  title?: string;
  content: string;
}

// 7. 통합 타입 (Union Type)
export type ProblemMaterial = 
  | TableMaterial 
  | ConversationMaterial 
  | ChartMaterial 
  | ImageMaterial 
  | TextBoxMaterial;