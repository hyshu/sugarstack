export interface SugarEntry {
  id: string;
  timestamp: number;
  foodName: string;
  sugarGrams: number;
  explanation: string;
  thumbnail?: string; // Base64 string for preview
}

export interface AnalysisResult {
  foodName: string;
  sugarGrams: number;
  explanation: string;
}

export interface AdviceResult {
  score: number; // 0-100 (100 is best)
  title: string; // e.g., "Sugar Commando" or "Sweet Tooth Alert"
  summary: string;
  tips: string[];
  warnings: string[];
}

export type ViewState = 'DASHBOARD' | 'ANALYZING' | 'CONFIRM';