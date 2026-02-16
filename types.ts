export enum View {
  GENERATOR = 'GENERATOR',
  GALLERY = 'GALLERY',
  HISTORY = 'HISTORY'
}

export interface GeneratedDesign {
  id: string;
  prompt: string;
  code: string; // The HTML/Tailwind string
  timestamp: number;
  model: string;
  category?: string;
}

export interface InspirationItem {
  id: string;
  title: string;
  description: string;
  prompt: string;
  category: string;
  thumbnailGradient: string;
}
