export interface FiscalReport {
  dailyTurnover: number;
  cash: number;
  cards: number;
  bankTransfer: number;
  refunds: number;
  expenses: number;
}

export interface CashCounter {
  [key: string]: number;
}

export interface DailyStorage {
  id: string;
  date: string;
  report: FiscalReport;
  countedCash: number;
  expectedCash: number;
  deposit: number;
  difference: number;
  note?: string;
}

export enum AppTab {
  CALCULATOR = 'calculator',
  COUNTER = 'counter',
  HISTORY = 'history',
  AI_INSIGHTS = 'ai_insights',
  RESET = 'reset'
}