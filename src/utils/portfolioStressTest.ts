import { NSEStock } from '../data/nseStocks';

export interface PortfolioHoldingInput {
  symbol: string;
  allocation: number;
}

export type CrashScenarioPercent = -5 | -10 | -20;

export interface SectorExposure {
  sector: string;
  allocation: number;
  weightPercent: number;
  stockCount: number;
  isOverConcentrated: boolean;
}

export interface HoldingStressImpact {
  symbol: string;
  companyName: string;
  sector: string;
  beta: number;
  allocation: number;
  weightPercent: number;
  estimatedDropPercent: number;
  rupeeDrawdown: number;
  postCrashValue: number;
}

export interface PortfolioStressResult {
  totalPortfolioValue: number;
  weightedBeta: number;
  diversificationScore: number;
  diversificationGrade: 'STRONG' | 'MODERATE' | 'FRAGILE';
  sectorExposures: SectorExposure[];
  concentrationWarnings: string[];
  rebalancingTips: string[];
  scenarioDropPercent: CrashScenarioPercent;
  totalRupeeDrawdown: number;
  totalDrawdownPercent: number;
  postCrashPortfolioValue: number;
  requiredRecoveryGainPercent: number;
  holdingImpacts: HoldingStressImpact[];
}

export const PORTFOLIO_STORAGE_KEY = 'tradeguard_portfolio_holdings_v1';

function normalizeSymbol(sym: string): string {
  return (sym || '')
    .trim()
    .toUpperCase()
    .replace(/\.(NS|BO|BSE)$/i, '');
}

export function normalizeSectorName(sector: string): string {
  const lower = (sector || '').trim().toLowerCase();
  if (!lower) return 'Diversified';
  if (lower.includes('bank') || lower.includes('financial') || lower.includes('nbfc')) return 'Banking';
  if (lower === 'it' || lower.includes('information technology')) return 'IT';
  if (lower.includes('fmcg')) return 'FMCG';
  if (lower.includes('pharma') || lower.includes('healthcare')) return 'Pharma';
  if (lower.includes('auto')) return 'Auto';
  if (lower.includes('renew')) return 'Renewables';
  if (lower.includes('metal') || lower.includes('mining')) return 'Metals';
  if (lower.includes('oil') || lower.includes('power') || lower.includes('energy')) return 'Energy';
  if (lower.includes('infra') || lower.includes('rail') || lower.includes('port') || lower.includes('cement')) return 'Infrastructure';
  if (lower.includes('defence')) return 'Defence';
  if (lower.includes('telecom')) return 'Telecom';
  if (lower.includes('real estate')) return 'Real Estate';
  if (lower.includes('chem')) return 'Chemicals';
  if (lower.includes('consumer') || lower.includes('retail')) return 'Consumer';
  if (lower.includes('tech') || lower.includes('internet') || lower.includes('fintech') || lower.includes('e-commerce')) return 'Tech & Platforms';
  return sector.trim();
}

function formatINR(val: number): string {
  const safe = Number.isFinite(val) ? val : 0;
  return `₹${new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(Math.round(safe))}`;
}

export function analyzePortfolioStress(
  holdings: PortfolioHoldingInput[],
  stocksDataset: NSEStock[],
  scenarioDropPercent: CrashScenarioPercent = -10
): PortfolioStressResult {
  const cleanHoldings = (holdings || [])
    .map((h) => ({
      symbol: normalizeSymbol(h.symbol),
      allocation: Number.isFinite(h.allocation) ? Math.max(0, h.allocation) : 0,
    }))
    .filter((h) => h.symbol.length > 0 && h.allocation > 0);

  const totalPortfolioValue = Number(
    cleanHoldings.reduce((sum, h) => sum + h.allocation, 0).toFixed(2)
  );

  if (totalPortfolioValue <= 0 || cleanHoldings.length === 0) {
    return {
      totalPortfolioValue: 0,
      weightedBeta: 0,
      diversificationScore: 0,
      diversificationGrade: 'FRAGILE',
      sectorExposures: [],
      concentrationWarnings: [],
      rebalancingTips: [],
      scenarioDropPercent,
      totalRupeeDrawdown: 0,
      totalDrawdownPercent: 0,
      postCrashPortfolioValue: 0,
      requiredRecoveryGainPercent: 0,
      holdingImpacts: [],
    };
  }

  const resolvedHoldings = cleanHoldings.map((h) => {
    const matched = stocksDataset.find(
      (s) =>
        normalizeSymbol(s.displaySymbol) === h.symbol ||
        normalizeSymbol(s.symbol) === h.symbol
    );
    const sector = normalizeSectorName(matched?.sector ?? 'Diversified');
    const beta =
      matched?.beta != null && Number.isFinite(matched.beta) && matched.beta > 0
        ? matched.beta
        : 1.0;
    const companyName = matched?.name ?? h.symbol;
    return {
      symbol: h.symbol,
      companyName,
      sector,
      beta,
      allocation: h.allocation,
    };
  });

  const sectorMap = new Map<string, { allocation: number; stockCount: number }>();
  for (const item of resolvedHoldings) {
    const prev = sectorMap.get(item.sector) ?? { allocation: 0, stockCount: 0 };
    sectorMap.set(item.sector, {
      allocation: prev.allocation + item.allocation,
      stockCount: prev.stockCount + 1,
    });
  }

  const sectorExposures: SectorExposure[] = Array.from(sectorMap.entries())
    .map(([sector, data]) => {
      const weightPercent = Number(((data.allocation / totalPortfolioValue) * 100).toFixed(1));
      return {
        sector,
        allocation: Number(data.allocation.toFixed(2)),
        weightPercent,
        stockCount: data.stockCount,
        isOverConcentrated: weightPercent > 40,
      };
    })
    .sort((a, b) => b.weightPercent - a.weightPercent);

  const absScenario = Math.abs(scenarioDropPercent);
  let weightedBetaRaw = 0;

  const holdingImpacts: HoldingStressImpact[] = resolvedHoldings
    .map((item) => {
      const weight = item.allocation / totalPortfolioValue;
      weightedBetaRaw += weight * item.beta;
      const weightPercent = Number((weight * 100).toFixed(1));
      const estimatedDropPercent = Number(Math.min(95, absScenario * item.beta).toFixed(2));
      const rupeeDrawdown = Math.round(item.allocation * (estimatedDropPercent / 100));
      const postCrashValue = Math.max(0, Math.round(item.allocation - rupeeDrawdown));
      return {
        symbol: item.symbol,
        companyName: item.companyName,
        sector: item.sector,
        beta: Number(item.beta.toFixed(2)),
        allocation: Number(item.allocation.toFixed(2)),
        weightPercent,
        estimatedDropPercent,
        rupeeDrawdown,
        postCrashValue,
      };
    })
    .sort((a, b) => b.rupeeDrawdown - a.rupeeDrawdown);

  const weightedBeta = Number(weightedBetaRaw.toFixed(2));
  const totalRupeeDrawdown = holdingImpacts.reduce((sum, h) => sum + h.rupeeDrawdown, 0);
  const postCrashPortfolioValue = Math.max(
    0,
    Math.round(totalPortfolioValue - totalRupeeDrawdown)
  );
  const lossFraction =
    totalPortfolioValue > 0 ? Math.min(0.999, totalRupeeDrawdown / totalPortfolioValue) : 0;
  const totalDrawdownPercent = Number((lossFraction * 100).toFixed(2));
  const requiredRecoveryGainPercent =
    lossFraction > 0
      ? Number(((lossFraction / (1 - lossFraction)) * 100).toFixed(2))
      : 0;

  const concentrationWarnings: string[] = [];
  const overConcentratedSectors = sectorExposures.filter((s) => s.isOverConcentrated);

  for (const sec of overConcentratedSectors) {
    concentrationWarnings.push(
      `Hidden Sector Correlation: ${sec.sector} represents ${sec.weightPercent}% of your portfolio across ${sec.stockCount} stock${sec.stockCount > 1 ? 's' : ''} (> 40% ceiling).`
    );
  }

  const topTwoWeight =
    sectorExposures.length >= 2
      ? Number((sectorExposures[0].weightPercent + sectorExposures[1].weightPercent).toFixed(1))
      : sectorExposures[0]?.weightPercent ?? 0;

  if (sectorExposures.length >= 2 && topTwoWeight > 70) {
    concentrationWarnings.push(
      `Combined Top-2 Sector Correlation: ${sectorExposures[0].sector} + ${sectorExposures[1].sector} account for ${topTwoWeight}% of capital (> 70% limit).`
    );
  }

  const overweightStocks = holdingImpacts.filter((h) => h.weightPercent > 35);
  for (const st of overweightStocks) {
    concentrationWarnings.push(
      `Single-Stock Overweight: ${st.symbol} makes up ${st.weightPercent}% of your total portfolio (> 35% single-stock cap).`
    );
  }

  let hhi = 0;
  for (const sec of sectorExposures) {
    const share = sec.weightPercent / 100;
    hhi += share * share;
  }

  let score = 100;
  score -= Math.max(0, (hhi - 0.22) * 35);

  for (const sec of overConcentratedSectors) {
    score -= 25 + (sec.weightPercent - 40) * 0.4;
  }

  if (sectorExposures.length >= 2 && topTwoWeight > 70) {
    score -= 12;
  }

  if (sectorExposures.length === 1) {
    score -= 18;
  } else if (sectorExposures.length === 2) {
    score -= 10;
  }

  score -= overweightStocks.length * 10;

  if (weightedBeta > 1.25) {
    score -= Math.min(18, (weightedBeta - 1.25) * 24);
  }

  const diversificationScore = Math.min(100, Math.max(0, Math.round(score)));
  const diversificationGrade: PortfolioStressResult['diversificationGrade'] =
    diversificationScore >= 75
      ? 'STRONG'
      : diversificationScore >= 50
      ? 'MODERATE'
      : 'FRAGILE';

  const rebalancingTips: string[] = [];

  for (const sec of overConcentratedSectors) {
    const targetMax = totalPortfolioValue * 0.4;
    const trimAmount = Math.max(0, Math.round(sec.allocation - targetMax));
    rebalancingTips.push(
      `Trim ${sec.sector} exposure by ~${formatINR(trimAmount)} to bring it below the 40% sector ceiling (currently ${sec.weightPercent}%).`
    );
  }

  for (const st of overweightStocks) {
    const targetStockMax = totalPortfolioValue * 0.35;
    const trimStock = Math.max(0, Math.round(st.allocation - targetStockMax));
    rebalancingTips.push(
      `Cap ${st.symbol} below 35% portfolio weight by trimming ~${formatINR(trimStock)} and rotating into uncorrelated leaders.`
    );
  }

  if (sectorExposures.length < 3) {
    rebalancingTips.push(
      `Expand across at least 3 distinct NSE sectors (currently ${sectorExposures.length}) to eliminate single-theme correlation risk.`
    );
  }

  if (weightedBeta > 1.2) {
    const presentSectors = new Set(sectorExposures.map((s) => s.sector));
    const defensiveIdeas = ['FMCG', 'Pharma'].filter((s) => !presentSectors.has(s));
    const targetIdea = defensiveIdeas.length > 0 ? defensiveIdeas.join(' or ') : 'low-beta FMCG / Pharma';
    rebalancingTips.push(
      `Portfolio beta is elevated at ${weightedBeta.toFixed(2)}x Nifty. Shift 15–20% into defensive ${targetIdea} leaders (beta 0.60–0.80) to cushion market crashes.`
    );
  }

  if (rebalancingTips.length === 0) {
    rebalancingTips.push(
      `Portfolio balance looks healthy (${diversificationScore}/100, Beta ${weightedBeta.toFixed(2)}x). Maintain periodic quarterly rebalancing to keep sectors under 40%.`
    );
  }

  return {
    totalPortfolioValue,
    weightedBeta,
    diversificationScore,
    diversificationGrade,
    sectorExposures,
    concentrationWarnings,
    rebalancingTips,
    scenarioDropPercent,
    totalRupeeDrawdown,
    totalDrawdownPercent,
    postCrashPortfolioValue,
    requiredRecoveryGainPercent,
    holdingImpacts,
  };
}

export function loadPortfolioHoldings(fallback: PortfolioHoldingInput[]): PortfolioHoldingInput[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback;
    }
    const raw = window.localStorage.getItem(PORTFOLIO_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return fallback;
    const valid = parsed.filter(
      (item): item is PortfolioHoldingInput =>
        Boolean(item) &&
        typeof item.symbol === 'string' &&
        typeof item.allocation === 'number' &&
        Number.isFinite(item.allocation) &&
        item.allocation >= 0
    );
    return valid.length > 0 ? valid : fallback;
  } catch {
    return fallback;
  }
}

export function savePortfolioHoldings(holdings: PortfolioHoldingInput[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(holdings));
  } catch {}
}
