import { StockContext } from '../utils/committeeOrchestrator';
import { RiskPlanResult } from '../utils/riskEngine';
import { MasterId } from '../types/agents';
import {
  NormalizedMetrics,
  NormalizedTradeParams,
  JonesScoreResult,
  PillarScore,
  PillarBreakdown,
  normalizePercentage,
  normalizeDebtToEquity,
  normalizeMetrics,
  normalizeTradeParams,
  scoreValuationPillar,
  scoreBusinessQualityPillar,
  scoreDebtSolvencyPillar,
  scoreDownsideRiskPillar,
  evaluateFourPillarScore,
} from '../utils/scoringEngine';

export type {
  NormalizedMetrics,
  NormalizedTradeParams,
  JonesScoreResult,
  PillarScore,
  PillarBreakdown,
};

export {
  normalizePercentage,
  normalizeDebtToEquity,
  normalizeMetrics,
  normalizeTradeParams,
  scoreValuationPillar,
  scoreBusinessQualityPillar,
  scoreDebtSolvencyPillar,
  scoreDownsideRiskPillar,
  evaluateFourPillarScore,
};

export type DebateMode = 'quick' | 'detailed';

export interface DebateMessage {
  id: string;
  speakerId: 'graham' | 'buffett' | 'munger' | 'jones';
  speakerName: string;
  avatarUrl: string;
  role: string;
  borderColor: string;
  badgeBg: string;
  text: string;
  targetSpeakerName?: string;
  sentiment: 'CHALLENGE' | 'DEFENSE' | 'AGREEMENT' | 'RULING';
  timestamp: string;
  round?: number;
  roundTitle?: string;
  quoteSnippet?: string;
  keyMetrics?: { label: string; value: string }[];
}

export interface CommitteeSynthesis {
  committeeScore: number;
  consensusStance: 'STRONG BUY' | 'CAUTIOUS BUY' | 'NEUTRAL / HOLD' | 'AVOID / HIGH RISK' | 'NEUTRAL' | 'AVOID';
  verdictTitle: string;
  verdictDetails: string;
  keyAgreements: string[];
  keyDissents: string[];
  masterScores?: Record<MasterId, number>;
  pillarBreakdown?: PillarBreakdown;
  pillarScores?: {
    valuation: number;
    businessQuality: number;
    debtSolvency: number;
    downsideRisk: number;
  };
  normalizedMetrics?: NormalizedMetrics;
  normalizedTradeParams?: NormalizedTradeParams;
}

export interface MasterProfile {
  id: MasterId;
  name: string;
  role: string;
  avatarUrl: string;
  borderColor: string;
  badgeBg: string;
}

export const MASTER_PROFILES: Record<MasterId, MasterProfile> = {
  graham: {
    id: 'graham',
    name: 'Benjamin Graham',
    role: 'Value Specialist',
    avatarUrl: '/avatars/graham.png',
    borderColor: 'border-emerald-400',
    badgeBg: 'bg-emerald-500/10 text-emerald-400',
  },
  buffett: {
    id: 'buffett',
    name: 'Warren Buffett',
    role: 'Growth Specialist',
    avatarUrl: '/avatars/buffet.png',
    borderColor: 'border-cyan-400',
    badgeBg: 'bg-cyan-500/10 text-cyan-400',
  },
  munger: {
    id: 'munger',
    name: 'Charlie Munger',
    role: 'Quality Auditor',
    avatarUrl: '/avatars/munger.png',
    borderColor: 'border-blue-400',
    badgeBg: 'bg-blue-500/10 text-blue-400',
  },
  jones: {
    id: 'jones',
    name: 'Paul Tudor Jones',
    role: 'Risk Controller',
    avatarUrl: '/avatars/jones.png',
    borderColor: 'border-rose-400',
    badgeBg: 'bg-rose-500/10 text-rose-400',
  },
};

export interface DebateStreamStatus {
  mode: DebateMode;
  currentTurn: number;
  totalTurns: number;
  round: number;
  totalRounds: number;
  roundTitle: string;
  speakerId: MasterId | null;
  speakerName: string;
  speakerStatus: string;
  elapsedSec: number;
  totalEstSec: number;
  isPaused: boolean;
}

export interface DebateStreamControls {
  pause: () => void;
  resume: () => void;
  fastForward: () => void;
  stop: () => void;
  isPaused: () => boolean;
}

export function formatINR(val: number): string {
  const rounded = Number.isFinite(val) ? val : 0;
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rounded);
}

export function calculateGrahamScore(metrics: NormalizedMetrics): number {
  return scoreValuationPillar(metrics).normalizedScore;
}

export function calculateBuffettScore(metrics: NormalizedMetrics): number {
  return scoreBusinessQualityPillar(metrics).normalizedScore;
}

export function calculateMungerScore(metrics: NormalizedMetrics): number {
  return scoreDebtSolvencyPillar(metrics).normalizedScore;
}

export function calculateJonesScore(
  metrics: NormalizedMetrics,
  tradeParams: NormalizedTradeParams
): JonesScoreResult {
  const riskPillar = scoreDownsideRiskPillar(metrics, tradeParams);
  const valuation = scoreValuationPillar(metrics);
  const quality = scoreBusinessQualityPillar(metrics);
  const solvency = scoreDebtSolvencyPillar(metrics);
  const totalScore = valuation.score + quality.score + solvency.score + riskPillar.score;
  const maxAllowableDrawdown = Number((tradeParams.budget * tradeParams.stopLossPct).toFixed(2));
  const isExtremeLeverage = !metrics.hasMissingDe && (metrics.debtToEquity > 2.0 || metrics.debtToEquity < 0);
  const isNegativeRoe = !metrics.hasMissingRoe && metrics.roe < 0;
  const isInsufficientBudget = tradeParams.hasExplicitPlan && tradeParams.wholeShares <= 0;

  if (totalScore < 40 || isExtremeLeverage || isNegativeRoe || isInsufficientBudget) {
    return {
      score: riskPillar.normalizedScore,
      pillarScore: riskPillar.score,
      verdict: 'VETOED',
      rupeeDrawdown: tradeParams.rupeeDrawdown,
      drawdownPct: tradeParams.drawdownPct,
      maxAllowableDrawdown,
    };
  }

  return {
    score: riskPillar.normalizedScore,
    pillarScore: riskPillar.score,
    verdict: 'APPROVED',
    rupeeDrawdown: tradeParams.rupeeDrawdown,
    drawdownPct: tradeParams.drawdownPct,
    maxAllowableDrawdown,
  };
}

export function calculateCommitteeSynthesis(
  metrics: NormalizedMetrics,
  tradeParams: NormalizedTradeParams,
  activeMasterIds: MasterId[] = ['graham', 'buffett', 'munger', 'jones']
): CommitteeSynthesis {
  const safeActiveIds =
    activeMasterIds.length > 0
      ? activeMasterIds
      : (['graham', 'buffett', 'munger', 'jones'] as MasterId[]);

  const valuation = scoreValuationPillar(metrics);
  const businessQuality = scoreBusinessQualityPillar(metrics);
  const debtSolvency = scoreDebtSolvencyPillar(metrics);
  const downsideRisk = scoreDownsideRiskPillar(metrics, tradeParams);
  const jResult = calculateJonesScore(metrics, tradeParams);

  const pillarMap: Record<MasterId, PillarScore> = {
    graham: valuation,
    buffett: businessQuality,
    munger: debtSolvency,
    jones: downsideRisk,
  };

  let activePillarSum = 0;
  for (const id of safeActiveIds) {
    activePillarSum += pillarMap[id].score;
  }

  const committeeScore =
    safeActiveIds.length === 4
      ? Math.min(100, Math.max(0, activePillarSum))
      : Math.min(100, Math.max(0, Math.round((activePillarSum / (safeActiveIds.length * 25)) * 100)));

  const scores: Record<MasterId, number> = {
    graham: valuation.normalizedScore,
    buffett: businessQuality.normalizedScore,
    munger: debtSolvency.normalizedScore,
    jones: downsideRisk.normalizedScore,
  };

  const hasJones = safeActiveIds.includes('jones');
  const isPTJVetoed = hasJones && jResult.verdict === 'VETOED';

  const pillarBreakdown: PillarBreakdown = {
    valuation,
    businessQuality,
    debtSolvency,
    downsideRisk,
    totalScore: committeeScore,
    verdict: isPTJVetoed || committeeScore < 40
      ? 'BLOCKED'
      : committeeScore >= 55
      ? 'APPROVED'
      : 'CONDITIONAL_APPROVAL',
  };

  let consensusStance: CommitteeSynthesis['consensusStance'];
  let verdictTitle = '';
  let verdictDetails = '';

  if (isPTJVetoed || committeeScore < 40) {
    consensusStance = 'AVOID / HIGH RISK';
    if (tradeParams.hasExplicitPlan && tradeParams.wholeShares <= 0) {
      verdictTitle = 'TRADE BLOCKED: Insufficient Capital for 1 Whole Share';
      verdictDetails = `Paul Tudor Jones blocked execution because total trade budget of ₹${formatINR(
        tradeParams.budget
      )} cannot purchase at least 1 whole share at ₹${formatINR(metrics.currentPrice)}.`;
    } else if (isPTJVetoed) {
      verdictTitle = 'TRADE VETOED: Fundamental or Solvency Risk Threshold Breached';
      verdictDetails = `Committee score (${committeeScore}/100) or leverage/ROE profile fails capital preservation rules. Valuation ${valuation.score}/25, Quality ${businessQuality.score}/25, Solvency ${debtSolvency.score}/25, Risk ${downsideRisk.score}/25.`;
    } else {
      verdictTitle = 'AVOID / HIGH RISK: Unfavorable 4-Pillar Score';
      verdictDetails = `Committee consensus rejects allocation into ${metrics.symbol} (${committeeScore}/100). Valuation (${valuation.score}/25), Business Quality (${businessQuality.score}/25), Debt Solvency (${debtSolvency.score}/25), and Downside Risk (${downsideRisk.score}/25) fail safety hurdles.`;
    }
  } else if (committeeScore >= 75) {
    consensusStance = 'STRONG BUY';
    verdictTitle = 'STRONG BUY: High-Conviction 4-Pillar Blue-Chip';
    verdictDetails = `Strong alignment on ${metrics.symbol} (${committeeScore}/100): Valuation ${valuation.score}/25, Business Quality ${businessQuality.score}/25, Debt Solvency ${debtSolvency.score}/25, Downside Risk ${downsideRisk.score}/25. Warranted sizing: ${tradeParams.wholeShares} whole shares.`;
  } else if (committeeScore >= 55) {
    consensusStance = 'CAUTIOUS BUY';
    verdictTitle = 'CAUTIOUS BUY: Balanced Fundamentals with Stop-Loss Discipline';
    verdictDetails = `Moderate conviction on ${metrics.symbol} (${committeeScore}/100): Valuation ${valuation.score}/25, Quality ${businessQuality.score}/25, Solvency ${debtSolvency.score}/25, Risk ${downsideRisk.score}/25. Enforce stop-loss at ₹${formatINR(tradeParams.stopLoss)}.`;
  } else {
    consensusStance = 'NEUTRAL / HOLD';
    verdictTitle = 'NEUTRAL / HOLD: Mixed 4-Pillar Conviction';
    verdictDetails = `Specialists are divided on ${metrics.symbol} (${committeeScore}/100). Valuation (${valuation.score}/25) vs Quality (${businessQuality.score}/25) warrants disciplined patience.`;
  }

  const keyAgreements: string[] = [
    `4-Pillar Breakdown: Valuation ${valuation.score}/25 • Business Quality ${businessQuality.score}/25 • Debt Solvency ${debtSolvency.score}/25 • Downside Risk ${downsideRisk.score}/25 (Total: ${committeeScore}/100).`,
    `Strict Whole-Share Allocation: Deploying capital into ${tradeParams.wholeShares} whole shares (₹${formatINR(
      tradeParams.capitalAllocated
    )}) with ₹${formatINR(tradeParams.unallocatedBuffer)} unallocated cash reserve.`,
    `Stop-Loss Floor Enforced: Exit level at ₹${formatINR(tradeParams.stopLoss)} (-${(
      tradeParams.stopLossPct * 100
    ).toFixed(1)}%), capping rupee drawdown at ₹${formatINR(tradeParams.rupeeDrawdown)}.`,
  ];

  const keyDissents: string[] = [];
  if (safeActiveIds.includes('graham') && safeActiveIds.includes('buffett')) {
    if (metrics.peRatio > 30 && metrics.roe > 18) {
      keyDissents.push(
        `Valuation vs Moat: Graham notes ${metrics.peRatio.toFixed(
          1
        )}x P/E multiple (${valuation.score}/25) while Buffett highlights ${metrics.roe.toFixed(1)}% ROE compounding (${businessQuality.score}/25).`
      );
    }
  }
  if (safeActiveIds.includes('munger') && metrics.debtToEquity > 0.8) {
    keyDissents.push(
      `Leverage Inversion: Munger flagged Debt-to-Equity of ${metrics.debtToEquity.toFixed(
        2
      )} (${debtSolvency.score}/25) during credit tightening stress-tests.`
    );
  }
  if (keyDissents.length === 0) {
    keyDissents.push(
      `Execution Timing: Tactical debate between immediate market fill vs waiting for technical pullbacks.`
    );
  }

  return {
    committeeScore,
    consensusStance,
    verdictTitle,
    verdictDetails,
    keyAgreements,
    keyDissents,
    masterScores: scores,
    pillarBreakdown,
    pillarScores: {
      valuation: valuation.score,
      businessQuality: businessQuality.score,
      debtSolvency: debtSolvency.score,
      downsideRisk: downsideRisk.score,
    },
    normalizedMetrics: metrics,
    normalizedTradeParams: tradeParams,
  };
}

// ============================================================================
// 3. GENERATE TRULY DYNAMIC REBUTTALS & STOCK-SPECIFIC CONTENT
// ============================================================================

export function generateDebateTranscript(
  stock: StockContext,
  riskPlan: RiskPlanResult,
  activeMasterIds: MasterId[] = ['graham', 'buffett', 'munger', 'jones'],
  mode: DebateMode = 'quick'
): { messages: DebateMessage[]; synthesis: CommitteeSynthesis } {
  const safeActiveIds =
    activeMasterIds.length > 0
      ? activeMasterIds
      : (['graham', 'buffett', 'munger', 'jones'] as MasterId[]);

  const metrics = normalizeMetrics(stock);
  const tradeParams = normalizeTradeParams(stock, riskPlan, metrics);
  const synthesis = calculateCommitteeSynthesis(metrics, tradeParams, safeActiveIds);

  const now = new Date();
  const formatTime = (offsetSec: number) => {
    const t = new Date(now.getTime() + offsetSec * 1000);
    return t.toLocaleTimeString('en-IN', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const messages: DebateMessage[] = [];
  let step = 0;
  const pushMsg = (
    speakerId: MasterId,
    sentiment: DebateMessage['sentiment'],
    text: string,
    targetSpeakerName?: string,
    round?: number,
    roundTitle?: string,
    quoteSnippet?: string,
    keyMetrics?: { label: string; value: string }[]
  ) => {
    step++;
    const profile = MASTER_PROFILES[speakerId];
    messages.push({
      id: `msg-${step}-${speakerId}`,
      speakerId,
      speakerName: profile.name,
      avatarUrl: profile.avatarUrl,
      role: profile.role,
      borderColor: profile.borderColor,
      badgeBg: profile.badgeBg,
      text,
      targetSpeakerName,
      sentiment,
      timestamp: formatTime(step * (mode === 'detailed' ? 6 : 4)),
      round,
      roundTitle,
      quoteSnippet,
      keyMetrics,
    });
  };

  const hasGraham = safeActiveIds.includes('graham');
  const hasBuffett = safeActiveIds.includes('buffett');
  const hasMunger = safeActiveIds.includes('munger');
  const hasJones = safeActiveIds.includes('jones');

  const sym = metrics.symbol;
  const price = metrics.currentPrice;
  const pe = metrics.peRatio;
  const pb = metrics.pbRatio;
  const roe = metrics.roe;
  const de = metrics.debtToEquity;
  const grahamNo = metrics.grahamNumber;
  const budget = tradeParams.budget;
  const shares = tradeParams.wholeShares;
  const stop = tradeParams.stopLoss;
  const lossAmount = tradeParams.rupeeDrawdown;
  const lossPercent = tradeParams.drawdownPct;
  const verdict = synthesis.consensusStance === 'AVOID / HIGH RISK' ? 'VETOED' : 'APPROVED';

  const valScore = synthesis.pillarScores?.valuation ?? 12;
  const isGrahamCheap = price <= grahamNo || (pe > 0 && pe <= 25);
  const isGrahamReasonable = isGrahamCheap || (pe > 0 && pe <= 35 && valScore >= 14);
  const isBuffettHighRoe = roe >= 15;
  const isMungerHighDebt = de > 1.0;

  const grahamDialogue = isGrahamCheap
    ? `At a P/E of ${pe.toFixed(1)}, ${sym} offers a solid margin of safety with a Valuation pillar score of ${valScore}/25.`
    : isGrahamReasonable
    ? `At ${pe.toFixed(1)}x earnings, ${sym} trades at a reasonable Indian blue-chip multiple (Valuation: ${valScore}/25), supported by earnings yield rather than book value.`
    : `Elevated valuation risk. At ${pe.toFixed(1)}x earnings, ${sym} scores ${valScore}/25 on Valuation and leaves limited margin of safety.`;

  const buffettDialogue = isBuffettHighRoe
    ? `Ben, you're valuing a cigar butt. ${sym}'s ROE of ${roe.toFixed(1)}% demonstrates an authentic economic moat with durable compounding.`
    : `I agree with Ben here. Without pricing power or high returns on capital, ${sym} lacks the protective moat we require.`;

  const mungerDialogue = isMungerHighDebt
    ? `Invert, always invert! A Debt-to-Equity of ${de.toFixed(2)} is financial arsenic if credit tightens in Dalal Street.`
    : `Clean ledger. Minimal leverage with ${de.toFixed(2)} D/E lets us sleep soundly during market panics.`;

  const jonesGavelDialogue = `Cut the philosophy. With a ₹${formatINR(budget)} budget and ${shares} shares, our downside exposure to stop-loss ₹${formatINR(stop)} is ₹${formatINR(lossAmount)} (${lossPercent}% of capital). Verdict: ${verdict}.`;

  if (mode === 'detailed') {
    // =========================================================================
    // DETAILED MODE (Structured 3-Round Deliberation)
    // =========================================================================
    const r1Title = 'Round 1: Valuation Anchor vs. Long-Term Franchise Value';

    // Turn 1: Graham Thesis
    if (hasGraham) {
      pushMsg(
        'graham',
        isGrahamCheap ? 'AGREEMENT' : 'CHALLENGE',
        `${grahamDialogue} At ₹${formatINR(price)}, ${sym} demands rigorous scrutiny against net tangible assets. Our Graham Number benchmark stands at ₹${formatINR(grahamNo)} with a P/B of ${pb.toFixed(1)}x.`,
        undefined,
        1,
        r1Title,
        'An investment operation is one which, upon thorough analysis, promises safety of principal and an adequate return.',
        [
          { label: 'P/E Multiple', value: `${pe.toFixed(1)}x` },
          { label: 'Graham Number', value: `₹${formatINR(grahamNo)}` },
          { label: 'P/B Multiple', value: `${pb.toFixed(1)}x` },
        ]
      );
    } else {
      pushMsg(
        'buffett',
        'DEFENSE',
        `Analyzing ${sym} at ₹${formatINR(price)}: our primary focus is return on capital and earnings durability. ${buffettDialogue}`,
        undefined,
        1,
        r1Title,
        undefined,
        [{ label: 'Return on Equity (ROE)', value: `${roe.toFixed(1)}%` }]
      );
    }

    // Turn 2: Buffett Defense & Cross-Examination
    if (hasBuffett) {
      pushMsg(
        'buffett',
        'DEFENSE',
        `${buffettDialogue} Paying a fair price for a wonderful company beats paying a wonderful price for a fair company. ${sym} reinvests capital at high efficiency across India's economic expansion.`,
        hasGraham ? 'Benjamin Graham' : undefined,
        1,
        r1Title,
        "It's far better to buy a wonderful company at a fair price than a fair company at a wonderful price.",
        [
          { label: 'Return on Equity', value: `${roe.toFixed(1)}%` },
          { label: 'Economic Moat', value: isBuffettHighRoe ? 'WIDE' : 'NARROW' },
          { label: 'Profit Margin', value: `${metrics.profitMargin}%` },
        ]
      );
    }

    // Turn 3: Graham Rebuttal
    if (hasGraham && hasBuffett) {
      pushMsg(
        'graham',
        'CHALLENGE',
        `Warren, the future is always uncertain. When market price ₹${formatINR(price)} trades at ${pe.toFixed(1)}x earnings without a deep discount to tangible book value ₹${formatINR(metrics.bookValuePerShare)}, unexpected macro shocks will compress multiples fast. You are capitalizing optimism rather than audited reality.`,
        'Warren Buffett',
        1,
        r1Title,
        'Confronted with a challenge to his judgment, the investor must realize that his safety consists in not paying more for a security than its quantitative value justifies.',
        [{ label: 'Tangible Book Value', value: `₹${formatINR(metrics.bookValuePerShare)}` }]
      );
    }

    // Turn 4: Buffett Closes Round 1
    if (hasBuffett) {
      pushMsg(
        'buffett',
        'DEFENSE',
        `We do not ignore price, Ben, but time is the friend of the wonderful company and the enemy of the mediocre. If ${sym} consistently compounding equity at ${roe.toFixed(1)}% per annum, book value expands each fiscal year.`,
        hasGraham ? 'Benjamin Graham' : undefined,
        1,
        r1Title,
        'Time is the friend of the wonderful company, the enemy of the mediocre.',
        [{ label: 'Compounding ROE', value: `${roe.toFixed(1)}%` }]
      );
    }

    // ROUND 2: Forensic Inversion & Solvency Stress-Testing
    const r2Title = 'Round 2: Forensic Inversion & Solvency Stress-Testing';

    // Turn 5: Munger Inversion
    if (hasMunger) {
      pushMsg(
        'munger',
        isMungerHighDebt ? 'CHALLENGE' : 'AGREEMENT',
        `${mungerDialogue} Let us invert our inquiry on ${sym}. What causes insolvency in an economic shock? Debt-to-Equity sits at ${de.toFixed(2)}. If operating cash flow contracts by 30%, can this enterprise service debt without equity dilution?`,
        undefined,
        2,
        r2Title,
        'Invert, always invert: Turn a situation or problem upside down. What happens if everything goes wrong?',
        [
          { label: 'Debt-to-Equity', value: de.toFixed(2) },
          { label: 'Solvency Status', value: de < 0.3 ? 'PRISTINE' : de <= 1.2 ? 'ADEQUATE' : 'OVERLEVERAGED' },
        ]
      );
    }

    // Turn 6: Buffett Defends Balance Sheet
    if (hasBuffett && hasMunger) {
      pushMsg(
        'buffett',
        'DEFENSE',
        `Charlie's inversion keeps us honest. We looked closely at ${sym}'s cash generation. With ${de <= 0.8 ? `prudent leverage of ${de.toFixed(2)} D/E, management has maintained balance sheet sobriety` : `elevated debt of ${de.toFixed(2)} D/E, debt service requires constant vigilance`}.`,
        'Charlie Munger',
        2,
        r2Title,
        'Rule No. 1: Never lose money. Rule No. 2: Never forget rule No. 1.',
        [{ label: 'Debt Burden', value: de <= 0.8 ? 'Manageable' : 'Elevated' }]
      );
    }

    // Turn 7: Graham Audits Capital Structure
    if (hasGraham) {
      pushMsg(
        'graham',
        de <= 0.5 ? 'AGREEMENT' : 'CHALLENGE',
        de <= 0.5
          ? `Charlie, I have audited the balance sheet alongside your inversion. Debt-to-Equity of ${de.toFixed(2)} leaves the defensive cushion intact even through an extended recession.`
          : `I share Charlie's skepticism. When Debt-to-Equity reaches ${de.toFixed(2)}, fixed financing obligations eat operating income during cyclical downturns. Debt is a multiplier on human error.`,
        hasMunger ? 'Charlie Munger' : 'Warren Buffett',
        2,
        r2Title,
        'The defensive investor must confine himself to the shares of important companies with conservative financing.',
        [{ label: 'Audited D/E', value: de.toFixed(2) }]
      );
    }

    // Turn 8: Munger Closes Round 2
    if (hasMunger) {
      pushMsg(
        'munger',
        de <= 0.8 ? 'AGREEMENT' : 'CHALLENGE',
        de <= 0.8
          ? `The numbers confirm acceptable solvency sanity. We aren't being asked to underwrite reckless leverage. As long as we avoid stupidity and don't overpay, ${sym} clears our forensic inversion screen.`
          : `The balance sheet fails our inversion mandate. Taking financial leverage into cyclical macro headwinds is fundamentally uninvestable. Avoid stupidity rather than seeking brilliance.`,
        undefined,
        2,
        r2Title,
        'It is remarkable how much long-term advantage people like us have gotten by trying to be consistently not stupid.',
        [{ label: 'Solvency Clearance', value: de <= 0.8 ? 'PASSED' : 'FLAGGED' }]
      );
    }

    // ROUND 3: Tactical Risk Audit & Binding Gavel
    const r3Title = 'Round 3: Tactical Risk Audit & Binding Gavel';

    // Turn 9: Jones Tactical Intervention
    if (hasJones) {
      pushMsg(
        'jones',
        'CHALLENGE',
        `Gentlemen, your economic philosophy is stimulating, but the tape does not care about your book values or 10-year discount models. We have a specific trade budget of ₹${formatINR(budget)}. Sizing admits exactly ${shares} whole shares (capital deployed: ₹${formatINR(tradeParams.capitalAllocated)}), leaving ₹${formatINR(tradeParams.unallocatedBuffer)} unallocated in cash. Our stop-loss trigger is strictly anchored at ₹${formatINR(stop)} (-${(tradeParams.stopLossPct * 100).toFixed(1)}%).`,
        undefined,
        3,
        r3Title,
        "Don't focus on making money; focus on protecting what you have. Losers average losers.",
        [
          { label: 'Whole Shares', value: `${shares} Shares` },
          { label: 'Stop-Loss Floor', value: `₹${formatINR(stop)}` },
          { label: 'Capped Downside', value: `₹${formatINR(lossAmount)}` },
        ]
      );
    }

    // Turn 10: Consensus Rebuttal
    if (hasBuffett && hasJones) {
      pushMsg(
        'buffett',
        'AGREEMENT',
        `Paul's stop-loss parameter provides the tactical discipline needed to navigate market volatility while our compounding thesis matures. Sizing exactly ${shares} whole shares respects capital preservation.`,
        'Paul Tudor Jones',
        3,
        r3Title,
        'Risk comes from not knowing what you are doing.',
        [{ label: 'Capital Deployed', value: `₹${formatINR(tradeParams.capitalAllocated)}` }]
      );
    } else if (hasMunger && hasJones) {
      pushMsg(
        'munger',
        'AGREEMENT',
        `A mechanical stop at ₹${formatINR(stop)} limits catastrophe. If a position drops through technical support, admitting error quickly is the only rational course. Avoid stupidity rather than seeking brilliance.`,
        'Paul Tudor Jones',
        3,
        r3Title,
        'Acknowledging what you do not know is the dawning of wisdom.',
        [{ label: 'Loss Ceiling', value: `₹${formatINR(lossAmount)}` }]
      );
    }

    // Turn 11: Paul Tudor Jones Binding Ruling
    if (hasJones) {
      pushMsg(
        'jones',
        'RULING',
        `${jonesGavelDialogue} ${
          verdict === 'APPROVED'
            ? `Execution directive authorized for exactly ${shares} whole shares of ${sym} at market entry ₹${formatINR(price)}. GTT Stop-Loss floor at ₹${formatINR(stop)} is active and binding. Maximum capital loss strictly capped at ₹${formatINR(lossAmount)}. Risk-reward asymmetry validated.`
            : `Execution cancelled. Capital preservation rule triggered. Stand aside in cash reserve.`
        }`,
        undefined,
        3,
        r3Title,
        'Every day I assume every position I have is wrong.',
        [
          { label: 'Final Verdict', value: verdict },
          { label: 'Capital at Risk', value: `${lossPercent}% of Budget` },
        ]
      );
    } else {
      const seniorId = hasBuffett ? 'buffett' : hasMunger ? 'munger' : 'graham';
      pushMsg(
        seniorId,
        'RULING',
        `COMMITTEE ADVISORY RULING: Consensus achieved. Proceed with disciplined sizing of ${shares} whole shares of ${sym} at ₹${formatINR(price)}, observing a conservative floor at ₹${formatINR(stop)}.`,
        undefined,
        3,
        r3Title
      );
    }
  } else {
    // =========================================================================
    // QUICK MODE (Fast 4-5 Turns with exact required quotes)
    // =========================================================================

    // Turn 1: Graham Opening
    if (hasGraham) {
      pushMsg(
        'graham',
        isGrahamCheap ? 'AGREEMENT' : 'CHALLENGE',
        `${grahamDialogue} Current Price ₹${formatINR(price)} vs Graham Number ₹${formatINR(grahamNo)}.`
      );
    } else if (hasBuffett) {
      pushMsg(
        'buffett',
        'DEFENSE',
        `Analyzing ${sym} at ₹${formatINR(price)}: ${buffettDialogue}`
      );
    } else if (hasMunger) {
      pushMsg(
        'munger',
        'CHALLENGE',
        `${mungerDialogue} Solvency audit for ${sym} at ₹${formatINR(price)}.`
      );
    } else if (hasJones) {
      pushMsg(
        'jones',
        'CHALLENGE',
        `Starting risk assessment on ${sym}: Budget is ₹${formatINR(budget)}, sizing ${shares} whole shares.`
      );
    }

    // Turn 2: Buffett Moat
    if (hasBuffett) {
      pushMsg(
        'buffett',
        'DEFENSE',
        `${buffettDialogue} Paying a fair price for an enduring franchise compounds far better than buying liquidation cigar butts.`,
        hasGraham ? 'Benjamin Graham' : undefined
      );
    }

    // Turn 3: Munger Inversion
    if (hasMunger) {
      pushMsg(
        'munger',
        isMungerHighDebt ? 'CHALLENGE' : 'AGREEMENT',
        `${mungerDialogue} Inverting the balance sheet: if cash flows drop 25%, can ${sym} survive?`,
        hasBuffett ? 'Warren Buffett' : hasGraham ? 'Benjamin Graham' : undefined
      );
    }

    // Turn 4: Jones Tactical Drawdown Drop
    if (hasJones) {
      pushMsg(
        'jones',
        verdict === 'APPROVED' ? 'DEFENSE' : 'CHALLENGE',
        jonesGavelDialogue,
        hasBuffett ? 'Warren Buffett' : 'Benjamin Graham'
      );

      // Turn 5: Jones Gavel Ruling
      pushMsg(
        'jones',
        'RULING',
        `FINAL RULING: ${verdict}. ${
          verdict === 'APPROVED'
            ? `Order execution directive authorized for ${shares} whole shares of ${sym} with mandatory stop-loss at ₹${formatINR(stop)}.`
            : `Capital allocation cancelled. Downside exposure exceeds the 2% maximum threshold.`
        }`
      );
    } else {
      const seniorId = hasBuffett ? 'buffett' : hasMunger ? 'munger' : 'graham';
      pushMsg(
        seniorId,
        'RULING',
        `COMMITTEE ADVISORY RULING: Consensus achieved. Sizing ${shares} whole shares at ₹${formatINR(price)}, with stop-loss at ₹${formatINR(stop)}.`
      );
    }
  }

  return { messages, synthesis };
}

// ============================================================================
// 4. STREAMING CONTROLLER
// ============================================================================

export function createDebateStream(
  stock: StockContext,
  riskPlan: RiskPlanResult,
  activeMasterIds: MasterId[],
  mode: DebateMode,
  callbacks: {
    onMessage: (msg: DebateMessage) => void;
    onStatusUpdate?: (status: DebateStreamStatus) => void;
    onComplete: (synthesis: CommitteeSynthesis) => void;
    signal?: AbortSignal;
  }
): {
  start: () => Promise<{ messages: DebateMessage[]; synthesis: CommitteeSynthesis }>;
  controls: DebateStreamControls;
} {
  const { messages, synthesis } = generateDebateTranscript(stock, riskPlan, activeMasterIds, mode);
  const totalTurns = messages.length;
  const turnDelayMs = mode === 'detailed' ? 4500 : 700;
  const totalEstSec = Math.round((totalTurns * turnDelayMs) / 1000);

  let isPaused = false;
  let isFastForward = false;
  let isStopped = false;

  const controls: DebateStreamControls = {
    pause: () => {
      isPaused = true;
    },
    resume: () => {
      isPaused = false;
    },
    fastForward: () => {
      isFastForward = true;
      isPaused = false;
    },
    stop: () => {
      isStopped = true;
    },
    isPaused: () => isPaused,
  };

  const start = async () => {
    let elapsedMs = 0;
    const tickIntervalMs = 200;

    for (let i = 0; i < totalTurns; i++) {
      if (isStopped || callbacks.signal?.aborted) {
        throw new DOMException('Debate aborted', 'AbortError');
      }

      const msg = messages[i];
      const speakerProfile = MASTER_PROFILES[msg.speakerId];
      const roundNum = msg.round ?? (mode === 'detailed' ? (i < 4 ? 1 : i < 8 ? 2 : 3) : 1);
      const roundTitle =
        msg.roundTitle ??
        (roundNum === 1
          ? 'Round 1: Valuation Anchor vs. Long-Term Franchise Value'
          : roundNum === 2
          ? 'Round 2: Forensic Inversion & Solvency Stress-Testing'
          : 'Round 3: Tactical Risk Audit & Binding Gavel');

      callbacks.onMessage(msg);

      if (callbacks.onStatusUpdate) {
        callbacks.onStatusUpdate({
          mode,
          currentTurn: i + 1,
          totalTurns,
          round: roundNum,
          totalRounds: mode === 'detailed' ? 3 : 1,
          roundTitle,
          speakerId: msg.speakerId,
          speakerName: speakerProfile.name,
          speakerStatus: `${speakerProfile.name} delivered statement`,
          elapsedSec: Math.round(elapsedMs / 1000),
          totalEstSec,
          isPaused,
        });
      }

      if (i < totalTurns - 1) {
        const nextMsg = messages[i + 1];
        const nextSpeaker = MASTER_PROFILES[nextMsg.speakerId];
        const nextStatus = `${nextSpeaker.name} is formulating cross-examination...`;

        let turnElapsedMs = 0;

        while (turnElapsedMs < turnDelayMs) {
          if (isStopped || callbacks.signal?.aborted) {
            throw new DOMException('Debate aborted', 'AbortError');
          }

          if (isFastForward) {
            break;
          }

          await new Promise((r) => setTimeout(r, tickIntervalMs));

          if (!isPaused) {
            turnElapsedMs += tickIntervalMs;
            elapsedMs += tickIntervalMs;
          }

          if (callbacks.onStatusUpdate) {
            callbacks.onStatusUpdate({
              mode,
              currentTurn: i + 1,
              totalTurns,
              round: roundNum,
              totalRounds: mode === 'detailed' ? 3 : 1,
              roundTitle,
              speakerId: nextMsg.speakerId,
              speakerName: nextSpeaker.name,
              speakerStatus: isPaused ? '⏸️ Deliberation Paused' : nextStatus,
              elapsedSec: Math.round(elapsedMs / 1000),
              totalEstSec,
              isPaused,
            });
          }
        }
      }
    }

    callbacks.onComplete(synthesis);
    return { messages, synthesis };
  };

  return { start, controls };
}

export async function streamDebate(
  stock: StockContext,
  riskPlan: RiskPlanResult,
  activeMasterIds: MasterId[],
  onMessage: (msg: DebateMessage) => void,
  onComplete: (synthesis: CommitteeSynthesis) => void,
  signal?: AbortSignal,
  _speedMs?: number,
  mode: DebateMode = 'quick',
  onStatusUpdate?: (status: DebateStreamStatus) => void,
  controlsRef?: { current: DebateStreamControls | null }
): Promise<{ messages: DebateMessage[]; synthesis: CommitteeSynthesis }> {
  const stream = createDebateStream(stock, riskPlan, activeMasterIds, mode, {
    onMessage,
    onStatusUpdate,
    onComplete,
    signal,
  });

  if (controlsRef) {
    controlsRef.current = stream.controls;
  }

  return stream.start();
}
