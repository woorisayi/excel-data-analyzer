// Cell and Sheet data models
export interface CellData {
  row: number;
  col: number;
  value: string | number | null;
}

export interface SheetData {
  name: string;
  cells: CellData[][];  // [row][col]
  headers: string[];    // column headers (A, B, C... or first row)
}

// Only numeric cells are eligible for analysis
export interface SelectedCell {
  row: number;
  col: number;
  value: number;
}

// Analysis and chart type options
export type AnalysisType = 'stddev' | 'volatility' | 'mean' | 'all';

export type ChartType = 'bar' | 'line' | 'scatter';

// LLM analysis result
export interface AnalysisResult {
  mean: number;
  stddev: number;
  volatility: number;
  min: number;
  max: number;
  rawData: number[];
  chartData: { name: string; value: number }[];
}

// Chat message for LLM chat interface
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

// Global application state
export interface AppState {
  sheets: SheetData[];
  activeSheet: number;
  selectedCells: SelectedCell[];
  savedCells: SelectedCell[];
  analysisType: AnalysisType;
  chartType: ChartType;
  analysisResult: AnalysisResult | null;
  isLoading: boolean;
  error: string | null;
}
