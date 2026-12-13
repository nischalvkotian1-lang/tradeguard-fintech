import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Lock,
  Unlock,
  Timer,
  Flame,
  AlertTriangle,
  CheckCircle2,
  Eye,
} from 'lucide-react';
import { BehaviorGuardResult } from '../utils/behaviorGuard';

export type GuardRevealMode = 'locked' | 'unlocked_safe' | 'unlocked_full';

export interface BehaviorPrecheckStripProps {
  recentLossStreak: number;
  onChangeLossStreak: (streak: number) => void;
  simulateFomoSpike: boolean;
  onToggleSimulateFomoSpike: () => void;
  className?: string;
}

export const BehaviorPrecheckStrip: React.FC<BehaviorPrecheckStripProps> = ({
  recentLossStreak,
  onChangeLossStreak,
  simulateFomoSpike,
  onToggleSimulateFomoSpike,
  className = '',
}) => {
  const streakOptions = [
    { label: 'None', value: 0 },
    { label: '1 Loss', value: 1 },
    { label: '2+ Loss Streak', value: 2 },
  ];

  return (
    <div
      className={`rounded-2xl border border-slate-700/60 bg-navy-900/75 p-4 backdrop-blur-sm space-y-3 ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <ShieldAlert className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
          Behavioral Pre-Check
        </span>
        <span className="rounded bg-amber-500/15 border border-amber-400/30 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-amber-300">
          Layer 2
        </span>
      </div>

      <div>
        <span className="block text-[11px] font-medium text-slate-400 mb-1.5">
          Recent Loss Streak
        </span>
        <div
          role="group"
          aria-label="Recent Loss Streak"
          className="grid grid-cols-3 gap-1.5 rounded-xl bg-navy-950/90 border border-white/10 p-1"
        >
          {streakOptions.map((opt) => {
            const active =
              opt.value === 2 ? recentLossStreak >= 2 : recentLossStreak === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeLossStreak(opt.value)}
                className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer ${
                  active
                    ? opt.value >= 2
                      ? 'border border-rose-500/50 bg-rose-500/20 text-rose-200'
                      : 'border border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                    : 'border border-transparent text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-navy-950/60 px-3 py-2">
        <div className="min-w-0">
          <span className="block text-[11px] font-semibold text-slate-200">
            Simulate FOMO Spike (+9.5%)
          </span>
          <span className="block text-[10px] text-slate-500">
            Demo circuit breaker on any stock
          </span>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={simulateFomoSpike}
          aria-label="Simulate FOMO Spike (+9.5%)"
          onClick={onToggleSimulateFomoSpike}
          className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer ${
            simulateFomoSpike
              ? 'border-amber-400/60 bg-amber-500/80'
              : 'border-white/15 bg-navy-800'
          }`}
        >
          <span
            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition ${
              simulateFomoSpike ? 'translate-x-4' : 'translate-x-1'
            }`}
          />
        </button>
      </div>
    </div>
  );
};

export interface BehaviorGuardPanelProps {
  result: BehaviorGuardResult;
  baseRecommendedShares: number;
  baseCapitalAllocated: number;
  maxPlannedLoss: number;
  guardMode: GuardRevealMode;
  onUnlockSafe: () => void;
  onSelectFullSize: () => void;
  onSelectSafeSize: () => void;
  resetSignal: string;
  className?: string;
}

function formatINR(val: number): string {
  return `₹${new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(val) ? val : 0)}`;
}

export const BehaviorGuardPanel: React.FC<BehaviorGuardPanelProps> = ({
  result,
  baseRecommendedShares,
  baseCapitalAllocated,
  maxPlannedLoss,
  guardMode,
  onUnlockSafe,
  onSelectFullSize,
  onSelectSafeSize,
  resetSignal,
  className = '',
}) => {
  const [ackNoChasing, setAckNoChasing] = useState(false);
  const [ackAcceptLoss, setAckAcceptLoss] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(result.coolingOffSeconds || 15);

  useEffect(() => {
    setAckNoChasing(false);
    setAckAcceptLoss(false);
    setTimerRunning(false);
    setSecondsLeft(result.coolingOffSeconds || 15);
  }, [resetSignal, result.coolingOffSeconds]);

  useEffect(() => {
    if (!timerRunning) return;
    if (secondsLeft <= 0) {
      setTimerRunning(false);
      onUnlockSafe();
      return;
    }
    const id = setTimeout(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearTimeout(id);
  }, [timerRunning, secondsLeft, onUnlockSafe]);

  const handleCheckChange = (nextNoChasing: boolean, nextAcceptLoss: boolean) => {
    setAckNoChasing(nextNoChasing);
    setAckAcceptLoss(nextAcceptLoss);
    if (nextNoChasing && nextAcceptLoss && guardMode === 'locked') {
      onUnlockSafe();
    }
  };

  if (result.status === 'CLEAR') {
    return (
      <div
        role="status"
        aria-live="polite"
        data-testid="behavior-guard-clear-pill"
        className={`flex items-center justify-between gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-semibold text-emerald-300 ${className}`}
      >
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          <span>Behavioral Guard: Clear — Discipline Intact</span>
        </div>
        <span className="font-mono text-[10px] text-emerald-400/80 uppercase tracking-wider">
          100% Size Authorized
        </span>
      </div>
    );
  }

  const isUnlocked = guardMode !== 'locked';

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="behavior-guard-active-card"
      className={`rounded-2xl border border-rose-500/45 bg-gradient-to-br from-rose-950/45 via-navy-900/95 to-amber-950/35 p-5 shadow-2xl ring-1 ring-amber-500/25 space-y-4 animate-slide-in ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-white/10 pb-3.5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 border border-rose-400/40 text-rose-300">
            {isUnlocked ? (
              <Unlock className="h-5 w-5 text-amber-300" aria-hidden="true" />
            ) : (
              <Lock className="h-5 w-5 text-rose-400" aria-hidden="true" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="rounded-full border border-rose-500/50 bg-rose-500/20 px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-wider text-rose-200">
                Circuit Breaker Active
              </span>
              <span className="rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-amber-200">
                {isUnlocked ? 'Unlocked — Choose Size' : '50% Auto-Throttle Engaged'}
              </span>
            </div>
            <h3 className="text-sm font-bold text-white mt-1">
              Behavioral FOMO & Revenge-Trade Guard
            </h3>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          {result.activeTriggers.map((trigger) => (
            <span
              key={trigger.id}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-wide ${
                trigger.severity === 'CRITICAL'
                  ? 'border-rose-500/50 bg-rose-500/20 text-rose-200'
                  : 'border-amber-400/50 bg-amber-500/20 text-amber-200'
              }`}
            >
              <Flame className="h-3 w-3 shrink-0" aria-hidden="true" />
              {trigger.title}
            </span>
          ))}
        </div>

        <ul className="space-y-1.5 rounded-xl border border-white/10 bg-navy-950/75 p-3 text-xs text-slate-200">
          {result.activeTriggers.map((trigger) => (
            <li key={trigger.id} className="flex items-start gap-2">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-400 mt-0.5" aria-hidden="true" />
              <span className="leading-snug">{trigger.reason}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-xl border border-white/10 bg-navy-950/70 p-3.5">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Standard Size
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span
              className={`font-mono text-lg font-bold ${
                guardMode === 'unlocked_full'
                  ? 'text-cyan-300'
                  : 'line-through text-slate-500'
              }`}
            >
              {baseRecommendedShares} Shares
            </span>
            <span className="font-mono text-xs text-slate-400">
              ({formatINR(baseCapitalAllocated)})
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-300">
            Protected Size (50% Cut)
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span
              data-testid="throttled-shares-value"
              className="font-mono text-lg font-extrabold text-emerald-300"
            >
              {result.throttledShares} Shares
            </span>
            <span className="font-mono text-xs text-emerald-200/80">
              ({formatINR(result.throttledCapital)})
            </span>
          </div>
        </div>
      </div>

      {!isUnlocked ? (
        <div className="rounded-xl border border-amber-400/30 bg-navy-950/85 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-bold text-amber-200">
              Dual Unlock Required to Reveal Original Full Size
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              Check both boxes OR wait 15s
            </span>
          </div>

          <div className="space-y-2 text-xs text-slate-200">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={ackNoChasing}
                onChange={(e) => handleCheckChange(e.target.checked, ackAcceptLoss)}
                className="mt-0.5 h-4 w-4 rounded border-slate-600 bg-navy-900 text-emerald-400 focus:ring-cyan-400"
              />
              <span>
                I confirm I am not chasing a sudden price spike or trying to recover a recent loss.
              </span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={ackAcceptLoss}
                onChange={(e) => handleCheckChange(ackNoChasing, e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-600 bg-navy-900 text-emerald-400 focus:ring-cyan-400"
              />
              <span>
                I accept the exact maximum rupee loss ({formatINR(maxPlannedLoss)}) if my stop-loss is triggered today.
              </span>
            </label>
          </div>

          <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-white/10">
            <button
              type="button"
              disabled={timerRunning}
              onClick={() => {
                setSecondsLeft(result.coolingOffSeconds || 15);
                setTimerRunning(true);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-400/45 bg-amber-500/15 px-3.5 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/25 disabled:opacity-70 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer"
            >
              <Timer className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {timerRunning
                  ? `Cooling Off... ${secondsLeft}s remaining`
                  : 'Start 15s Cooling-Off Timer'}
              </span>
            </button>

            <span className="text-[11px] text-slate-400 font-mono">
              Active summary defaults to Safe 50% ({result.throttledShares} shares)
            </span>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-emerald-400/35 bg-navy-950/85 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Cooling-Off Guard Unlocked — Active mode:{' '}
              {guardMode === 'unlocked_full'
                ? `Original Full Size (${baseRecommendedShares} shares)`
                : `Safe 50% Size (${result.throttledShares} shares)`}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onSelectSafeSize}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                guardMode === 'unlocked_safe'
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                  : 'border-white/15 bg-navy-900 text-slate-300 hover:text-white'
              }`}
            >
              Proceed with Safe 50% Size (Recommended)
            </button>
            <button
              type="button"
              onClick={onSelectFullSize}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                guardMode === 'unlocked_full'
                  ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                  : 'border-white/15 bg-navy-900 text-slate-300 hover:text-white'
              }`}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reveal Original Full Quantity</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BehaviorGuardPanel;
