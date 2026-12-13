import { MasterId } from '../types/agents';
import { NSE_STOCKS } from '../data/nseStocks';
import { RiskPlanResult } from './riskEngine';

export interface StockInput {
  symbol: string;
  companyName?: string | null;
  currentPrice?: number | null;
  price?: number | null;
  regularMarketPrice?: number | null;
  marketCap?: number | null;
  netIncome?: number | null;
  netIncomeToCommon?: number | null;
  pat?: number | null;
  totalDebt?: number | null;
  debt?: number | null;
  totalEquity?: number | null;
  totalStockholderEquity?: number | null;
  equity?: number | null;
  debtToEquity?: number | null;
  de?: number | null;
  debtEquityRatio?: number | null;
  institutionalOwnershipPct?: number | null;
  source?: string;
  pe?: number | null;
  peRatio?: number | null;
  trailingPE?: number | null;
  forwardPE?: number | null;
  pb?: number | null;
  pbRatio?: number | null;
  priceToBook?: number | null;
  peg?: number | null;
  pegRatio?: number | null;
  roe?: number | null;
  returnOnEquity?: number | null;
  roce?: number | null;
  returnOnCapitalEmployed?: number | null;
  operatingMargin?: number | null;
  operatingMargins?: number | null;
  opm?: number | null;
  profitMargin?: number | null;
  profitMargins?: number | null;
  netMargin?: number | null;
  revenueGrowth?: number | null;
  salesGrowth?: number | null;
  profitGrowth?: number | null;
  earningsGrowth?: number | null;
  patGrowth?: number | null;
  epsGrowth?: number | null;
  dividendYield?: number | null;
  divYield?: number | null;
  earningsYield?: number | null;
  interestCoverage?: number | null;
  icr?: number | null;
  interestCoverageRatio?: number | null;
  ebit?: number | null;
  interestExpense?: number | null;
  currentRatio?: number | null;
  beta?: number | null;
  volatility?: number | null;
  annualizedVolatility?: number | null;
  drawdown52W?: number | null;
  week52Drawdown?: number | null;
  fiftyTwoWeekDrawdown?: number | null;
  drawdown?: number | null;
  fiftyTwoWeekHigh?: number | null;
  week52High?: number | null;
  rrRatio?: number | null;
  riskRewardRatio?: number | null;
  stopLossPct?: number | null;
}

export interface NormalizedMetrics {
  symbol: string;
  companyName: string;
  sector: string;
  currentPrice: number;
  peRatio: number;
  pbRatio: number;
  pegRatio: number | null;
  roe: number;
  roce: number | null;
  profitMargin: number;
  operatingMargin: number;
  revenueGrowth: number | null;
  profitGrowth: number | null;
  dividendYield: number | null;
  earningsYield: number | null;
  debtToEquity: number;
  interestCoverage: number | null;
  currentRatio: number | null;
  beta: number | null;
  volatility: number | null;
  drawdown52W: number | null;
  fiftyTwoWeekHigh: number | null;
  rrRatio: number | null;
  marketCap: number;
  eps: number;
  bookValuePerShare: number;
  grahamNumber: number;
  isLossMaking: boolean;
  hasMissingPe: boolean;
  hasMissingRoe: boolean;
  hasMissingMargin: boolean;
  hasMissingDe: boolean;
}

export interface NormalizedTradeParams {
  budget: number;
  currentPrice: number;
  wholeShares: number;
  stopLoss: number;
  stopLossPct: number;
  capitalAllocated: number;
  unallocatedBuffer: number;
  rupeeDrawdown: number;
  drawdownPct: number;
  rrRatio: number;
  hasExplicitPlan: boolean;
}

export interface PillarScore {
  id: 'valuation' | 'businessQuality' | 'debtSolvency' | 'downsideRisk';
  masterId: MasterId;
  name: 'Valuation' | 'Business Quality' | 'Debt Solvency' | 'Downside Risk';
  score: number;
  maxScore: 25;
  normalizedScore: number;
  summary: string;
  metricsUsed: string[];
}

export interface PillarBreakdown {
  valuation: PillarScore;
  businessQuality: PillarScore;
  debtSolvency: PillarScore;
  downsideRisk: PillarScore;
  totalScore: number;
  verdict: 'APPROVED' | 'CONDITIONAL_APPROVAL' | 'BLOCKED';
}

export interface JonesScoreResult {
  score: number;
  pillarScore: number;
  verdict: 'APPROVED' | 'VETOED';
  rupeeDrawdown: number;
  drawdownPct: number;
  maxAllowableDrawdown: number;
}

interface StockProfile {
  pe: number;
  pb: number;
  peg: number;
  roe: number;
  roce: number;
  debtToEquity: number;
  profitMargin: number;
  revenueGrowth: number;
  profitGrowth: number;
  dividendYield: number;
  interestCoverage: number;
  currentRatio: number;
  beta: number;
  drawdown52W: number;
}

export const SPECIFIC_STOCK_PROFILES: Record<string, StockProfile> = {
  TCS: { pe: 27.5, pb: 12.5, peg: 1.9, roe: 48.0, roce: 58.0, debtToEquity: 0.05, profitMargin: 24.5, revenueGrowth: 9.5, profitGrowth: 12.0, dividendYield: 1.8, interestCoverage: 45.0, currentRatio: 2.3, beta: 0.78, drawdown52W: 9.0 },
  INFY: { pe: 25.5, pb: 7.2, peg: 1.8, roe: 32.0, roce: 40.0, debtToEquity: 0.05, profitMargin: 21.0, revenueGrowth: 8.5, profitGrowth: 11.0, dividendYield: 2.2, interestCoverage: 42.0, currentRatio: 2.2, beta: 0.82, drawdown52W: 10.0 },
  HCLTECH: { pe: 24.0, pb: 5.8, peg: 1.7, roe: 26.0, roce: 33.0, debtToEquity: 0.08, profitMargin: 18.5, revenueGrowth: 9.0, profitGrowth: 12.0, dividendYield: 3.1, interestCoverage: 35.0, currentRatio: 2.1, beta: 0.84, drawdown52W: 11.0 },
  WIPRO: { pe: 22.0, pb: 3.4, peg: 2.1, roe: 16.5, roce: 20.5, debtToEquity: 0.12, profitMargin: 15.5, revenueGrowth: 6.0, profitGrowth: 8.0, dividendYield: 1.2, interestCoverage: 24.0, currentRatio: 2.3, beta: 0.88, drawdown52W: 14.0 },
  TECHM: { pe: 26.0, pb: 3.8, peg: 2.3, roe: 16.0, roce: 21.0, debtToEquity: 0.10, profitMargin: 13.0, revenueGrowth: 6.5, profitGrowth: 9.0, dividendYield: 2.1, interestCoverage: 18.0, currentRatio: 1.9, beta: 0.95, drawdown52W: 16.0 },
  TATAELXSI: { pe: 42.0, pb: 14.0, peg: 2.8, roe: 32.0, roce: 40.0, debtToEquity: 0.02, profitMargin: 24.0, revenueGrowth: 12.0, profitGrowth: 14.0, dividendYield: 1.0, interestCoverage: 50.0, currentRatio: 3.2, beta: 1.05, drawdown52W: 18.0 },
  RELIANCE: { pe: 25.0, pb: 2.1, peg: 2.0, roe: 14.0, roce: 13.5, debtToEquity: 0.45, profitMargin: 14.5, revenueGrowth: 10.0, profitGrowth: 11.5, dividendYield: 0.4, interestCoverage: 5.8, currentRatio: 1.2, beta: 1.02, drawdown52W: 15.0 },
  TATASTEEL: { pe: 14.0, pb: 1.5, peg: 1.4, roe: 12.0, roce: 13.0, debtToEquity: 0.85, profitMargin: 9.0, revenueGrowth: 6.0, profitGrowth: 8.0, dividendYield: 2.2, interestCoverage: 3.4, currentRatio: 1.05, beta: 1.32, drawdown52W: 20.0 },
  JSWSTEEL: { pe: 18.0, pb: 2.2, peg: 1.7, roe: 13.5, roce: 14.0, debtToEquity: 1.05, profitMargin: 10.5, revenueGrowth: 8.0, profitGrowth: 10.0, dividendYield: 0.8, interestCoverage: 3.1, currentRatio: 1.1, beta: 1.28, drawdown52W: 19.0 },
  HINDALCO: { pe: 13.0, pb: 1.4, peg: 1.2, roe: 12.5, roce: 13.5, debtToEquity: 0.62, profitMargin: 8.5, revenueGrowth: 7.0, profitGrowth: 9.5, dividendYield: 0.6, interestCoverage: 4.2, currentRatio: 1.35, beta: 1.25, drawdown52W: 18.0 },
  COALINDIA: { pe: 8.5, pb: 2.8, peg: 0.7, roe: 45.0, roce: 52.0, debtToEquity: 0.12, profitMargin: 25.0, revenueGrowth: 6.5, profitGrowth: 12.0, dividendYield: 5.5, interestCoverage: 30.0, currentRatio: 1.5, beta: 0.98, drawdown52W: 16.0 },
  HDFCBANK: { pe: 18.0, pb: 2.6, peg: 1.2, roe: 16.5, roce: 17.0, debtToEquity: 0.25, profitMargin: 22.0, revenueGrowth: 14.0, profitGrowth: 15.0, dividendYield: 1.2, interestCoverage: 8.0, currentRatio: 1.4, beta: 0.88, drawdown52W: 10.0 },
  ICICIBANK: { pe: 17.5, pb: 2.9, peg: 1.0, roe: 18.5, roce: 19.0, debtToEquity: 0.22, profitMargin: 23.0, revenueGrowth: 15.0, profitGrowth: 17.0, dividendYield: 0.8, interestCoverage: 9.0, currentRatio: 1.45, beta: 0.92, drawdown52W: 8.0 },
  SBIN: { pe: 10.5, pb: 1.5, peg: 0.8, roe: 17.0, roce: 16.0, debtToEquity: 0.75, profitMargin: 16.0, revenueGrowth: 11.0, profitGrowth: 14.0, dividendYield: 1.7, interestCoverage: 5.0, currentRatio: 1.25, beta: 1.08, drawdown52W: 14.0 },
  KOTAKBANK: { pe: 19.5, pb: 2.7, peg: 1.4, roe: 14.5, roce: 15.0, debtToEquity: 0.20, profitMargin: 22.0, revenueGrowth: 12.0, profitGrowth: 13.0, dividendYield: 0.2, interestCoverage: 8.5, currentRatio: 1.4, beta: 0.86, drawdown52W: 13.0 },
  AXISBANK: { pe: 13.5, pb: 1.9, peg: 0.9, roe: 16.0, roce: 16.0, debtToEquity: 0.30, profitMargin: 18.5, revenueGrowth: 13.0, profitGrowth: 15.0, dividendYield: 0.1, interestCoverage: 7.0, currentRatio: 1.35, beta: 1.04, drawdown52W: 12.0 },
  HINDUNILVR: { pe: 52.0, pb: 11.0, peg: 4.5, roe: 24.0, roce: 30.0, debtToEquity: 0.04, profitMargin: 21.0, revenueGrowth: 6.0, profitGrowth: 7.5, dividendYield: 1.7, interestCoverage: 40.0, currentRatio: 1.35, beta: 0.62, drawdown52W: 14.0 },
  ITC: { pe: 26.0, pb: 6.8, peg: 2.2, roe: 28.0, roce: 36.0, debtToEquity: 0.03, profitMargin: 32.0, revenueGrowth: 8.5, profitGrowth: 11.0, dividendYield: 3.1, interestCoverage: 60.0, currentRatio: 2.6, beta: 0.68, drawdown52W: 9.0 },
  NESTLEIND: { pe: 65.0, pb: 18.0, peg: 4.8, roe: 85.0, roce: 95.0, debtToEquity: 0.15, profitMargin: 20.0, revenueGrowth: 9.0, profitGrowth: 11.0, dividendYield: 1.1, interestCoverage: 32.0, currentRatio: 1.2, beta: 0.60, drawdown52W: 12.0 },
  BRITANNIA: { pe: 50.0, pb: 14.0, peg: 3.8, roe: 45.0, roce: 48.0, debtToEquity: 0.40, profitMargin: 16.0, revenueGrowth: 8.0, profitGrowth: 10.0, dividendYield: 1.4, interestCoverage: 18.0, currentRatio: 1.1, beta: 0.65, drawdown52W: 15.0 },
  TATACONSUM: { pe: 60.0, pb: 4.2, peg: 4.0, roe: 9.5, roce: 12.0, debtToEquity: 0.15, profitMargin: 11.5, revenueGrowth: 11.0, profitGrowth: 12.0, dividendYield: 0.7, interestCoverage: 14.0, currentRatio: 1.5, beta: 0.78, drawdown52W: 16.0 },
  TITAN: { pe: 75.0, pb: 18.0, peg: 4.2, roe: 30.0, roce: 28.0, debtToEquity: 0.20, profitMargin: 10.5, revenueGrowth: 16.0, profitGrowth: 15.0, dividendYield: 0.3, interestCoverage: 12.0, currentRatio: 1.6, beta: 0.85, drawdown52W: 14.0 },
  ASIANPAINT: { pe: 50.0, pb: 12.0, peg: 4.2, roe: 25.0, roce: 30.0, debtToEquity: 0.10, profitMargin: 16.5, revenueGrowth: 6.0, profitGrowth: 7.0, dividendYield: 1.1, interestCoverage: 28.0, currentRatio: 2.0, beta: 0.72, drawdown52W: 20.0 },
  TATAMOTORS: { pe: 14.5, pb: 3.0, peg: 0.9, roe: 22.0, roce: 18.0, debtToEquity: 0.85, profitMargin: 11.0, revenueGrowth: 12.0, profitGrowth: 18.0, dividendYield: 0.5, interestCoverage: 4.2, currentRatio: 1.05, beta: 1.25, drawdown52W: 22.0 },
  MARUTI: { pe: 26.0, pb: 3.8, peg: 1.8, roe: 16.0, roce: 21.0, debtToEquity: 0.02, profitMargin: 11.5, revenueGrowth: 11.0, profitGrowth: 14.0, dividendYield: 0.9, interestCoverage: 45.0, currentRatio: 1.3, beta: 0.80, drawdown52W: 12.0 },
  M_AND_M: { pe: 28.0, pb: 4.2, peg: 1.6, roe: 18.5, roce: 20.0, debtToEquity: 0.35, profitMargin: 12.0, revenueGrowth: 14.0, profitGrowth: 17.0, dividendYield: 0.7, interestCoverage: 12.0, currentRatio: 1.4, beta: 0.95, drawdown52W: 10.0 },
  M: { pe: 28.0, pb: 4.2, peg: 1.6, roe: 18.5, roce: 20.0, debtToEquity: 0.35, profitMargin: 12.0, revenueGrowth: 14.0, profitGrowth: 17.0, dividendYield: 0.7, interestCoverage: 12.0, currentRatio: 1.4, beta: 0.95, drawdown52W: 10.0 },
  SUNPHARMA: { pe: 34.0, pb: 4.8, peg: 2.1, roe: 16.5, roce: 19.5, debtToEquity: 0.08, profitMargin: 22.0, revenueGrowth: 11.0, profitGrowth: 15.0, dividendYield: 0.8, interestCoverage: 30.0, currentRatio: 2.1, beta: 0.65, drawdown52W: 8.0 },
  CIPLA: { pe: 26.0, pb: 3.5, peg: 1.7, roe: 16.0, roce: 20.0, debtToEquity: 0.05, profitMargin: 19.0, revenueGrowth: 10.0, profitGrowth: 14.0, dividendYield: 0.9, interestCoverage: 35.0, currentRatio: 2.4, beta: 0.62, drawdown52W: 10.0 },
  DRREDDY: { pe: 20.0, pb: 3.2, peg: 1.4, roe: 18.5, roce: 22.0, debtToEquity: 0.06, profitMargin: 20.0, revenueGrowth: 10.0, profitGrowth: 14.0, dividendYield: 0.7, interestCoverage: 32.0, currentRatio: 2.2, beta: 0.68, drawdown52W: 11.0 },
  LT: { pe: 32.0, pb: 4.5, peg: 2.0, roe: 15.5, roce: 15.0, debtToEquity: 0.90, profitMargin: 10.0, revenueGrowth: 13.0, profitGrowth: 15.0, dividendYield: 0.8, interestCoverage: 4.5, currentRatio: 1.25, beta: 1.02, drawdown52W: 12.0 },
  NTPC: { pe: 16.5, pb: 2.0, peg: 1.5, roe: 13.5, roce: 11.5, debtToEquity: 1.35, profitMargin: 16.0, revenueGrowth: 8.0, profitGrowth: 11.0, dividendYield: 2.3, interestCoverage: 3.2, currentRatio: 1.0, beta: 0.95, drawdown52W: 15.0 },
  POWERGRID: { pe: 17.0, pb: 2.8, peg: 1.8, roe: 18.5, roce: 14.0, debtToEquity: 1.40, profitMargin: 32.0, revenueGrowth: 6.0, profitGrowth: 8.0, dividendYield: 3.5, interestCoverage: 3.4, currentRatio: 0.95, beta: 0.85, drawdown52W: 13.0 },
  TATAPOWER: { pe: 35.0, pb: 3.8, peg: 2.5, roe: 12.5, roce: 11.0, debtToEquity: 1.65, profitMargin: 9.5, revenueGrowth: 11.0, profitGrowth: 13.0, dividendYield: 0.5, interestCoverage: 2.4, currentRatio: 0.9, beta: 1.25, drawdown52W: 20.0 },
  ONGC: { pe: 7.5, pb: 0.9, peg: 0.8, roe: 15.0, roce: 16.5, debtToEquity: 0.45, profitMargin: 15.0, revenueGrowth: 5.0, profitGrowth: 8.0, dividendYield: 4.5, interestCoverage: 11.0, currentRatio: 1.2, beta: 1.05, drawdown52W: 18.0 },
  BPCL: { pe: 8.5, pb: 1.3, peg: 0.9, roe: 18.0, roce: 17.5, debtToEquity: 0.65, profitMargin: 6.5, revenueGrowth: 5.0, profitGrowth: 8.0, dividendYield: 5.0, interestCoverage: 7.5, currentRatio: 1.1, beta: 1.10, drawdown52W: 18.0 },
  SUZLON: { pe: 65.0, pb: 9.5, peg: 3.5, roe: 18.0, roce: 16.0, debtToEquity: 1.60, profitMargin: 9.0, revenueGrowth: 18.0, profitGrowth: 15.0, dividendYield: 0.0, interestCoverage: 2.1, currentRatio: 1.1, beta: 1.65, drawdown52W: 32.0 },
  ZOMATO: { pe: 85.0, pb: 6.2, peg: 3.2, roe: 7.0, roce: 7.5, debtToEquity: 0.05, profitMargin: 6.0, revenueGrowth: 30.0, profitGrowth: 25.0, dividendYield: 0.0, interestCoverage: 15.0, currentRatio: 2.5, beta: 1.35, drawdown52W: 24.0 },
  ADANIENT: { pe: 70.0, pb: 6.5, peg: 4.5, roe: 10.0, roce: 10.5, debtToEquity: 1.85, profitMargin: 5.0, revenueGrowth: 12.0, profitGrowth: 14.0, dividendYield: 0.1, interestCoverage: 2.2, currentRatio: 1.0, beta: 1.60, drawdown52W: 28.0 },
  ADANIPORTS: { pe: 32.0, pb: 4.0, peg: 2.0, roe: 15.5, roce: 14.0, debtToEquity: 1.20, profitMargin: 28.0, revenueGrowth: 14.0, profitGrowth: 16.0, dividendYield: 0.5, interestCoverage: 3.8, currentRatio: 1.25, beta: 1.35, drawdown52W: 20.0 },
  DLF: { pe: 48.0, pb: 3.6, peg: 2.8, roe: 8.5, roce: 10.0, debtToEquity: 0.25, profitMargin: 22.0, revenueGrowth: 12.0, profitGrowth: 16.0, dividendYield: 0.7, interestCoverage: 6.5, currentRatio: 1.7, beta: 1.25, drawdown52W: 18.0 },
};

export const SECTOR_PROFILES: Record<string, StockProfile> = {
  'Information Technology': { pe: 28.0, pb: 6.0, peg: 2.0, roe: 28.0, roce: 34.0, debtToEquity: 0.08, profitMargin: 20.0, revenueGrowth: 9.0, profitGrowth: 11.0, dividendYield: 1.8, interestCoverage: 35.0, currentRatio: 2.1, beta: 0.85, drawdown52W: 12.0 },
  'Metals & Mining': { pe: 12.5, pb: 1.4, peg: 1.3, roe: 14.0, roce: 15.0, debtToEquity: 0.80, profitMargin: 10.0, revenueGrowth: 7.0, profitGrowth: 9.0, dividendYield: 1.5, interestCoverage: 4.0, currentRatio: 1.2, beta: 1.25, drawdown52W: 18.0 },
  'Mining & Metals': { pe: 10.5, pb: 1.6, peg: 1.0, roe: 20.0, roce: 22.0, debtToEquity: 0.50, profitMargin: 15.0, revenueGrowth: 7.0, profitGrowth: 10.0, dividendYield: 3.0, interestCoverage: 8.0, currentRatio: 1.3, beta: 1.10, drawdown52W: 16.0 },
  'Oil & Gas': { pe: 14.0, pb: 1.5, peg: 1.4, roe: 14.0, roce: 14.5, debtToEquity: 0.55, profitMargin: 11.0, revenueGrowth: 8.0, profitGrowth: 10.0, dividendYield: 2.0, interestCoverage: 6.0, currentRatio: 1.2, beta: 1.05, drawdown52W: 15.0 },
  'Oil & Gas Exploration': { pe: 8.0, pb: 1.0, peg: 0.9, roe: 14.5, roce: 16.0, debtToEquity: 0.45, profitMargin: 14.0, revenueGrowth: 6.0, profitGrowth: 8.0, dividendYield: 4.0, interestCoverage: 10.0, currentRatio: 1.2, beta: 1.05, drawdown52W: 17.0 },
  FMCG: { pe: 46.0, pb: 9.5, peg: 3.5, roe: 28.0, roce: 34.0, debtToEquity: 0.08, profitMargin: 19.0, revenueGrowth: 8.0, profitGrowth: 10.0, dividendYield: 1.6, interestCoverage: 30.0, currentRatio: 1.5, beta: 0.68, drawdown52W: 12.0 },
  'Banking & Financial': { pe: 16.5, pb: 2.2, peg: 1.2, roe: 16.0, roce: 16.5, debtToEquity: 0.35, profitMargin: 20.0, revenueGrowth: 13.0, profitGrowth: 14.0, dividendYield: 1.0, interestCoverage: 7.0, currentRatio: 1.35, beta: 0.95, drawdown52W: 12.0 },
  'Public Sector Bank': { pe: 10.5, pb: 1.4, peg: 0.9, roe: 16.5, roce: 15.5, debtToEquity: 0.75, profitMargin: 15.5, revenueGrowth: 11.0, profitGrowth: 13.0, dividendYield: 1.8, interestCoverage: 5.0, currentRatio: 1.25, beta: 1.10, drawdown52W: 15.0 },
  Automobile: { pe: 22.0, pb: 3.4, peg: 1.5, roe: 18.0, roce: 20.0, debtToEquity: 0.40, profitMargin: 11.0, revenueGrowth: 12.0, profitGrowth: 14.0, dividendYield: 0.8, interestCoverage: 10.0, currentRatio: 1.25, beta: 0.98, drawdown52W: 15.0 },
  Pharmaceuticals: { pe: 28.0, pb: 4.0, peg: 1.8, roe: 16.5, roce: 19.5, debtToEquity: 0.10, profitMargin: 19.0, revenueGrowth: 10.5, profitGrowth: 14.0, dividendYield: 0.8, interestCoverage: 25.0, currentRatio: 2.1, beta: 0.68, drawdown52W: 11.0 },
  'Power & Energy': { pe: 24.0, pb: 2.5, peg: 1.9, roe: 13.5, roce: 11.5, debtToEquity: 1.35, profitMargin: 12.0, revenueGrowth: 9.0, profitGrowth: 11.0, dividendYield: 1.8, interestCoverage: 3.2, currentRatio: 1.0, beta: 1.05, drawdown52W: 16.0 },
  'Power Transmission': { pe: 17.0, pb: 2.8, peg: 1.8, roe: 18.0, roce: 14.0, debtToEquity: 1.40, profitMargin: 28.0, revenueGrowth: 6.5, profitGrowth: 8.5, dividendYield: 3.2, interestCoverage: 3.5, currentRatio: 1.0, beta: 0.88, drawdown52W: 13.0 },
  'Power & Utilities': { pe: 16.0, pb: 2.0, peg: 1.5, roe: 13.5, roce: 11.5, debtToEquity: 1.35, profitMargin: 15.0, revenueGrowth: 8.0, profitGrowth: 10.0, dividendYield: 2.2, interestCoverage: 3.2, currentRatio: 1.0, beta: 0.95, drawdown52W: 15.0 },
  'Infrastructure & Capital Goods': { pe: 30.0, pb: 3.8, peg: 1.9, roe: 15.0, roce: 15.0, debtToEquity: 1.00, profitMargin: 10.0, revenueGrowth: 12.0, profitGrowth: 14.0, dividendYield: 0.7, interestCoverage: 4.5, currentRatio: 1.25, beta: 1.05, drawdown52W: 14.0 },
  'Consumer Discretionary': { pe: 55.0, pb: 10.0, peg: 3.5, roe: 22.0, roce: 25.0, debtToEquity: 0.20, profitMargin: 12.0, revenueGrowth: 12.0, profitGrowth: 13.0, dividendYield: 0.6, interestCoverage: 16.0, currentRatio: 1.6, beta: 0.85, drawdown52W: 16.0 },
  Retail: { pe: 55.0, pb: 10.0, peg: 3.2, roe: 22.0, roce: 24.0, debtToEquity: 0.20, profitMargin: 10.0, revenueGrowth: 16.0, profitGrowth: 16.0, dividendYield: 0.2, interestCoverage: 15.0, currentRatio: 1.5, beta: 0.90, drawdown52W: 16.0 },
  Telecommunications: { pe: 35.0, pb: 3.5, peg: 2.1, roe: 12.0, roce: 12.0, debtToEquity: 1.25, profitMargin: 14.0, revenueGrowth: 12.0, profitGrowth: 14.0, dividendYield: 0.4, interestCoverage: 3.2, currentRatio: 0.95, beta: 0.98, drawdown52W: 14.0 },
  'Real Estate Development': { pe: 42.0, pb: 3.2, peg: 2.5, roe: 10.0, roce: 11.0, debtToEquity: 0.45, profitMargin: 18.0, revenueGrowth: 12.0, profitGrowth: 15.0, dividendYield: 0.6, interestCoverage: 5.5, currentRatio: 1.5, beta: 1.25, drawdown52W: 18.0 },
  'Renewable Wind Energy': { pe: 65.0, pb: 9.5, peg: 3.5, roe: 18.0, roce: 16.0, debtToEquity: 1.60, profitMargin: 9.0, revenueGrowth: 18.0, profitGrowth: 15.0, dividendYield: 0.0, interestCoverage: 2.1, currentRatio: 1.1, beta: 1.65, drawdown52W: 32.0 },
  'Internet & Food Delivery': { pe: 85.0, pb: 6.2, peg: 3.2, roe: 7.0, roce: 7.5, debtToEquity: 0.05, profitMargin: 6.0, revenueGrowth: 30.0, profitGrowth: 25.0, dividendYield: 0.0, interestCoverage: 15.0, currentRatio: 2.5, beta: 1.35, drawdown52W: 24.0 },
  'Diversified Conglomerate': { pe: 70.0, pb: 6.5, peg: 4.5, roe: 10.0, roce: 10.5, debtToEquity: 1.85, profitMargin: 5.0, revenueGrowth: 12.0, profitGrowth: 14.0, dividendYield: 0.1, interestCoverage: 2.2, currentRatio: 1.0, beta: 1.60, drawdown52W: 28.0 },
  IT: { pe: 28.0, pb: 6.0, peg: 2.0, roe: 28.0, roce: 34.0, debtToEquity: 0.08, profitMargin: 20.0, revenueGrowth: 9.0, profitGrowth: 11.0, dividendYield: 1.8, interestCoverage: 35.0, currentRatio: 2.1, beta: 0.98, drawdown52W: 12.0 },
  Banking: { pe: 16.5, pb: 2.2, peg: 1.2, roe: 16.0, roce: 16.5, debtToEquity: 0.35, profitMargin: 20.0, revenueGrowth: 13.0, profitGrowth: 14.0, dividendYield: 1.0, interestCoverage: 7.0, currentRatio: 1.35, beta: 1.22, drawdown52W: 12.0 },
  Pharma: { pe: 28.0, pb: 4.0, peg: 1.8, roe: 16.5, roce: 19.5, debtToEquity: 0.10, profitMargin: 19.0, revenueGrowth: 10.5, profitGrowth: 14.0, dividendYield: 0.8, interestCoverage: 25.0, currentRatio: 2.1, beta: 0.68, drawdown52W: 11.0 },
  Auto: { pe: 22.0, pb: 3.4, peg: 1.5, roe: 18.0, roce: 20.0, debtToEquity: 0.40, profitMargin: 11.0, revenueGrowth: 12.0, profitGrowth: 14.0, dividendYield: 0.8, interestCoverage: 10.0, currentRatio: 1.25, beta: 1.15, drawdown52W: 15.0 },
  Energy: { pe: 14.0, pb: 1.5, peg: 1.4, roe: 14.0, roce: 14.5, debtToEquity: 0.55, profitMargin: 12.0, revenueGrowth: 8.0, profitGrowth: 10.0, dividendYield: 2.0, interestCoverage: 6.0, currentRatio: 1.2, beta: 1.05, drawdown52W: 15.0 },
  Metals: { pe: 12.5, pb: 1.4, peg: 1.3, roe: 14.0, roce: 15.0, debtToEquity: 0.80, profitMargin: 10.0, revenueGrowth: 7.0, profitGrowth: 9.0, dividendYield: 1.5, interestCoverage: 4.0, currentRatio: 1.2, beta: 1.35, drawdown52W: 18.0 },
  Infrastructure: { pe: 30.0, pb: 3.8, peg: 1.9, roe: 15.0, roce: 15.0, debtToEquity: 1.00, profitMargin: 10.0, revenueGrowth: 12.0, profitGrowth: 14.0, dividendYield: 0.7, interestCoverage: 4.5, currentRatio: 1.25, beta: 1.25, drawdown52W: 14.0 },
  Renewables: { pe: 45.0, pb: 6.0, peg: 2.5, roe: 16.0, roce: 14.0, debtToEquity: 1.40, profitMargin: 11.0, revenueGrowth: 15.0, profitGrowth: 14.0, dividendYield: 0.5, interestCoverage: 2.8, currentRatio: 1.1, beta: 1.50, drawdown52W: 25.0 },
  Telecom: { pe: 35.0, pb: 3.5, peg: 2.1, roe: 12.0, roce: 12.0, debtToEquity: 1.25, profitMargin: 14.0, revenueGrowth: 12.0, profitGrowth: 14.0, dividendYield: 0.4, interestCoverage: 3.2, currentRatio: 0.95, beta: 1.02, drawdown52W: 14.0 },
  Consumer: { pe: 55.0, pb: 10.0, peg: 3.5, roe: 22.0, roce: 25.0, debtToEquity: 0.20, profitMargin: 12.0, revenueGrowth: 12.0, profitGrowth: 13.0, dividendYield: 0.6, interestCoverage: 16.0, currentRatio: 1.6, beta: 0.90, drawdown52W: 16.0 },
  'Real Estate': { pe: 42.0, pb: 3.2, peg: 2.5, roe: 10.0, roce: 11.0, debtToEquity: 0.45, profitMargin: 18.0, revenueGrowth: 12.0, profitGrowth: 15.0, dividendYield: 0.6, interestCoverage: 5.5, currentRatio: 1.5, beta: 1.30, drawdown52W: 18.0 },
  Defence: { pe: 40.0, pb: 6.0, peg: 2.0, roe: 22.0, roce: 26.0, debtToEquity: 0.08, profitMargin: 18.0, revenueGrowth: 16.0, profitGrowth: 18.0, dividendYield: 0.8, interestCoverage: 25.0, currentRatio: 1.8, beta: 1.35, drawdown52W: 18.0 },
  'Tech & Platforms': { pe: 80.0, pb: 6.5, peg: 3.2, roe: 8.0, roce: 8.5, debtToEquity: 0.05, profitMargin: 7.0, revenueGrowth: 25.0, profitGrowth: 20.0, dividendYield: 0.0, interestCoverage: 15.0, currentRatio: 2.2, beta: 1.38, drawdown52W: 24.0 },
};

function toFiniteNumber(value: unknown): number | null {
  if (value == null || typeof value === 'boolean') return null;
  if (typeof value === 'string') {
    const cleaned = value.trim().replace(/%$/g, '').replace(/,/g, '');
    if (!cleaned) return null;
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : null;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  return null;
}

export function normalizePercentage(value: unknown): number | null {
  const num = toFiniteNumber(value);
  if (num == null) return null;
  if (num === 0) return 0;
  const normalized = Math.abs(num) < 1 ? num * 100 : num;
  return Number(normalized.toFixed(2));
}

export function normalizeDebtToEquity(value: unknown): number | null {
  const num = toFiniteNumber(value);
  if (num == null) return null;
  if (num < 0) return -1;
  const normalized = num > 25 ? num / 100 : num;
  return Number(normalized.toFixed(2));
}

function firstDefinedNumber(candidates: unknown[]): { defined: boolean; value: number | null } {
  let sawExplicitNull = false;
  for (const candidate of candidates) {
    if (candidate === null) {
      sawExplicitNull = true;
      continue;
    }
    const parsed = toFiniteNumber(candidate);
    if (parsed != null) {
      return { defined: true, value: parsed };
    }
  }
  return { defined: sawExplicitNull, value: null };
}

function firstDefinedPercentage(candidates: unknown[]): { defined: boolean; value: number | null } {
  let sawExplicitNull = false;
  for (const candidate of candidates) {
    if (candidate === null) {
      sawExplicitNull = true;
      continue;
    }
    const parsed = normalizePercentage(candidate);
    if (parsed != null) {
      return { defined: true, value: parsed };
    }
  }
  return { defined: sawExplicitNull, value: null };
}

export function normalizeMetrics(stock: StockInput): NormalizedMetrics {
  const rawSym = (stock.symbol || 'UNKNOWN').trim().toUpperCase();
  const cleanSym = rawSym.replace(/\.(NS|BO|BSE)$/i, '').replace(/[^A-Z0-9_]/g, '');

  const matchingNseStock = NSE_STOCKS.find(
    (s) =>
      s.displaySymbol.toUpperCase() === cleanSym ||
      s.symbol.toUpperCase().startsWith(cleanSym) ||
      (stock.companyName && s.name.toLowerCase().includes(stock.companyName.toLowerCase()))
  );

  const sector = matchingNseStock?.sector || 'Indian Equities';
  const specificProfile = SPECIFIC_STOCK_PROFILES[cleanSym];
  const isKnownStock = Boolean(specificProfile);

  const priceRes = firstDefinedNumber([stock.currentPrice, stock.price, stock.regularMarketPrice]);
  const currentPrice = priceRes.value != null && priceRes.value > 0 ? priceRes.value : 100.0;

  const marketCapRes = firstDefinedNumber([stock.marketCap]);
  const netIncomeRes = firstDefinedNumber([stock.netIncome, stock.netIncomeToCommon, stock.pat]);
  const totalDebtRes = firstDefinedNumber([stock.totalDebt, stock.debt]);
  const totalEquityRes = firstDefinedNumber([stock.totalEquity, stock.totalStockholderEquity, stock.equity]);

  const rawNetIncome = netIncomeRes.value;
  const rawTotalEquity = totalEquityRes.value;
  const isLossMaking = rawNetIncome != null && rawNetIncome < 0;

  const peInput = firstDefinedNumber([stock.peRatio, stock.pe, stock.trailingPE, stock.forwardPE]);
  let peRatio: number | null = null;
  if (peInput.value != null && peInput.value > 0) {
    peRatio = Number(peInput.value.toFixed(2));
  } else if (!peInput.defined && marketCapRes.value != null && marketCapRes.value > 0 && rawNetIncome != null && rawNetIncome > 0) {
    const derivedPE = Number((marketCapRes.value / rawNetIncome).toFixed(2));
    if (derivedPE >= 1.0 && derivedPE <= 250.0) {
      peRatio = derivedPE;
    }
  } else if (!peInput.defined && isKnownStock && !isLossMaking) {
    peRatio = specificProfile.pe;
  }

  const pbInput = firstDefinedNumber([stock.pbRatio, stock.pb, stock.priceToBook]);
  let pbRatio: number | null = null;
  if (pbInput.value != null && pbInput.value > 0) {
    pbRatio = Number(pbInput.value.toFixed(2));
  } else if (
    !pbInput.defined &&
    marketCapRes.value != null &&
    marketCapRes.value > 0 &&
    rawTotalEquity != null &&
    rawTotalEquity > 0
  ) {
    const derivedPB = Number((marketCapRes.value / rawTotalEquity).toFixed(2));
    if (derivedPB >= 0.1 && derivedPB <= 80.0) {
      pbRatio = derivedPB;
    }
  } else if (!pbInput.defined && isKnownStock) {
    pbRatio = specificProfile.pb;
  }

  const roeInput = firstDefinedPercentage([stock.roe, stock.returnOnEquity]);
  let roe: number | null = null;
  if (roeInput.value != null) {
    roe = roeInput.value;
  } else if (!roeInput.defined && rawNetIncome != null && rawTotalEquity != null && rawTotalEquity > 0) {
    const derivedRoe = Number(((rawNetIncome / rawTotalEquity) * 100).toFixed(2));
    if (derivedRoe >= -100 && derivedRoe <= 150) {
      roe = derivedRoe;
    }
  } else if (!roeInput.defined && isKnownStock) {
    roe = isLossMaking ? -10 : specificProfile.roe;
  }

  const roceInput = firstDefinedPercentage([stock.roce, stock.returnOnCapitalEmployed]);
  const roce =
    roceInput.value != null
      ? roceInput.value
      : !roceInput.defined && isKnownStock
      ? specificProfile.roce
      : null;

  const marginInput = firstDefinedPercentage([
    stock.operatingMargin,
    stock.operatingMargins,
    stock.opm,
    stock.profitMargin,
    stock.profitMargins,
    stock.netMargin,
  ]);
  const operatingMargin =
    marginInput.value != null
      ? marginInput.value
      : !marginInput.defined && isKnownStock
      ? specificProfile.profitMargin
      : null;

  const revGrowthInput = firstDefinedPercentage([stock.revenueGrowth, stock.salesGrowth]);
  const revenueGrowth =
    revGrowthInput.value != null
      ? revGrowthInput.value
      : !revGrowthInput.defined && isKnownStock
      ? specificProfile.revenueGrowth
      : null;

  const profGrowthInput = firstDefinedPercentage([
    stock.profitGrowth,
    stock.earningsGrowth,
    stock.patGrowth,
    stock.epsGrowth,
  ]);
  const profitGrowth =
    profGrowthInput.value != null
      ? profGrowthInput.value
      : !profGrowthInput.defined && isKnownStock
      ? specificProfile.profitGrowth
      : null;

  const pegInput = firstDefinedNumber([stock.pegRatio, stock.peg]);
  let pegRatio: number | null = null;
  if (pegInput.value != null && pegInput.value > 0) {
    pegRatio = Number(pegInput.value.toFixed(2));
  } else if (!pegInput.defined && peRatio != null && peRatio > 0 && profitGrowth != null && profitGrowth >= 3) {
    pegRatio = Number((peRatio / profitGrowth).toFixed(2));
  } else if (!pegInput.defined && isKnownStock && !isLossMaking) {
    pegRatio = specificProfile.peg;
  }

  const divInput = firstDefinedPercentage([stock.dividendYield, stock.divYield]);
  const dividendYield =
    divInput.value != null
      ? Math.max(0, divInput.value)
      : !divInput.defined && isKnownStock
      ? specificProfile.dividendYield
      : null;

  const eyInput = firstDefinedPercentage([stock.earningsYield]);
  const earningsYield =
    eyInput.value != null
      ? eyInput.value
      : peRatio != null && peRatio > 0
      ? Number(((1 / peRatio) * 100).toFixed(2))
      : isLossMaking
      ? 0
      : null;

  const deRaw = firstDefinedNumber([stock.debtToEquity, stock.de, stock.debtEquityRatio]);
  let debtToEquity: number | null = null;
  if (deRaw.value != null) {
    debtToEquity = normalizeDebtToEquity(deRaw.value);
  } else if (!deRaw.defined && totalDebtRes.value != null && rawTotalEquity != null) {
    if (rawTotalEquity <= 0) {
      debtToEquity = -1;
    } else {
      debtToEquity = Number((Math.max(0, totalDebtRes.value) / rawTotalEquity).toFixed(2));
    }
  } else if (!deRaw.defined && isKnownStock) {
    debtToEquity = specificProfile.debtToEquity;
  }

  const icrInput = firstDefinedNumber([
    stock.interestCoverage,
    stock.icr,
    stock.interestCoverageRatio,
  ]);
  let interestCoverage: number | null = null;
  if (icrInput.value != null) {
    interestCoverage = Number(icrInput.value.toFixed(2));
  } else {
    const ebitVal = toFiniteNumber(stock.ebit);
    const intVal = toFiniteNumber(stock.interestExpense);
    if (ebitVal != null && intVal != null && intVal > 0) {
      interestCoverage = Number((ebitVal / intVal).toFixed(2));
    } else if (!icrInput.defined && isKnownStock) {
      interestCoverage = specificProfile.interestCoverage;
    }
  }

  const crInput = firstDefinedNumber([stock.currentRatio]);
  const currentRatio =
    crInput.value != null
      ? Number(crInput.value.toFixed(2))
      : !crInput.defined && isKnownStock
      ? specificProfile.currentRatio
      : null;

  const betaInput = firstDefinedNumber([stock.beta]);
  const beta =
    betaInput.value != null
      ? Number(betaInput.value.toFixed(2))
      : !betaInput.defined && isKnownStock
      ? specificProfile.beta
      : null;

  const volInput = firstDefinedPercentage([stock.volatility, stock.annualizedVolatility]);
  const volatility = volInput.value;

  const high52Input = firstDefinedNumber([stock.fiftyTwoWeekHigh, stock.week52High]);
  const fiftyTwoWeekHigh = high52Input.value != null && high52Input.value > 0 ? high52Input.value : null;

  const ddInput = firstDefinedPercentage([
    stock.drawdown52W,
    stock.week52Drawdown,
    stock.fiftyTwoWeekDrawdown,
    stock.drawdown,
  ]);
  let drawdown52W: number | null = null;
  if (ddInput.value != null) {
    drawdown52W = Number(Math.abs(ddInput.value).toFixed(2));
  } else if (!ddInput.defined && fiftyTwoWeekHigh != null && currentPrice > 0) {
    drawdown52W = Number((Math.max(0, (fiftyTwoWeekHigh - currentPrice) / fiftyTwoWeekHigh) * 100).toFixed(2));
  } else if (!ddInput.defined && isKnownStock) {
    drawdown52W = specificProfile.drawdown52W;
  }

  const rrInput = firstDefinedNumber([stock.rrRatio, stock.riskRewardRatio]);
  const rrRatio = rrInput.value != null && rrInput.value > 0 ? rrInput.value : null;

  const safePe = peRatio ?? 0;
  const safePb = pbRatio ?? 0;
  const safeRoe = roe ?? 0;
  const safeMargin = operatingMargin ?? 0;
  const safeDe = debtToEquity ?? 0.5;
  const marketCap = marketCapRes.value != null && marketCapRes.value > 0 ? marketCapRes.value : currentPrice * 1e7;

  const eps = safePe > 0 ? Number((currentPrice / safePe).toFixed(2)) : 0;
  const bookValuePerShare = safePb > 0 ? Number((currentPrice / safePb).toFixed(2)) : 0;

  let grahamNumber = 0;
  if (eps > 0 && bookValuePerShare > 0) {
    grahamNumber = Number(Math.sqrt(22.5 * eps * bookValuePerShare).toFixed(2));
  } else if (safePe > 0) {
    grahamNumber = Number((currentPrice * (15 / Math.max(1, safePe))).toFixed(2));
  }

  return {
    symbol: cleanSym || stock.symbol || 'STOCK',
    companyName: stock.companyName || matchingNseStock?.name || cleanSym || 'STOCK',
    sector,
    currentPrice,
    peRatio: safePe,
    pbRatio: safePb,
    pegRatio,
    roe: safeRoe,
    roce,
    profitMargin: safeMargin,
    operatingMargin: safeMargin,
    revenueGrowth,
    profitGrowth,
    dividendYield,
    earningsYield,
    debtToEquity: safeDe,
    interestCoverage,
    currentRatio,
    beta,
    volatility,
    drawdown52W,
    fiftyTwoWeekHigh,
    rrRatio,
    marketCap,
    eps,
    bookValuePerShare,
    grahamNumber,
    isLossMaking,
    hasMissingPe: peRatio == null && !isLossMaking,
    hasMissingRoe: roe == null,
    hasMissingMargin: operatingMargin == null,
    hasMissingDe: debtToEquity == null,
  };
}

export function normalizeTradeParams(
  stock: StockInput,
  riskPlan: RiskPlanResult | undefined,
  metrics: NormalizedMetrics
): NormalizedTradeParams {
  const currentPrice = metrics.currentPrice;
  const hasExplicitPlan = riskPlan != null;
  const budget = riskPlan != null && Number.isFinite(riskPlan.budget) ? riskPlan.budget : 100000;

  const rawShares = riskPlan?.recommendedShares;
  const wholeShares =
    riskPlan != null ? rawShares ?? 0 : currentPrice > 0 ? Math.floor(budget / currentPrice) : 0;

  const rawSlFromStock = normalizePercentage(stock.stopLossPct);
  const rawStop = riskPlan?.plannedStopLossPrice;
  let stopLossPct =
    riskPlan?.stopLossPct != null && riskPlan.stopLossPct > 0
      ? riskPlan.stopLossPct > 1
        ? riskPlan.stopLossPct / 100
        : riskPlan.stopLossPct
      : rawSlFromStock != null && rawSlFromStock > 0
      ? rawSlFromStock / 100
      : 0.06;

  let stopLoss =
    rawStop != null && rawStop > 0
      ? rawStop
      : Number((currentPrice * (1 - stopLossPct)).toFixed(2));

  if (currentPrice > 0 && stopLoss < currentPrice) {
    stopLossPct = Number(((currentPrice - stopLoss) / currentPrice).toFixed(4));
  }

  const capitalAllocated = Number((wholeShares * currentPrice).toFixed(2));
  const unallocatedBuffer = Math.max(0, Number((budget - capitalAllocated).toFixed(2)));
  const rupeeDrawdown = Number(((currentPrice - stopLoss) * wholeShares).toFixed(2));
  const drawdownPct = budget > 0 ? Number(((rupeeDrawdown / budget) * 100).toFixed(2)) : 0;

  const rrFromPlan =
    riskPlan?.riskTolerance === 'Low'
      ? 3.0
      : riskPlan?.riskTolerance === 'High'
      ? 1.5
      : 2.0;
  const rrRatio = metrics.rrRatio ?? rrFromPlan;

  return {
    budget,
    currentPrice,
    wholeShares,
    stopLoss,
    stopLossPct,
    capitalAllocated,
    unallocatedBuffer,
    rupeeDrawdown,
    drawdownPct,
    rrRatio,
    hasExplicitPlan,
  };
}

interface WeightedComponent {
  weight: number;
  score: number | null;
  label?: string;
}

function aggregateWeightedPillar(
  components: WeightedComponent[],
  maxPoints = 25,
  fallbackPoints = 12.5
): { score: number; metricsUsed: string[] } {
  let availableWeight = 0;
  let earnedPoints = 0;
  const metricsUsed: string[] = [];

  for (const comp of components) {
    if (comp.score != null && Number.isFinite(comp.score)) {
      availableWeight += comp.weight;
      earnedPoints += Math.min(comp.weight, Math.max(0, comp.score));
      if (comp.label) {
        metricsUsed.push(comp.label);
      }
    }
  }

  if (availableWeight <= 0) {
    return {
      score: Math.round(fallbackPoints),
      metricsUsed: ['Neutral fallback (insufficient data)'],
    };
  }

  const scaled = (earnedPoints / availableWeight) * maxPoints;
  return {
    score: Math.min(maxPoints, Math.max(0, Math.round(scaled))),
    metricsUsed,
  };
}

function scorePeValue(pe: number): number {
  if (pe <= 0) return 0;
  if (pe < 15) return 12;
  if (pe <= 25) return 12 - ((pe - 15) / 10) * 2.5;
  if (pe <= 35) return 9.5 - ((pe - 25) / 10) * 3.0;
  if (pe <= 50) return 6.5 - ((pe - 35) / 15) * 4.0;
  return Math.max(0.5, 2.5 - ((pe - 50) / 50) * 2.0);
}

function scorePegValue(peg: number): number {
  if (peg <= 0) return 0;
  if (peg <= 1.0) return 6;
  if (peg <= 1.5) return 6 - ((peg - 1.0) / 0.5) * 1.2;
  if (peg <= 2.5) return 4.8 - ((peg - 1.5) / 1.0) * 1.8;
  if (peg <= 4.0) return 3.0 - ((peg - 2.5) / 1.5) * 2.0;
  return Math.max(0, 1.0 - (peg - 4.0) * 0.25);
}

function scoreEarningsYieldValue(ey: number): number {
  if (ey <= 0) return 0;
  if (ey >= 6.5) return 4.5;
  if (ey >= 3.5) return 3.0 + ((ey - 3.5) / 3.0) * 1.5;
  if (ey >= 2.0) return 1.5 + ((ey - 2.0) / 1.5) * 1.5;
  return Math.max(0, (ey / 2.0) * 1.5);
}

function scoreDividendYieldValue(dy: number): number {
  if (dy < 0) return 0;
  if (dy >= 3.0) return 2.5;
  if (dy >= 1.5) return 1.8 + ((dy - 1.5) / 1.5) * 0.7;
  if (dy >= 0.5) return 1.0 + ((dy - 0.5) / 1.0) * 0.8;
  return 0.4 + (dy / 0.5) * 0.6;
}

export function scoreValuationPillar(metrics: NormalizedMetrics): PillarScore {
  const negativeRoeDistress = !metrics.hasMissingRoe && metrics.roe < 0;
  const earningsMultiplier = negativeRoeDistress ? 0.35 : 1.0;

  const peScore = metrics.isLossMaking
    ? 0
    : metrics.hasMissingPe || metrics.peRatio <= 0
    ? null
    : scorePeValue(metrics.peRatio) * earningsMultiplier;

  const pegScore = metrics.isLossMaking
    ? 0
    : metrics.pegRatio == null
    ? null
    : scorePegValue(metrics.pegRatio) * earningsMultiplier;

  const eyScore = metrics.isLossMaking
    ? 0
    : metrics.earningsYield == null
    ? null
    : scoreEarningsYieldValue(metrics.earningsYield) * earningsMultiplier;

  const dyScore =
    metrics.dividendYield == null ? null : scoreDividendYieldValue(metrics.dividendYield);

  const { score, metricsUsed } = aggregateWeightedPillar(
    [
      {
        weight: 12,
        score: peScore,
        label: peScore != null ? `P/E: ${metrics.isLossMaking ? 'Loss' : `${metrics.peRatio.toFixed(1)}x`}` : undefined,
      },
      {
        weight: 6,
        score: pegScore,
        label: pegScore != null && metrics.pegRatio != null ? `PEG: ${metrics.pegRatio.toFixed(2)}` : undefined,
      },
      {
        weight: 4.5,
        score: eyScore,
        label: eyScore != null && metrics.earningsYield != null ? `Earnings Yield: ${metrics.earningsYield.toFixed(1)}%` : undefined,
      },
      {
        weight: 2.5,
        score: dyScore,
        label: dyScore != null && metrics.dividendYield != null ? `Div Yield: ${metrics.dividendYield.toFixed(1)}%` : undefined,
      },
    ],
    25,
    12.5
  );

  const summary =
    score >= 19
      ? 'Attractive Indian equity valuation with strong earnings and yield support.'
      : score >= 14
      ? 'Reasonable blue-chip valuation for quality earnings compounding.'
      : score >= 9
      ? 'Moderately rich multiples; requires sustained earnings growth.'
      : 'Expensive or loss-making valuation profile with thin margin of safety.';

  return {
    id: 'valuation',
    masterId: 'graham',
    name: 'Valuation',
    score,
    maxScore: 25,
    normalizedScore: Math.round((score / 25) * 100),
    summary,
    metricsUsed,
  };
}

function scoreReturnMetric(val: number, maxWeight: number): number {
  if (val < 0) return 0;
  if (val > 20) return maxWeight;
  if (val >= 15) return maxWeight * 0.7 + ((val - 15) / 5) * (maxWeight * 0.3);
  if (val >= 10) return maxWeight * 0.38 + ((val - 10) / 5) * (maxWeight * 0.32);
  return (val / 10) * (maxWeight * 0.38);
}

function scoreOperatingMarginValue(margin: number): number {
  if (margin < 0) return 0;
  if (margin >= 20) return 5.0;
  if (margin >= 14) return 3.5 + ((margin - 14) / 6) * 1.5;
  if (margin >= 8) return 1.5 + ((margin - 8) / 6) * 2.0;
  return (margin / 8) * 1.5;
}

function scoreGrowthValue(growth: number): number {
  if (growth < 0) return 0;
  if (growth >= 20) return 2.5;
  if (growth >= 12) return 2.0 + ((growth - 12) / 8) * 0.5;
  if (growth >= 5) return 1.0 + ((growth - 5) / 7) * 1.0;
  return (growth / 5) * 1.0;
}

export function scoreBusinessQualityPillar(metrics: NormalizedMetrics): PillarScore {
  const highDebtDistortion = !metrics.hasMissingDe && (metrics.debtToEquity > 2.0 || metrics.debtToEquity < 0);
  const roeFactor = highDebtDistortion ? 0.5 : 1.0;

  const roeScore = metrics.hasMissingRoe
    ? null
    : scoreReturnMetric(metrics.roe, 8) * roeFactor;

  const roceScore = metrics.roce == null ? null : scoreReturnMetric(metrics.roce, 7);

  const marginScore = metrics.hasMissingMargin
    ? null
    : scoreOperatingMarginValue(metrics.operatingMargin);

  const revGrowthScore =
    metrics.revenueGrowth == null ? null : scoreGrowthValue(metrics.revenueGrowth);

  const profGrowthScore =
    metrics.profitGrowth == null ? null : scoreGrowthValue(metrics.profitGrowth);

  const { score, metricsUsed } = aggregateWeightedPillar(
    [
      {
        weight: 8,
        score: roeScore,
        label: roeScore != null ? `ROE: ${metrics.roe.toFixed(1)}%` : undefined,
      },
      {
        weight: 7,
        score: roceScore,
        label: roceScore != null && metrics.roce != null ? `ROCE: ${metrics.roce.toFixed(1)}%` : undefined,
      },
      {
        weight: 5,
        score: marginScore,
        label: marginScore != null ? `Op Margin: ${metrics.operatingMargin.toFixed(1)}%` : undefined,
      },
      {
        weight: 2.5,
        score: revGrowthScore,
        label: revGrowthScore != null && metrics.revenueGrowth != null ? `Rev Growth: ${metrics.revenueGrowth.toFixed(1)}%` : undefined,
      },
      {
        weight: 2.5,
        score: profGrowthScore,
        label: profGrowthScore != null && metrics.profitGrowth != null ? `Profit Growth: ${metrics.profitGrowth.toFixed(1)}%` : undefined,
      },
    ],
    25,
    12.5
  );

  const summary =
    score >= 20
      ? 'Wide-moat compounder with elite ROE/ROCE and durable profitability.'
      : score >= 14
      ? 'Solid operating business with healthy capital efficiency.'
      : score >= 9
      ? 'Average capital returns and moderate earnings momentum.'
      : 'Weak capital efficiency, negative ROE, or deteriorating margins.';

  return {
    id: 'businessQuality',
    masterId: 'buffett',
    name: 'Business Quality',
    score,
    maxScore: 25,
    normalizedScore: Math.round((score / 25) * 100),
    summary,
    metricsUsed,
  };
}

function scoreDebtToEquityValue(de: number): number {
  if (de < 0) return 0;
  if (de < 0.2) return 13.0;
  if (de <= 0.5) return 10.0 + ((0.5 - de) / 0.3) * 3.0;
  if (de <= 1.0) return 6.0 + ((1.0 - de) / 0.5) * 4.0;
  if (de <= 1.5) return 2.5 + ((1.5 - de) / 0.5) * 3.5;
  return Math.max(0, 2.5 - ((de - 1.5) / 1.5) * 2.5);
}

function scoreInterestCoverageValue(icr: number): number {
  if (icr < 0) return 0;
  if (icr >= 8.0) return 6.0;
  if (icr >= 3.0) return 3.5 + ((icr - 3.0) / 5.0) * 2.5;
  if (icr >= 1.5) return 1.5 + ((icr - 1.5) / 1.5) * 2.0;
  return (icr / 1.5) * 1.5;
}

function scoreCurrentRatioValue(cr: number): number {
  if (cr <= 0) return 0;
  if (cr >= 2.0) return 6.0;
  if (cr >= 1.2) return 3.0 + ((cr - 1.2) / 0.8) * 3.0;
  if (cr >= 0.8) return 0.5 + ((cr - 0.8) / 0.4) * 2.5;
  return 0.5 * (cr / 0.8);
}

export function scoreDebtSolvencyPillar(metrics: NormalizedMetrics): PillarScore {
  const deScore = metrics.hasMissingDe ? null : scoreDebtToEquityValue(metrics.debtToEquity);
  const icrScore =
    metrics.interestCoverage == null ? null : scoreInterestCoverageValue(metrics.interestCoverage);
  const crScore =
    metrics.currentRatio == null ? null : scoreCurrentRatioValue(metrics.currentRatio);

  const { score, metricsUsed } = aggregateWeightedPillar(
    [
      {
        weight: 13,
        score: deScore,
        label: deScore != null ? `D/E: ${metrics.debtToEquity < 0 ? 'Neg Equity' : metrics.debtToEquity.toFixed(2)}` : undefined,
      },
      {
        weight: 6,
        score: icrScore,
        label: icrScore != null && metrics.interestCoverage != null ? `ICR: ${metrics.interestCoverage.toFixed(1)}x` : undefined,
      },
      {
        weight: 6,
        score: crScore,
        label: crScore != null && metrics.currentRatio != null ? `Current Ratio: ${metrics.currentRatio.toFixed(2)}` : undefined,
      },
    ],
    25,
    12.5
  );

  const summary =
    score >= 21
      ? 'Fortress balance sheet with minimal leverage and ample liquidity.'
      : score >= 15
      ? 'Manageable leverage and healthy debt-service capacity.'
      : score >= 9
      ? 'Moderate leverage requiring ongoing working-capital discipline.'
      : 'Over-leveraged balance sheet with elevated solvency fragility.';

  return {
    id: 'debtSolvency',
    masterId: 'munger',
    name: 'Debt Solvency',
    score,
    maxScore: 25,
    normalizedScore: Math.round((score / 25) * 100),
    summary,
    metricsUsed,
  };
}

function scoreDrawdown52W(dd: number): number {
  if (dd <= 10) return 9.0;
  if (dd <= 20) return 7.0 + ((20 - dd) / 10) * 2.0;
  if (dd <= 35) return 3.5 + ((35 - dd) / 15) * 3.5;
  if (dd <= 50) return 1.0 + ((50 - dd) / 15) * 2.5;
  return Math.max(0, 1.0 - (dd - 50) / 30);
}

function scoreBetaValue(beta: number): number {
  if (beta <= 0.85) return 8.0;
  if (beta <= 1.15) return 6.2 + ((1.15 - beta) / 0.3) * 1.8;
  if (beta <= 1.5) return 3.0 + ((1.5 - beta) / 0.35) * 3.2;
  return Math.max(0, 3.0 - ((beta - 1.5) / 1.0) * 3.0);
}

function scoreVolatilityValue(vol: number): number {
  if (vol <= 18) return 8.0;
  if (vol <= 28) return 5.5 + ((28 - vol) / 10) * 2.5;
  if (vol <= 45) return 2.0 + ((45 - vol) / 17) * 3.5;
  return Math.max(0, 2.0 - ((vol - 45) / 25) * 2.0);
}

function scoreStopLossAndRR(
  metrics: NormalizedMetrics,
  tradeParams: NormalizedTradeParams
): number {
  const rr = tradeParams.rrRatio;
  const slPct = tradeParams.stopLossPct * 100;

  let rrScore: number;
  if (rr >= 3.0) rrScore = 5.5;
  else if (rr >= 2.0) rrScore = 4.6 + ((rr - 2.0) / 1.0) * 0.9;
  else if (rr >= 1.5) rrScore = 3.5 + ((rr - 1.5) / 0.5) * 1.1;
  else if (rr >= 1.0) rrScore = 1.8 + ((rr - 1.0) / 0.5) * 1.7;
  else rrScore = Math.max(0, rr * 1.8);

  let slDisciplineScore: number;
  if (slPct > 0 && slPct <= 8) slDisciplineScore = 2.5;
  else if (slPct <= 12) slDisciplineScore = 1.8;
  else if (slPct <= 15) slDisciplineScore = 1.0;
  else slDisciplineScore = 0.2;

  let combined = rrScore + slDisciplineScore;

  if (!metrics.hasMissingDe && (metrics.debtToEquity > 2.0 || metrics.debtToEquity < 0)) {
    combined = Math.min(combined, 2.5);
  } else if (!metrics.hasMissingDe && metrics.debtToEquity > 1.5) {
    combined = Math.min(combined, 4.0);
  }

  if (!metrics.hasMissingRoe && metrics.roe < 0) {
    combined = Math.min(combined, 3.0);
  }

  if (tradeParams.hasExplicitPlan && tradeParams.wholeShares <= 0) {
    combined = Math.min(combined, 2.0);
  }

  return combined;
}

export function scoreDownsideRiskPillar(
  metrics: NormalizedMetrics,
  tradeParams: NormalizedTradeParams
): PillarScore {
  const ddScore = metrics.drawdown52W == null ? null : scoreDrawdown52W(metrics.drawdown52W);

  let volScore: number | null = null;
  let volLabel: string | undefined;
  if (metrics.beta != null) {
    volScore = scoreBetaValue(metrics.beta);
    volLabel = `Beta: ${metrics.beta.toFixed(2)}`;
  } else if (metrics.volatility != null) {
    volScore = scoreVolatilityValue(metrics.volatility);
    volLabel = `Volatility: ${metrics.volatility.toFixed(1)}%`;
  }

  const slRrScore = scoreStopLossAndRR(metrics, tradeParams);

  const { score, metricsUsed } = aggregateWeightedPillar(
    [
      {
        weight: 9,
        score: ddScore,
        label: ddScore != null && metrics.drawdown52W != null ? `52W Drawdown: -${metrics.drawdown52W.toFixed(1)}%` : undefined,
      },
      {
        weight: 8,
        score: volScore,
        label: volLabel,
      },
      {
        weight: 8,
        score: slRrScore,
        label: `R:R 1:${tradeParams.rrRatio.toFixed(1)} · ${(tradeParams.stopLossPct * 100).toFixed(1)}% SL`,
      },
    ],
    25,
    12.5
  );

  const summary =
    score >= 18
      ? 'Well-contained downside volatility with favorable risk-reward asymmetry.'
      : score >= 12
      ? 'Moderate volatility; enforce planned stop-loss discipline.'
      : 'Elevated drawdown risk, high beta, or unhedged leverage exposure.';

  return {
    id: 'downsideRisk',
    masterId: 'jones',
    name: 'Downside Risk',
    score,
    maxScore: 25,
    normalizedScore: Math.round((score / 25) * 100),
    summary,
    metricsUsed,
  };
}

export function evaluateFourPillarScore(
  stock: StockInput,
  riskPlan?: RiskPlanResult,
  activeMasterIds: MasterId[] = ['graham', 'buffett', 'munger', 'jones']
): {
  metrics: NormalizedMetrics;
  tradeParams: NormalizedTradeParams;
  pillarBreakdown: PillarBreakdown;
  masterScores: Record<MasterId, number>;
  jonesResult: JonesScoreResult;
} {
  const metrics = normalizeMetrics(stock);
  const tradeParams = normalizeTradeParams(stock, riskPlan, metrics);

  const valuation = scoreValuationPillar(metrics);
  const businessQuality = scoreBusinessQualityPillar(metrics);
  const debtSolvency = scoreDebtSolvencyPillar(metrics);
  const downsideRisk = scoreDownsideRiskPillar(metrics, tradeParams);

  const safeActive =
    activeMasterIds.length > 0
      ? activeMasterIds
      : (['graham', 'buffett', 'munger', 'jones'] as MasterId[]);

  const pillarMap: Record<MasterId, PillarScore> = {
    graham: valuation,
    buffett: businessQuality,
    munger: debtSolvency,
    jones: downsideRisk,
  };

  let activeSum = 0;
  for (const id of safeActive) {
    activeSum += pillarMap[id].score;
  }

  const totalScore =
    safeActive.length === 4
      ? Math.min(100, Math.max(0, activeSum))
      : Math.min(100, Math.max(0, Math.round((activeSum / (safeActive.length * 25)) * 100)));

  const isExtremeLeverage = !metrics.hasMissingDe && (metrics.debtToEquity > 2.0 || metrics.debtToEquity < 0);
  const isNegativeRoe = !metrics.hasMissingRoe && metrics.roe < 0;
  const isInsufficientBudget = tradeParams.hasExplicitPlan && tradeParams.wholeShares <= 0;
  const isBlocked =
    totalScore < 40 || isExtremeLeverage || isNegativeRoe || isInsufficientBudget;

  const verdict: PillarBreakdown['verdict'] = isBlocked
    ? 'BLOCKED'
    : totalScore >= 55
    ? 'APPROVED'
    : 'CONDITIONAL_APPROVAL';

  const jonesVerdict: JonesScoreResult['verdict'] = isBlocked ? 'VETOED' : 'APPROVED';

  const pillarBreakdown: PillarBreakdown = {
    valuation,
    businessQuality,
    debtSolvency,
    downsideRisk,
    totalScore,
    verdict,
  };

  const masterScores: Record<MasterId, number> = {
    graham: valuation.normalizedScore,
    buffett: businessQuality.normalizedScore,
    munger: debtSolvency.normalizedScore,
    jones: downsideRisk.normalizedScore,
  };

  const jonesResult: JonesScoreResult = {
    score: downsideRisk.normalizedScore,
    pillarScore: downsideRisk.score,
    verdict: jonesVerdict,
    rupeeDrawdown: tradeParams.rupeeDrawdown,
    drawdownPct: tradeParams.drawdownPct,
    maxAllowableDrawdown: Number((tradeParams.budget * tradeParams.stopLossPct).toFixed(2)),
  };

  return {
    metrics,
    tradeParams,
    pillarBreakdown,
    masterScores,
    jonesResult,
  };
}
