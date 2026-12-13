import { describe, it, expect } from 'vitest';
import { analyzePortfolioStress } from './portfolioStressTest';
import { NSE_STOCKS } from '../data/nseStocks';

describe('TradeGuard PortfolioStressTest Engine', () => {
  it('detects > 40% single-sector concentration and assigns FRAGILE score to Hidden Banking Trap', () => {
    const result = analyzePortfolioStress(
      [
        { symbol: 'HDFCBANK', allocation: 60000 },
        { symbol: 'ICICIBANK', allocation: 50000 },
        { symbol: 'SBIN', allocation: 50000 },
        { symbol: 'BAJFINANCE', allocation: 40000 },
      ],
      NSE_STOCKS,
      -10
    );

    expect(result.totalPortfolioValue).toBe(200000);
    expect(result.sectorExposures[0].sector).toBe('Banking');
    expect(result.sectorExposures[0].weightPercent).toBe(100);
    expect(result.sectorExposures[0].isOverConcentrated).toBe(true);
    expect(result.diversificationGrade).toBe('FRAGILE');
    expect(result.diversificationScore).toBeLessThan(50);
    expect(result.concentrationWarnings.some((w) => w.includes('Banking'))).toBe(true);
    expect(result.rebalancingTips.some((t) => t.includes('Trim Banking'))).toBe(true);
  });

  it('flags single-sector > 40% concentration in a 3-sector skewed portfolio as FRAGILE', () => {
    const result = analyzePortfolioStress(
      [
        { symbol: 'HDFCBANK', allocation: 70000 },
        { symbol: 'SBIN', allocation: 70000 },
        { symbol: 'TCS', allocation: 30000 },
        { symbol: 'SUNPHARMA', allocation: 30000 },
      ],
      NSE_STOCKS,
      -10
    );

    expect(result.sectorExposures[0].sector).toBe('Banking');
    expect(result.sectorExposures[0].weightPercent).toBe(70);
    expect(result.sectorExposures[0].isOverConcentrated).toBe(true);
    expect(result.diversificationGrade).toBe('FRAGILE');
    expect(result.diversificationScore).toBeLessThan(50);
  });

  it('scores a well-diversified multi-sector portfolio as STRONG (>= 75)', () => {
    const result = analyzePortfolioStress(
      [
        { symbol: 'ITC', allocation: 40000 },
        { symbol: 'SUNPHARMA', allocation: 40000 },
        { symbol: 'TCS', allocation: 40000 },
        { symbol: 'RELIANCE', allocation: 40000 },
        { symbol: 'HDFCBANK', allocation: 40000 },
      ],
      NSE_STOCKS,
      -10
    );

    expect(result.totalPortfolioValue).toBe(200000);
    expect(result.diversificationGrade).toBe('STRONG');
    expect(result.diversificationScore).toBeGreaterThanOrEqual(75);
    expect(result.concentrationWarnings).toHaveLength(0);
    expect(result.sectorExposures.every((s) => !s.isOverConcentrated)).toBe(true);
  });

  it('computes exact weighted beta and rupee drawdowns across -5%, -10%, and -20% crash scenarios', () => {
    const holdings = [
      { symbol: 'HINDUNILVR', allocation: 100000 },
      { symbol: 'SUZLON', allocation: 100000 },
    ];

    const betaHul = NSE_STOCKS.find((s) => s.displaySymbol === 'HINDUNILVR')!.beta;
    const betaSuzlon = NSE_STOCKS.find((s) => s.displaySymbol === 'SUZLON')!.beta;
    const expectedWeightedBeta = Number(((betaHul + betaSuzlon) / 2).toFixed(2));

    const res5 = analyzePortfolioStress(holdings, NSE_STOCKS, -5);
    expect(res5.weightedBeta).toBe(expectedWeightedBeta);
    expect(res5.totalRupeeDrawdown).toBe(
      Math.round(100000 * ((5 * betaHul) / 100)) + Math.round(100000 * ((5 * betaSuzlon) / 100))
    );

    const res10 = analyzePortfolioStress(holdings, NSE_STOCKS, -10);
    expect(res10.totalRupeeDrawdown).toBe(
      Math.round(100000 * ((10 * betaHul) / 100)) + Math.round(100000 * ((10 * betaSuzlon) / 100))
    );

    const res20 = analyzePortfolioStress(holdings, NSE_STOCKS, -20);
    expect(res20.totalRupeeDrawdown).toBe(
      Math.round(100000 * ((20 * betaHul) / 100)) + Math.round(100000 * ((20 * betaSuzlon) / 100))
    );
    expect(res20.holdingImpacts[0].symbol).toBe('SUZLON');
    expect(res20.postCrashPortfolioValue).toBe(200000 - res20.totalRupeeDrawdown);
  });

  it('computes exact loss asymmetry recovery gain math (20% loss requires 25% gain)', () => {
    const customStocks = [
      {
        symbol: 'UNIT1.NS',
        displaySymbol: 'UNIT1',
        name: 'Unit Stock 1',
        sector: 'IT',
        exchange: 'NSE' as const,
        price: 100,
        peRatio: 20,
        intradayChangePercent: 0,
        week52High: 120,
        beta: 1.0,
      },
      {
        symbol: 'UNIT2.NS',
        displaySymbol: 'UNIT2',
        name: 'Unit Stock 2',
        sector: 'FMCG',
        exchange: 'NSE' as const,
        price: 100,
        peRatio: 20,
        intradayChangePercent: 0,
        week52High: 120,
        beta: 1.0,
      },
      {
        symbol: 'UNIT3.NS',
        displaySymbol: 'UNIT3',
        name: 'Unit Stock 3',
        sector: 'Pharma',
        exchange: 'NSE' as const,
        price: 100,
        peRatio: 20,
        intradayChangePercent: 0,
        week52High: 120,
        beta: 1.0,
      },
    ];

    const res20 = analyzePortfolioStress(
      [
        { symbol: 'UNIT1', allocation: 40000 },
        { symbol: 'UNIT2', allocation: 30000 },
        { symbol: 'UNIT3', allocation: 30000 },
      ],
      customStocks,
      -20
    );

    expect(res20.totalDrawdownPercent).toBe(20);
    expect(res20.postCrashPortfolioValue).toBe(80000);
    expect(res20.requiredRecoveryGainPercent).toBe(25);
  });

  it('verifies every NSE_STOCKS record includes clean sector and realistic trailing beta', () => {
    for (const stock of NSE_STOCKS) {
      expect(typeof stock.sector).toBe('string');
      expect(stock.sector.trim().length).toBeGreaterThan(0);
      expect(typeof stock.beta).toBe('number');
      expect(stock.beta).toBeGreaterThanOrEqual(0.55);
      expect(stock.beta).toBeLessThanOrEqual(1.8);
    }
  });
});
