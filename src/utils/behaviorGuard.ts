export type BehaviorGuardStatus = 'CLEAR' | 'WARNING' | 'CIRCUIT_BREAKER_ACTIVE';

export type BehaviorTriggerType = 'FOMO' | 'REVENGE';

export type BehaviorTriggerSeverity = 'HIGH' | 'CRITICAL';

export interface BehaviorTrigger {
  id: string;
  type: BehaviorTriggerType;
  title: string;
  reason: string;
  severity: BehaviorTriggerSeverity;
}

export interface BehaviorGuardInput {
  currentPrice: number;
  week52High: number;
  peRatio: number;
  intradayChangePercent: number;
  riskPercentOfCapital: number;
  recentLossStreak: number;
  baseRecommendedShares: number;
  baseCapitalAllocated: number;
}

export interface BehaviorGuardResult {
  status: BehaviorGuardStatus;
  isFomoTriggered: boolean;
  isRevengeTriggered: boolean;
  activeTriggers: BehaviorTrigger[];
  throttledShares: number;
  throttledCapital: number;
  coolingOffSeconds: number;
}

function safeFinite(val: number, fallback = 0): number {
  return Number.isFinite(val) ? val : fallback;
}

export function evaluateBehavioralRisk(input: BehaviorGuardInput): BehaviorGuardResult {
  const currentPrice = Math.max(0, safeFinite(input.currentPrice));
  const week52High = Math.max(0, safeFinite(input.week52High));
  const peRatio = safeFinite(input.peRatio);
  const intradayChangePercent = safeFinite(input.intradayChangePercent);
  const riskPercentOfCapital = Math.max(0, safeFinite(input.riskPercentOfCapital));
  const recentLossStreak = Math.max(0, Math.floor(safeFinite(input.recentLossStreak)));
  const baseRecommendedShares = Math.max(0, Math.floor(safeFinite(input.baseRecommendedShares)));
  const baseCapitalAllocated = Math.max(0, safeFinite(input.baseCapitalAllocated));

  const activeTriggers: BehaviorTrigger[] = [];

  const isFomoSpike = intradayChangePercent > 8;
  if (isFomoSpike) {
    activeTriggers.push({
      id: 'fomo-spike',
      type: 'FOMO',
      title: 'FOMO SPIKE DETECTED',
      reason: `Stock is up +${intradayChangePercent.toFixed(1)}% intraday (> +8% surge). Chasing vertical breakouts increases mean-reversion drawdown risk.`,
      severity: 'CRITICAL',
    });
  }

  const isPeakStretched =
    currentPrice > 0 &&
    week52High > 0 &&
    currentPrice >= week52High * 0.96 &&
    peRatio > 40;
  if (isPeakStretched) {
    const pctFromHigh = (((week52High - currentPrice) / week52High) * 100).toFixed(1);
    activeTriggers.push({
      id: 'fomo-52w-pe',
      type: 'FOMO',
      title: '52W HIGH + STRETCHED P/E',
      reason: `Price sits within ${Math.max(0, Number(pctFromHigh)).toFixed(1)}% of its 52-week high (₹${week52High.toFixed(0)}) at an expensive ${peRatio.toFixed(1)}x P/E (> 40x).`,
      severity: 'HIGH',
    });
  }

  const isLossStreak = recentLossStreak >= 2;
  if (isLossStreak) {
    activeTriggers.push({
      id: 'revenge-streak',
      type: 'REVENGE',
      title: 'REVENGE TRADE RISK',
      reason: `You logged ${recentLossStreak} consecutive losing trades. Entering full size after back-to-back losses elevates emotional over-trading risk.`,
      severity: 'CRITICAL',
    });
  }

  const isRiskExcessive = riskPercentOfCapital > 2;
  if (isRiskExcessive) {
    activeTriggers.push({
      id: 'revenge-capital-risk',
      type: 'REVENGE',
      title: 'CAPITAL RISK > 2%',
      reason: `Stop-loss exposure puts ${riskPercentOfCapital.toFixed(2)}% of total trade capital at risk (> 2% threshold). Position size is throttled by 50% for protection.`,
      severity: 'HIGH',
    });
  }

  const isFomoTriggered = isFomoSpike || isPeakStretched;
  const isRevengeTriggered = isLossStreak || isRiskExcessive;
  const isCircuitBreakerActive = isFomoTriggered || isRevengeTriggered;

  const status: BehaviorGuardStatus = isCircuitBreakerActive ? 'CIRCUIT_BREAKER_ACTIVE' : 'CLEAR';
  const throttledShares = isCircuitBreakerActive
    ? Math.floor(baseRecommendedShares / 2)
    : baseRecommendedShares;
  const throttledCapital = isCircuitBreakerActive
    ? Number((throttledShares * currentPrice).toFixed(2))
    : baseCapitalAllocated > 0
    ? Number(baseCapitalAllocated.toFixed(2))
    : Number((throttledShares * currentPrice).toFixed(2));

  return {
    status,
    isFomoTriggered,
    isRevengeTriggered,
    activeTriggers,
    throttledShares,
    throttledCapital,
    coolingOffSeconds: isCircuitBreakerActive ? 15 : 0,
  };
}
