export enum View {
  GENERATOR = 'GENERATOR',
  GALLERY = 'GALLERY',
  HISTORY = 'HISTORY'
}

export enum GlobalStyle {
  DEFAULT = 'DEFAULT',
  GLASSMORPHISM = 'GLASSMORPHISM',
  NEO_BRUTALISM = 'NEO_BRUTALISM',
  NEUMORPHISM = 'NEUMORPHISM',
  MINIMALIST = 'MINIMALIST'
}

export type CodeFormat = 'html' | 'react' | 'native' | 'svg';

export interface Breakpoints {
  mobile: number;
  tablet: number;
  desktop: number;
}

export interface GeneratedDesign {
  id: string;
  prompt: string;
  code: string; // The HTML/Tailwind string
  timestamp: number;
  model: string;
  category?: string;
  style?: GlobalStyle;
  breakpoints?: Breakpoints;
}

export interface InspirationItem {
  id: string;
  title: string;
  description: string;
  prompt: string;
  category: string;
  thumbnailGradient: string;
}