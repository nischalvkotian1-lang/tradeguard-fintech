import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Flame,
  Layers,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingDown,
} from 'lucide-react';
import { NSE_STOCKS } from '../data/nseStocks';
import {
  analyzePortfolioStress,
  CrashScenarioPercent,
  loadPortfolioHoldings,
  PortfolioHoldingInput,
  savePortfolioHoldings,
} from '../utils/portfolioStressTest';

export interface PortfolioStressTestProps {
  onAuditStock: (ticker: string) => void;
  className?: string;
}

interface PortfolioPreset {
  id: string;
  label: string;
  tone: 'red' | 'amber' | 'emerald';
  holdings: PortfolioHoldingInput[];
}

const DEFAULT_HOLDINGS: PortfolioHoldingInput[] = [
  { symbol: 'ITC', allocation: 40000 },
  { symbol: 'SUNPHARMA', allocation: 40000 },
  { symbol: 'TCS', allocation: 40000 },
  { symbol: 'RELIANCE', allocation: 40000 },
  { symbol: 'HDFCBANK', allocation: 40000 },
];

const DEMO_PORTFOLIO_PRESETS: PortfolioPreset[] = [
  {
    id: 'hidden-banking-trap',
    label: 'Hidden Banking Trap',
    tone: 'red',
    holdings: [
      { symbol: 'HDFCBANK', allocation: 60000 },
      { symbol: 'ICICIBANK', allocation: 50000 },
      { symbol: 'SBIN', allocation: 50000 },
      { symbol: 'BAJFINANCE', allocation: 40000 },
    ],
  },
  {
    id: 'high-beta-momentum',
    label: 'High-Beta Momentum Basket',
    tone: 'amber',
    holdings: [
      { symbol: 'SUZLON', allocation: 60000 },
      { symbol: 'IREDA', allocation: 50000 },
      { symbol: 'ADANIENT', allocation: 50000 },
      { symbol: 'TATAMOTORS', allocation: 40000 },
    ],
  },
  {
    id: 'balanced-defensive',
    label: 'Balanced Defensive Core',
    tone: 'emerald',
    holdings: DEFAULT_HOLDINGS,
  },
];

const SCENARIO_OPTIONS: Array<{ value: CrashScenarioPercent; label: string }> = [
  { value: -5, label: '-5% Correction' },
  { value: -10, label: '-10% Market Shock' },
  { value: -20, label: '-20% Bear Crash' },
];

function formatINR(val: number): string {
  const safe = Number.isFinite(val) ? val : 0;
  return `₹${new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(Math.round(safe))}`;
}

export const PortfolioStressTest: React.FC<PortfolioStressTestProps> = ({
  onAuditStock,
  className = '',
}) => {
  const [holdings, setHoldings] = useState<PortfolioHoldingInput[]>(() =>
    loadPortfolioHoldings(DEFAULT_HOLDINGS)
  );
  const [scenario, setScenario] = useState<CrashScenarioPercent>(-10);

  const updateHoldings = (next: PortfolioHoldingInput[]) => {
    setHoldings(next);
    savePortfolioHoldings(next);
  };

  const validHoldingsCount = holdings.filter(
    (h) => h.symbol.trim().length > 0 && Number.isFinite(h.allocation) && h.allocation > 0
  ).length;

  const stressResult = useMemo(
    () => analyzePortfolioStress(holdings, NSE_STOCKS, scenario),
    [holdings, scenario]
  );

  const selectedSymbols = new Set(holdings.map((h) => h.symbol.toUpperCase()));

  const handleSymbolChange = (index: number, nextSym: string) => {
    const next = holdings.map((row, idx) =>
      idx === index ? { ...row, symbol: nextSym } : row
    );
    updateHoldings(next);
  };

  const handleAllocationChange = (index: number, raw: string) => {
    const digits = raw.replace(/[^0-9]/g, '');
    const parsed = digits ? Math.min(100000000, parseInt(digits, 10)) : 0;
    const next = holdings.map((row, idx) =>
      idx === index ? { ...row, allocation: parsed } : row
    );
    updateHoldings(next);
  };

  const handleAddStock = () => {
    if (holdings.length >= 6) return;
    const available = NSE_STOCKS.find(
      (s) => !selectedSymbols.has(s.displaySymbol.toUpperCase())
    );
    if (!available) return;
    updateHoldings([
      ...holdings,
      { symbol: available.displaySymbol, allocation: 25000 },
    ]);
  };

  const handleRemoveStock = (index: number) => {
    if (holdings.length <= 1) return;
    updateHoldings(holdings.filter((_, idx) => idx !== index));
  };

  const gradeStyles = {
    STRONG: {
      badge: 'border-emerald-500/50 bg-emerald-500/20 text-emerald-200',
      score: 'text-emerald-300 text-glow-green',
      icon: ShieldCheck,
    },
    MODERATE: {
      badge: 'border-amber-500/50 bg-amber-500/20 text-amber-200',
      score: 'text-amber-300',
      icon: AlertTriangle,
    },
    FRAGILE: {
      badge: 'border-rose-500/50 bg-rose-500/20 text-rose-200',
      score: 'text-rose-400 text-glow-red',
      icon: ShieldAlert,
    },
  }[stressResult.diversificationGrade];

  const GradeIcon = gradeStyles.icon;

  return (
    <section
      aria-labelledby="portfolio-stress-heading"
      className={`space-y-6 ${className}`}
    >
      <div className="rounded-2xl border border-slate-700/60 bg-navy-900/80 p-5 backdrop-blur-sm shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 border border-cyan-400/30 text-cyan-300">
              <BarChart3 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 id="portfolio-stress-heading" className="text-sm sm:text-base font-bold text-white">
                  Hidden Correlation &amp; Crash Stress-Test Scanner
                </h2>
                <span className="rounded bg-cyan-500/15 border border-cyan-400/30 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-cyan-300">
                  Layer 4 Firewall
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Detect silent sector concentration traps and simulate beta-weighted Nifty drawdowns
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {DEMO_PORTFOLIO_PRESETS.map((preset) => {
              const toneClasses =
                preset.tone === 'red'
                  ? 'border-rose-500/35 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20'
                  : preset.tone === 'amber'
                  ? 'border-amber-500/35 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20'
                  : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20';

              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => updateHoldings(preset.holdings)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer ${toneClasses}`}
                >
                  <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
              Portfolio Builder ({holdings.length}/6 NSE Stocks)
            </span>

            <button
              type="button"
              onClick={handleAddStock}
              disabled={holdings.length >= 6}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Stock</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {holdings.map((holding, idx) => {
              const meta = NSE_STOCKS.find(
                (s) => s.displaySymbol.toUpperCase() === holding.symbol.toUpperCase()
              );
              return (
                <div
                  key={`${holding.symbol}-${idx}`}
                  className="flex flex-wrap sm:flex-nowrap items-center gap-2 rounded-xl border border-white/10 bg-navy-950/75 p-2.5"
                >
                  <select
                    aria-label={`Select stock ${idx + 1}`}
                    value={holding.symbol}
                    onChange={(e) => handleSymbolChange(idx, e.target.value)}
                    className="min-w-[130px] flex-1 rounded-lg border border-white/10 bg-navy-850 px-2.5 py-2 font-mono text-xs font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  >
                    {NSE_STOCKS.map((s) => {
                      const takenByOther =
                        selectedSymbols.has(s.displaySymbol.toUpperCase()) &&
                        s.displaySymbol.toUpperCase() !== holding.symbol.toUpperCase();
                      return (
                        <option
                          key={s.symbol}
                          value={s.displaySymbol}
                          disabled={takenByOther}
                        >
                          {s.displaySymbol} — {s.sector}
                        </option>
                      );
                    })}
                  </select>

                  <div className="relative w-28 sm:w-32 shrink-0">
                    <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-400">
                      ₹
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      aria-label={`Allocation for ${holding.symbol}`}
                      value={holding.allocation > 0 ? String(holding.allocation) : ''}
                      onChange={(e) => handleAllocationChange(idx, e.target.value)}
                      placeholder="50000"
                      className="w-full rounded-lg border border-white/10 bg-navy-850 py-2 pl-6 pr-2 font-mono text-xs font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                    />
                  </div>

                  {meta && (
                    <span className="hidden sm:inline-flex shrink-0 items-center rounded-md border border-white/10 bg-navy-900 px-2 py-1 font-mono text-[10px] text-slate-300">
                      {meta.sector} · β {meta.beta.toFixed(2)}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => handleRemoveStock(idx)}
                    disabled={holdings.length <= 1}
                    aria-label={`Remove ${holding.symbol}`}
                    className="rounded-lg border border-white/10 bg-navy-900 p-2 text-slate-400 hover:border-rose-500/40 hover:text-rose-300 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>

          {validHoldingsCount < 3 && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200"
            >
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
              <span>
                Add at least 3 NSE stocks with positive allocations (3–6 stocks recommended) for a full correlation and crash stress test.
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 rounded-2xl border border-slate-700/60 bg-navy-900/80 p-5 backdrop-blur-sm shadow-xl space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3.5">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Diversification Health Score
              </span>
              <div className="mt-1 flex items-center gap-2.5">
                <span
                  data-testid="diversification-score"
                  className={`font-mono text-3xl font-extrabold ${gradeStyles.score}`}
                >
                  {stressResult.diversificationScore}
                  <span className="text-xs text-slate-500 font-normal">/100</span>
                </span>
                <span
                  data-testid="diversification-grade"
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase ${gradeStyles.badge}`}
                >
                  <GradeIcon className="h-3 w-3" aria-hidden="true" />
                  {stressResult.diversificationGrade}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-navy-950/80 px-3 py-2 text-right">
              <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                Portfolio Beta
              </span>
              <span
                data-testid="weighted-beta-pill"
                className={`font-mono text-sm font-bold ${
                  stressResult.weightedBeta > 1.25
                    ? 'text-rose-400'
                    : stressResult.weightedBeta > 1.05
                    ? 'text-amber-300'
                    : 'text-emerald-300'
                }`}
              >
                {stressResult.weightedBeta.toFixed(2)}x Nifty
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Sector Weight Breakdown (40% Ceiling)
            </span>

            {stressResult.sectorExposures.map((sec) => (
              <div key={sec.sector} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-sans font-semibold text-slate-200 flex items-center gap-1.5">
                    <span>{sec.sector}</span>
                    <span className="text-[10px] text-slate-500">
                      ({sec.stockCount} {sec.stockCount === 1 ? 'stock' : 'stocks'})
                    </span>
                  </span>
                  <span
                    className={`font-bold ${
                      sec.isOverConcentrated ? 'text-rose-400' : 'text-emerald-300'
                    }`}
                  >
                    {sec.weightPercent.toFixed(1)}% ({formatINR(sec.allocation)})
                  </span>
                </div>

                <div className="h-2.5 w-full overflow-hidden rounded-full bg-navy-950 ring-1 ring-white/10">
                  <div
                    className={`h-full transition-all duration-500 ${
                      sec.isOverConcentrated ? 'bg-rose-500' : 'bg-emerald-400'
                    }`}
                    style={{ width: `${Math.min(100, sec.weightPercent)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {stressResult.concentrationWarnings.length > 0 ? (
            <div
              data-testid="concentration-warnings"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 space-y-1.5"
            >
              <span className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-rose-300">
                <Flame className="h-3.5 w-3.5 text-rose-400" aria-hidden="true" />
                Hidden Correlation Alerts
              </span>
              <ul className="space-y-1 text-xs text-rose-100">
                {stressResult.concentrationWarnings.map((warn, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-rose-400 mt-0.5">•</span>
                    <span>{warn}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2.5 text-xs font-semibold text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              <span>No single sector exceeds the 40% concentration limit.</span>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-2xl border border-slate-700/60 bg-navy-900/80 p-5 backdrop-blur-sm shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3.5">
              <div className="flex items-center gap-2.5">
                <TrendingDown className="h-5 w-5 text-rose-400 shrink-0" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-bold text-white">Interactive Nifty Crash Simulator</h3>
                  <p className="text-[11px] text-slate-400">
                    Beta-adjusted drawdown &amp; breakeven recovery math
                  </p>
                </div>
              </div>

              <div
                role="group"
                aria-label="Nifty Crash Scenario"
                className="inline-flex rounded-xl bg-navy-950/90 border border-white/10 p-1 gap-1"
              >
                {SCENARIO_OPTIONS.map((opt) => {
                  const active = scenario === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setScenario(opt.value)}
                      className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                        active
                          ? 'border border-rose-500/50 bg-rose-500/20 text-rose-200'
                          : 'border border-transparent text-slate-400 hover:bg-white/5 hover:text-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono">
              <div className="rounded-xl border border-white/10 bg-navy-950/75 p-3">
                <span className="block text-[10px] font-sans text-slate-400">Current Portfolio</span>
                <span className="mt-0.5 block text-sm font-bold text-white">
                  {formatINR(stressResult.totalPortfolioValue)}
                </span>
              </div>

              <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3">
                <span className="block text-[10px] font-sans text-rose-200">Est. Crash Loss</span>
                <span
                  data-testid="crash-total-loss"
                  className="mt-0.5 block text-sm font-extrabold text-rose-400"
                >
                  -{formatINR(stressResult.totalRupeeDrawdown)} (-{stressResult.totalDrawdownPercent.toFixed(1)}%)
                </span>
              </div>

              <div className="rounded-xl border border-white/10 bg-navy-950/75 p-3">
                <span className="block text-[10px] font-sans text-slate-400">Post-Crash Value</span>
                <span className="mt-0.5 block text-sm font-bold text-cyan-300">
                  {formatINR(stressResult.postCrashPortfolioValue)}
                </span>
              </div>

              <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3">
                <span className="block text-[10px] font-sans text-amber-200">Gain to Recover</span>
                <span
                  data-testid="crash-recovery-gain"
                  className="mt-0.5 block text-sm font-extrabold text-amber-300"
                >
                  +{stressResult.requiredRecoveryGainPercent.toFixed(1)}%
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Per-Holding Drawdown Impact (Sorted by Highest Risk)
              </span>

              <div className="space-y-2">
                {stressResult.holdingImpacts.map((impact) => {
                  const barPct =
                    stressResult.totalRupeeDrawdown > 0
                      ? (impact.rupeeDrawdown / stressResult.totalRupeeDrawdown) * 100
                      : 0;
                  return (
                    <div
                      key={impact.symbol}
                      className="rounded-xl border border-white/10 bg-navy-950/75 p-3 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-extrabold text-white">
                            {impact.symbol}
                          </span>
                          <span className="rounded bg-white/5 border border-white/10 px-1.5 py-0.5 text-[10px] text-slate-300">
                            {impact.sector}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">
                            β {impact.beta.toFixed(2)} · {formatINR(impact.allocation)} ({impact.weightPercent.toFixed(1)}%)
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs font-bold text-rose-400">
                            -{formatINR(impact.rupeeDrawdown)} (-{impact.estimatedDropPercent.toFixed(1)}%)
                          </span>
                          <button
                            type="button"
                            onClick={() => onAuditStock(impact.symbol)}
                            className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-1 text-[10px] font-bold text-cyan-200 hover:bg-cyan-500/20 transition cursor-pointer"
                          >
                            <span>Audit Stock</span>
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-navy-900">
                        <div
                          className="h-full bg-gradient-to-r from-amber-400 to-rose-500 transition-all duration-500"
                          style={{ width: `${Math.min(100, barPct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-emerald-500/30 bg-navy-950/70 p-4 space-y-2">
              <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                <Activity className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                Rebalancing Action Plan
              </span>
              <ul className="space-y-1.5 text-xs text-slate-200">
                {stressResult.rebalancingTips.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
                    <span className="leading-relaxed">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PortfolioStressTest;
