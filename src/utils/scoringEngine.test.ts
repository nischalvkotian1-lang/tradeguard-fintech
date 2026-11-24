import { describe, it, expect } from 'vitest';
import {
  normalizePercentage,
  normalizeDebtToEquity,
  normalizeMetrics,
  evaluateFourPillarScore,
  StockInput,
} from './scoringEngine';
import {
  calculateCommitteeSynthesis,
  normalizeMetrics as simNormalizeMetrics,
  normalizeTradeParams as simNormalizeTradeParams,
} from '../services/debateSimulator';
import { calculateRiskPlan } from './riskEngine';
import { evaluateGrahamMetrics } from '../agents/benjaminGraham';
import { evaluateBuffettMetrics } from '../agents/warrenBuffett';
import { evaluateMungerMetrics } from '../agents/charlieMunger';
import { evaluateJonesMetrics } from '../agents/paulTudorJones';

describe('TradeGuard 4-Pillar Stock Scoring Engine', () => {
  describe('1. Unit Normalization (Decimal vs Whole-Number Percentages)', () => {
    it('normalizes decimal and whole-number percentages identically', () => {
      expect(normalizePercentage(0.25)).toBe(25);
      expect(normalizePercentage(25)).toBe(25);
      expect(normalizePercentage(0.36)).toBe(36);
      expect(normalizePercentage(36)).toBe(36);
      expect(normalizePercentage(0.025)).toBe(2.5);
      expect(normalizePercentage(2.5)).toBe(2.5);
      expect(normalizePercentage(-0.15)).toBe(-15);
      expect(normalizePercentage(-15)).toBe(-15);
      expect(normalizePercentage('22.5%')).toBe(22.5);
      expect(normalizePercentage(0)).toBe(0);
      expect(normalizePercentage(null)).toBeNull();
      expect(normalizePercentage(undefined)).toBeNull();
      expect(normalizePercentage(NaN)).toBeNull();
    });

    it('normalizes Debt-to-Equity from ratio and Yahoo percentage formats', () => {
      expect(normalizeDebtToEquity(0.05)).toBe(0.05);
      expect(normalizeDebtToEquity(1.25)).toBe(1.25);
      expect(normalizeDebtToEquity(150)).toBe(1.5);
      expect(normalizeDebtToEquity(-0.5)).toBe(-1);
      expect(normalizeDebtToEquity(null)).toBeNull();
    });

    it('produces identical 4-pillar scores whether percentages are decimal or whole numbers', () => {
      const decimalStock: StockInput = {
        symbol: 'CUSTOM_BLUECHIP',
        currentPrice: 2000,
        peRatio: 22,
        pbRatio: 8.5,
        pegRatio: 1.4,
        returnOnEquity: 0.32,
        roce: 0.38,
        operatingMargins: 0.24,
        revenueGrowth: 0.14,
        earningsGrowth: 0.16,
        dividendYield: 0.02,
        debtToEquity: 0.08,
        interestCoverage: 30,
        currentRatio: 2.1,
        drawdown52W: 0.08,
        beta: 0.82,
      };

      const wholeStock: StockInput = {
        symbol: 'CUSTOM_BLUECHIP',
        currentPrice: 2000,
        pe: 22,
        pb: 8.5,
        peg: 1.4,
        roe: 32,
        roce: 38,
        operatingMargin: 24,
        revenueGrowth: 14,
        profitGrowth: 16,
        dividendYield: 2,
        debtToEquity: 0.08,
        interestCoverage: 30,
        currentRatio: 2.1,
        drawdown52W: 8,
        beta: 0.82,
      };

      const riskPlan = calculateRiskPlan(2000, 100000, 'Medium');
      const resDec = evaluateFourPillarScore(decimalStock, riskPlan);
      const resWhole = evaluateFourPillarScore(wholeStock, riskPlan);

      expect(resDec.pillarBreakdown.valuation.score).toBe(resWhole.pillarBreakdown.valuation.score);
      expect(resDec.pillarBreakdown.businessQuality.score).toBe(resWhole.pillarBreakdown.businessQuality.score);
      expect(resDec.pillarBreakdown.debtSolvency.score).toBe(resWhole.pillarBreakdown.debtSolvency.score);
      expect(resDec.pillarBreakdown.downsideRisk.score).toBe(resWhole.pillarBreakdown.downsideRisk.score);
      expect(resDec.pillarBreakdown.totalScore).toBe(resWhole.pillarBreakdown.totalScore);
      expect(resDec.pillarBreakdown.totalScore).toBeGreaterThanOrEqual(80);
    });
  });

  describe('2. Missing / Null Field Handling & API Property Aliases', () => {
    it('redistributes pillar weights gracefully without returning 0 or NaN when optional fields are null', () => {
      const sparseBlueChip: StockInput = {
        symbol: 'SPARSECO',
        currentPrice: 1500,
        trailingPE: 20,
        priceToBook: 9.0,
        returnOnEquity: 0.25,
        roce: null,
        operatingMargins: 0.21,
        revenueGrowth: null,
        earningsGrowth: null,
        dividendYield: null,
        pegRatio: null,
        debtToEquity: 0.1,
        interestCoverage: null,
        currentRatio: null,
        fiftyTwoWeekHigh: 1650,
        beta: null,
      };

      const riskPlan = calculateRiskPlan(1500, 100000, 'Medium');
      const result = evaluateFourPillarScore(sparseBlueChip, riskPlan);
      const { valuation, businessQuality, debtSolvency, downsideRisk, totalScore } =
        result.pillarBreakdown;

      expect(Number.isNaN(totalScore)).toBe(false);
      expect(valuation.score).toBeGreaterThanOrEqual(18);
      expect(businessQuality.score).toBe(25);
      expect(debtSolvency.score).toBe(25);
      expect(downsideRisk.score).toBeGreaterThanOrEqual(18);
      expect(downsideRisk.score).toBeLessThanOrEqual(24);
      expect(totalScore).toBe(valuation.score + businessQuality.score + debtSolvency.score + downsideRisk.score);
      expect(totalScore).toBeGreaterThanOrEqual(80);
    });

    it('uses neutral fallback when all fields in a pillar are missing', () => {
      const emptyStock: StockInput = {
        symbol: 'EMPTYCO',
        currentPrice: 500,
        peRatio: null,
        pbRatio: null,
        roe: null,
        roce: null,
        operatingMargin: null,
        debtToEquity: null,
        interestCoverage: null,
        currentRatio: null,
        beta: null,
        drawdown52W: null,
      };

      const result = evaluateFourPillarScore(emptyStock);
      expect(Number.isNaN(result.pillarBreakdown.totalScore)).toBe(false);
      expect(result.pillarBreakdown.valuation.score).toBeGreaterThan(0);
      expect(result.pillarBreakdown.businessQuality.score).toBeGreaterThan(0);
      expect(result.pillarBreakdown.debtSolvency.score).toBeGreaterThan(0);
      expect(result.pillarBreakdown.downsideRisk.score).toBeGreaterThan(0);
    });

    it('derives 52-week drawdown from fiftyTwoWeekHigh and currentPrice', () => {
      const normalized = normalizeMetrics({
        symbol: 'HIGHCHECK',
        currentPrice: 900,
        fiftyTwoWeekHigh: 1000,
      });
      expect(normalized.drawdown52W).toBe(10);
    });
  });

  describe('3. Indian NSE Calibration & Verification Benchmarks', () => {
    it('scores strong blue-chips like TCS and COALINDIA between 80 and 95/100 (APPROVED)', () => {
      const tcsContext: StockInput = {
        symbol: 'TCS',
        companyName: 'Tata Consultancy Services Ltd',
        currentPrice: 3850,
        marketCap: 14000000000000,
        netIncome: 500000000000,
        totalDebt: 80000000000,
        totalEquity: 1000000000000,
        debtToEquity: 0.05,
        institutionalOwnershipPct: 55,
      };
      const tcsPlan = calculateRiskPlan(3850, 100000, 'Medium');
      const tcsResult = evaluateFourPillarScore(tcsContext, tcsPlan);

      expect(tcsResult.pillarBreakdown.totalScore).toBeGreaterThanOrEqual(80);
      expect(tcsResult.pillarBreakdown.totalScore).toBeLessThanOrEqual(95);
      expect(tcsResult.pillarBreakdown.verdict).toBe('APPROVED');
      expect(tcsResult.jonesResult.verdict).toBe('APPROVED');
      expect(tcsResult.pillarBreakdown.valuation.score).toBeGreaterThanOrEqual(15);
      expect(tcsResult.pillarBreakdown.businessQuality.score).toBeGreaterThanOrEqual(22);
      expect(tcsResult.pillarBreakdown.debtSolvency.score).toBeGreaterThanOrEqual(22);
      expect(tcsResult.pillarBreakdown.downsideRisk.score).toBeGreaterThanOrEqual(18);
      expect(tcsResult.pillarBreakdown.downsideRisk.score).toBeLessThanOrEqual(24);

      const coalIndiaContext: StockInput = {
        symbol: 'COALINDIA',
        companyName: 'Coal India Ltd',
        currentPrice: 450,
        marketCap: 2800000000000,
        netIncome: 330000000000,
        totalDebt: 90000000000,
        totalEquity: 750000000000,
        debtToEquity: 0.12,
        institutionalOwnershipPct: 50,
      };
      const coalPlan = calculateRiskPlan(450, 100000, 'Medium');
      const coalResult = evaluateFourPillarScore(coalIndiaContext, coalPlan);

      expect(coalResult.pillarBreakdown.totalScore).toBeGreaterThanOrEqual(80);
      expect(coalResult.pillarBreakdown.totalScore).toBeLessThanOrEqual(95);
      expect(coalResult.pillarBreakdown.verdict).toBe('APPROVED');
    });

    it('does not zero out asset-light IT/FMCG stocks for high P/B ratios', () => {
      const assetLightIt: StockInput = {
        symbol: 'ASSETLIGHT',
        currentPrice: 4000,
        peRatio: 28,
        pbRatio: 16.5,
        pegRatio: 1.9,
        roe: 0.45,
        roce: 0.55,
        operatingMargin: 0.24,
        revenueGrowth: 0.1,
        profitGrowth: 0.12,
        dividendYield: 0.02,
        debtToEquity: 0.04,
        interestCoverage: 40,
        currentRatio: 2.2,
        drawdown52W: 0.08,
        beta: 0.8,
      };

      const plan = calculateRiskPlan(4000, 100000, 'Medium');
      const result = evaluateFourPillarScore(assetLightIt, plan);
      expect(result.pillarBreakdown.valuation.score).toBeGreaterThanOrEqual(15);
      expect(result.pillarBreakdown.totalScore).toBeGreaterThanOrEqual(80);
    });

    it('scores moderately valued / average NSE stocks between 55 and 75/100', () => {
      const relianceContext: StockInput = {
        symbol: 'RELIANCE',
        companyName: 'Reliance Industries Ltd',
        currentPrice: 2450,
        marketCap: 19000000000000,
        netIncome: 760000000000,
        totalDebt: 3200000000000,
        totalEquity: 7800000000000,
        debtToEquity: 0.41,
      };
      const relPlan = calculateRiskPlan(2450, 100000, 'Medium');
      const relResult = evaluateFourPillarScore(relianceContext, relPlan);

      expect(relResult.pillarBreakdown.totalScore).toBeGreaterThanOrEqual(55);
      expect(relResult.pillarBreakdown.totalScore).toBeLessThanOrEqual(75);
      expect(relResult.pillarBreakdown.verdict).toBe('APPROVED');

      const avgMidCap: StockInput = {
        symbol: 'AVGMIDCAP',
        currentPrice: 800,
        peRatio: 32,
        pbRatio: 3.5,
        pegRatio: 2.7,
        roe: 13.5,
        roce: 13.0,
        operatingMargin: 12.0,
        revenueGrowth: 8.0,
        profitGrowth: 8.0,
        dividendYield: 0.6,
        debtToEquity: 0.8,
        interestCoverage: 3.2,
        currentRatio: 1.15,
        drawdown52W: 22,
        beta: 1.25,
      };
      const midPlan = calculateRiskPlan(800, 100000, 'Medium');
      const midResult = evaluateFourPillarScore(avgMidCap, midPlan);

      expect(midResult.pillarBreakdown.totalScore).toBeGreaterThanOrEqual(55);
      expect(midResult.pillarBreakdown.totalScore).toBeLessThanOrEqual(75);
    });

    it('scores high-debt, negative-ROE, and over-leveraged stocks below 40/100 (BLOCKED)', () => {
      const highDebtStock: StockInput = {
        symbol: 'HIGHDEBT',
        currentPrice: 120,
        peRatio: 65,
        pbRatio: 4.5,
        pegRatio: 5.0,
        roe: 5,
        roce: 4,
        operatingMargin: 4,
        revenueGrowth: 1,
        profitGrowth: -12,
        dividendYield: 0,
        debtToEquity: 2.4,
        interestCoverage: 1.0,
        currentRatio: 0.75,
        drawdown52W: 48,
        beta: 1.9,
      };
      const highDebtPlan = calculateRiskPlan(120, 100000, 'Medium');
      const highDebtResult = evaluateFourPillarScore(highDebtStock, highDebtPlan);

      expect(highDebtResult.pillarBreakdown.totalScore).toBeLessThan(40);
      expect(highDebtResult.pillarBreakdown.verdict).toBe('BLOCKED');
      expect(highDebtResult.jonesResult.verdict).toBe('VETOED');

      const negativeRoeStock: StockInput = {
        symbol: 'LOSSMAKER',
        currentPrice: 200,
        netIncome: -500000000,
        peRatio: -10,
        roe: -0.15,
        roce: -0.08,
        operatingMargin: -0.05,
        revenueGrowth: -0.12,
        profitGrowth: -0.25,
        dividendYield: 0,
        debtToEquity: 1.2,
        interestCoverage: 0.8,
        currentRatio: 0.85,
        drawdown52W: 52,
        beta: 1.85,
      };
      const negRoePlan = calculateRiskPlan(200, 100000, 'Medium');
      const negRoeResult = evaluateFourPillarScore(negativeRoeStock, negRoePlan);

      expect(negRoeResult.pillarBreakdown.totalScore).toBeLessThan(40);
      expect(negRoeResult.pillarBreakdown.verdict).toBe('BLOCKED');
      expect(negRoeResult.jonesResult.verdict).toBe('VETOED');

      const overLeveragedValueTrap: StockInput = {
        symbol: 'LEVERTRAP',
        currentPrice: 300,
        peRatio: 14,
        roe: 14,
        roce: 9,
        operatingMargin: 7,
        revenueGrowth: 2,
        profitGrowth: -5,
        dividendYield: 0,
        debtToEquity: 2.8,
        interestCoverage: 1.1,
        currentRatio: 0.7,
        drawdown52W: 42,
        beta: 1.75,
      };
      const trapPlan = calculateRiskPlan(300, 100000, 'Medium');
      const trapResult = evaluateFourPillarScore(overLeveragedValueTrap, trapPlan);

      expect(trapResult.pillarBreakdown.totalScore).toBeLessThan(40);
      expect(trapResult.pillarBreakdown.verdict).toBe('BLOCKED');
    });

    it('penalizes speculative high-beta stocks on Downside Risk vs stable large-caps', () => {
      const stableLargeCap: StockInput = {
        symbol: 'STABLECAP',
        currentPrice: 1000,
        drawdown52W: 8,
        beta: 0.78,
        debtToEquity: 0.1,
      };
      const speculativeSmallCap: StockInput = {
        symbol: 'SPECSTOCK',
        currentPrice: 1000,
        drawdown52W: 46,
        beta: 2.1,
        debtToEquity: 1.6,
      };
      const plan = calculateRiskPlan(1000, 100000, 'Medium');
      const stableRisk = evaluateFourPillarScore(stableLargeCap, plan).pillarBreakdown.downsideRisk.score;
      const specRisk = evaluateFourPillarScore(speculativeSmallCap, plan).pillarBreakdown.downsideRisk.score;

      expect(stableRisk).toBeGreaterThanOrEqual(18);
      expect(stableRisk).toBeLessThanOrEqual(24);
      expect(specRisk).toBeLessThan(10);
    });
  });

  describe('4. Per-Pillar Breakdown & Simulator/Agent Synchronization', () => {
    it('exposes exact x/25 per-pillar breakdown in calculateCommitteeSynthesis', () => {
      const tcsStock = {
        symbol: 'TCS',
        companyName: 'Tata Consultancy Services Ltd',
        currentPrice: 3850,
        marketCap: 14000000000000,
        netIncome: 500000000000,
        totalDebt: 80000000000,
        totalEquity: 1000000000000,
        debtToEquity: 0.05,
        institutionalOwnershipPct: 55,
        source: 'Test',
      };
      const riskPlan = calculateRiskPlan(3850, 100000, 'Medium');
      const norm = simNormalizeMetrics(tcsStock);
      const trade = simNormalizeTradeParams(tcsStock, riskPlan, norm);
      const synth = calculateCommitteeSynthesis(norm, trade);

      expect(synth.pillarScores).toBeDefined();
      expect(synth.pillarBreakdown).toBeDefined();
      const { valuation, businessQuality, debtSolvency, downsideRisk } = synth.pillarScores!;
      expect(valuation).toBeGreaterThanOrEqual(0);
      expect(valuation).toBeLessThanOrEqual(25);
      expect(businessQuality).toBeGreaterThanOrEqual(0);
      expect(businessQuality).toBeLessThanOrEqual(25);
      expect(debtSolvency).toBeGreaterThanOrEqual(0);
      expect(debtSolvency).toBeLessThanOrEqual(25);
      expect(downsideRisk).toBeGreaterThanOrEqual(0);
      expect(downsideRisk).toBeLessThanOrEqual(25);
      expect(synth.committeeScore).toBe(valuation + businessQuality + debtSolvency + downsideRisk);
      expect(synth.committeeScore).toBeGreaterThanOrEqual(80);
      expect(synth.committeeScore).toBeLessThanOrEqual(95);
    });

    it('synchronizes individual agent evaluators with pillar scores and decimal normalization', () => {
      const baseMetrics = {
        symbol: 'TCS',
        companyName: 'Tata Consultancy Services Ltd',
        currentPrice: 3850,
        pe: 27.5,
        pb: 12.5,
        eps: 140,
        bookValue: 308,
        currentRatio: 2.3,
        debtToEquity: 0.05,
        dividendYield: 0.018,
        marketCap: 14000000000000,
        sector: 'Information Technology',
        roe: 0.48,
        roce: 0.58,
        operatingMargin: 0.245,
        interestCoverage: 45,
        beta: 0.78,
        drawdown52W: 0.09,
      };

      const gRes = evaluateGrahamMetrics(baseMetrics);
      const bRes = evaluateBuffettMetrics(baseMetrics);
      const mRes = evaluateMungerMetrics(baseMetrics);
      const jRes = evaluateJonesMetrics(baseMetrics, {
        budget: 100000,
        currentPrice: 3850,
        recommendedShares: 25,
        stopLossPrice: 3619,
        stopLossPct: 0.06,
        targetPrice: 4312,
        capitalAllocated: 96250,
        unallocatedBuffer: 3750,
        maxPlannedLoss: 5775,
      });

      expect(gRes.pillarScore).toBeGreaterThanOrEqual(15);
      expect(bRes.pillarScore).toBeGreaterThanOrEqual(22);
      expect(mRes.pillarScore).toBeGreaterThanOrEqual(22);
      expect(jRes.pillarScore).toBeGreaterThanOrEqual(18);
      expect(jRes.verdict).toBe('APPROVED');
      expect(gRes.pillarScore + bRes.pillarScore + mRes.pillarScore + jRes.pillarScore).toBeGreaterThanOrEqual(80);
    });
  });
});
