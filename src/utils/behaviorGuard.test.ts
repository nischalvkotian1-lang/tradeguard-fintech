import { describe, it, expect } from 'vitest';
import { evaluateBehavioralRisk } from './behaviorGuard';
import { NSE_STOCKS } from '../data/nseStocks';

describe('TradeGuard BehaviorGuard Circuit Breaker', () => {
  it('returns CLEAR and preserves 100% shares for a disciplined trade with no triggers', () => {
    const res = evaluateBehavioralRisk({
      currentPrice: 3850,
      week52High: 4592,
      peRatio: 27.5,
      intradayChangePercent: 0.6,
      riskPercentOfCapital: 1.8,
      recentLossStreak: 0,
      baseRecommendedShares: 25,
      baseCapitalAllocated: 96250,
    });

    expect(res.status).toBe('CLEAR');
    expect(res.isFomoTriggered).toBe(false);
    expect(res.isRevengeTriggered).toBe(false);
    expect(res.activeTriggers).toHaveLength(0);
    expect(res.throttledShares).toBe(25);
    expect(res.throttledCapital).toBe(96250);
    expect(res.coolingOffSeconds).toBe(0);
  });

  it('triggers FOMO on intraday gain > 8% and halves whole shares cleanly', () => {
    const res = evaluateBehavioralRisk({
      currentPrice: 200,
      week52High: 310,
      peRatio: 22,
      intradayChangePercent: 9.5,
      riskPercentOfCapital: 1.5,
      recentLossStreak: 0,
      baseRecommendedShares: 10,
      baseCapitalAllocated: 2000,
    });

    expect(res.status).toBe('CIRCUIT_BREAKER_ACTIVE');
    expect(res.isFomoTriggered).toBe(true);
    expect(res.isRevengeTriggered).toBe(false);
    expect(res.activeTriggers.some((t) => t.title === 'FOMO SPIKE DETECTED')).toBe(true);
    expect(res.throttledShares).toBe(5);
    expect(res.throttledCapital).toBe(1000);
    expect(res.coolingOffSeconds).toBe(15);
  });

  it('triggers FOMO when price is within 4% of 52-week high and P/E > 40', () => {
    const triggered = evaluateBehavioralRisk({
      currentPrice: 4850,
      week52High: 5010,
      peRatio: 62,
      intradayChangePercent: 2.0,
      riskPercentOfCapital: 1.5,
      recentLossStreak: 0,
      baseRecommendedShares: 20,
      baseCapitalAllocated: 97000,
    });

    expect(triggered.status).toBe('CIRCUIT_BREAKER_ACTIVE');
    expect(triggered.isFomoTriggered).toBe(true);
    expect(triggered.activeTriggers.some((t) => t.title === '52W HIGH + STRETCHED P/E')).toBe(true);
    expect(triggered.throttledShares).toBe(10);

    const notTriggered = evaluateBehavioralRisk({
      currentPrice: 4850,
      week52High: 5010,
      peRatio: 32,
      intradayChangePercent: 2.0,
      riskPercentOfCapital: 1.5,
      recentLossStreak: 0,
      baseRecommendedShares: 20,
      baseCapitalAllocated: 97000,
    });

    expect(notTriggered.status).toBe('CLEAR');
    expect(notTriggered.isFomoTriggered).toBe(false);
  });

  it('triggers Revenge-Trade lock on loss streak >= 2 and on capital risk > 2%', () => {
    const streakRes = evaluateBehavioralRisk({
      currentPrice: 1000,
      week52High: 1200,
      peRatio: 20,
      intradayChangePercent: 1.0,
      riskPercentOfCapital: 1.5,
      recentLossStreak: 2,
      baseRecommendedShares: 50,
      baseCapitalAllocated: 50000,
    });

    expect(streakRes.status).toBe('CIRCUIT_BREAKER_ACTIVE');
    expect(streakRes.isRevengeTriggered).toBe(true);
    expect(streakRes.activeTriggers.some((t) => t.title === 'REVENGE TRADE RISK')).toBe(true);
    expect(streakRes.throttledShares).toBe(25);

    const riskRes = evaluateBehavioralRisk({
      currentPrice: 1000,
      week52High: 1200,
      peRatio: 20,
      intradayChangePercent: 1.0,
      riskPercentOfCapital: 5.8,
      recentLossStreak: 0,
      baseRecommendedShares: 50,
      baseCapitalAllocated: 50000,
    });

    expect(riskRes.status).toBe('CIRCUIT_BREAKER_ACTIVE');
    expect(riskRes.isRevengeTriggered).toBe(true);
    expect(riskRes.activeTriggers.some((t) => t.title === 'CAPITAL RISK > 2%')).toBe(true);
    expect(riskRes.throttledShares).toBe(25);
  });

  it('floors odd share counts strictly to whole shares (e.g., 5 -> 2, 1 -> 0)', () => {
    const oddFive = evaluateBehavioralRisk({
      currentPrice: 1500,
      week52High: 1800,
      peRatio: 25,
      intradayChangePercent: 9.5,
      riskPercentOfCapital: 1.0,
      recentLossStreak: 0,
      baseRecommendedShares: 5,
      baseCapitalAllocated: 7500,
    });

    expect(oddFive.throttledShares).toBe(2);
    expect(Number.isInteger(oddFive.throttledShares)).toBe(true);
    expect(oddFive.throttledCapital).toBe(3000);

    const oddOne = evaluateBehavioralRisk({
      currentPrice: 1500,
      week52High: 1800,
      peRatio: 25,
      intradayChangePercent: 9.5,
      riskPercentOfCapital: 1.0,
      recentLossStreak: 0,
      baseRecommendedShares: 1,
      baseCapitalAllocated: 1500,
    });

    expect(oddOne.throttledShares).toBe(0);
    expect(oddOne.throttledCapital).toBe(0);
  });

  it('verifies all NSE_STOCKS records include numeric intradayChangePercent and week52High with >= 2 spike stocks', () => {
    expect(NSE_STOCKS.length).toBeGreaterThan(20);
    for (const stock of NSE_STOCKS) {
      expect(typeof stock.price).toBe('number');
      expect(typeof stock.peRatio).toBe('number');
      expect(typeof stock.intradayChangePercent).toBe('number');
      expect(typeof stock.week52High).toBe('number');
      expect(stock.week52High).toBeGreaterThan(0);
    }

    const spikeStocks = NSE_STOCKS.filter((s) => s.intradayChangePercent > 8);
    expect(spikeStocks.length).toBeGreaterThanOrEqual(2);
  });
});
