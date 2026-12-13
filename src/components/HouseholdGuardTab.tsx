import React from 'react';
import {
  Users,
  ShieldCheck,
  ShieldAlert,
  Wallet,
  Phone,
  UserCheck,
  Trash2,
  RotateCcw,
  Sparkles,
  MessageCircle,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  HouseholdSettings,
  LoggedTradeRisk,
  PartnerRelation,
  HOUSEHOLD_CAP_PRESETS,
  DEMO_FAMILY_PROFILE,
  sanitizeIndianPhone,
  buildPartnerAlertMessage,
  buildWhatsAppShareUrl,
} from '../utils/householdGuard';

export interface HouseholdGuardTabProps {
  settings: HouseholdSettings;
  onUpdateSettings: (next: HouseholdSettings) => void;
  loggedTrades: LoggedTradeRisk[];
  onRemoveTrade: (id: string) => void;
  onResetLedger: () => void;
  className?: string;
}

function formatINR(val: number): string {
  const safe = Number.isFinite(val) ? val : 0;
  return `₹${new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe)}`;
}

function formatIntINR(val: number): string {
  const safe = Number.isFinite(val) ? Math.floor(val) : 0;
  return `₹${new Intl.NumberFormat('en-IN').format(safe)}`;
}

const RELATION_OPTIONS: PartnerRelation[] = ['Spouse', 'Parent', 'Sibling', 'Mentor'];

export const HouseholdGuardTab: React.FC<HouseholdGuardTabProps> = ({
  settings,
  onUpdateSettings,
  loggedTrades,
  onRemoveTrade,
  onResetLedger,
  className = '',
}) => {
  const cumulativeRisk = Number(
    loggedTrades.reduce((sum, item) => sum + item.riskAmount, 0).toFixed(2)
  );
  const monthlyCap = Math.max(0, settings.monthlyLossCap);
  const remainingHeadroom = Math.max(0, Number((monthlyCap - cumulativeRisk).toFixed(2)));
  const utilizationPct =
    monthlyCap > 0
      ? Number(((cumulativeRisk / monthlyCap) * 100).toFixed(1))
      : cumulativeRisk > 0
      ? 100
      : 0;
  const clampedBarPct = Math.min(100, Math.max(0, utilizationPct));

  const meterTone =
    utilizationPct >= 100
      ? {
          bar: 'bg-rose-500',
          text: 'text-rose-400',
          badge: 'border-rose-500/40 bg-rose-500/15 text-rose-200',
          label: 'Cap Reached / Exceeded',
        }
      : utilizationPct >= 65
      ? {
          bar: 'bg-amber-400',
          text: 'text-amber-300',
          badge: 'border-amber-500/40 bg-amber-500/15 text-amber-200',
          label: 'Approaching Cap',
        }
      : {
          bar: 'bg-emerald-400',
          text: 'text-emerald-300',
          badge: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200',
          label: 'Healthy Headroom',
        };

  const sanitizedPhone = sanitizeIndianPhone(settings.partnerPhone);
  const isValidIndianMobile = /^91[6-9]\d{9}$/.test(sanitizedPhone);

  const sampleAlertMessage = buildPartnerAlertMessage({
    partnerName: settings.partnerName,
    partnerRelation: settings.partnerRelation,
    ticker: 'SUZLON',
    stockScore: 36,
    proposedRiskAmount: 6000,
    cumulativeMonthlyRisk: cumulativeRisk,
    monthlyLossCap: monthlyCap,
    reasons:
      cumulativeRisk + 6000 > monthlyCap
        ? ['BLOCKED_SCORE', 'CAP_EXCEEDED']
        : ['BLOCKED_SCORE'],
  });

  const testWhatsAppUrl = buildWhatsAppShareUrl(settings.partnerPhone, sampleAlertMessage);

  const handleCapInputChange = (raw: string) => {
    const digits = raw.replace(/[^0-9]/g, '');
    if (!digits) {
      onUpdateSettings({ ...settings, monthlyLossCap: 0 });
      return;
    }
    const parsed = Math.min(10000000, parseInt(digits, 10));
    onUpdateSettings({ ...settings, monthlyLossCap: parsed });
  };

  return (
    <section
      aria-labelledby="household-guard-heading"
      className={`grid gap-6 lg:grid-cols-12 items-start ${className}`}
    >
      <div className="lg:col-span-6 space-y-6">
        <div className="rounded-2xl border border-slate-700/60 bg-navy-900/80 p-5 backdrop-blur-sm shadow-xl space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-300">
                <Users className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 id="household-guard-heading" className="text-sm font-bold text-white">
                    Household Second-Signature Guardrail
                  </h2>
                  <span className="rounded bg-emerald-500/15 border border-emerald-400/30 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                    Layer 3 Firewall
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Monthly rupee loss cap & family accountability alerts
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onUpdateSettings({ ...DEMO_FAMILY_PROFILE })}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-500/20 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer self-start sm:self-auto"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Load Demo Family Profile</span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-navy-950/70 p-3.5">
            <div className="flex items-center gap-2.5 min-w-0">
              {settings.isEnabled ? (
                <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
              ) : (
                <ShieldAlert className="h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
              )}
              <div className="min-w-0">
                <span className="block text-xs font-bold text-white">
                  Household Second-Signature Active
                </span>
                <span className="block text-[11px] text-slate-400">
                  Triggers partner alert on BLOCKED (&lt;40) or over-cap trades
                </span>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={settings.isEnabled}
              aria-label="Household Second-Signature Active"
              onClick={() =>
                onUpdateSettings({ ...settings, isEnabled: !settings.isEnabled })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer ${
                settings.isEnabled
                  ? 'border-emerald-400/60 bg-emerald-500/80'
                  : 'border-white/15 bg-navy-800'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
                  settings.isEnabled ? 'translate-x-5' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div>
            <label
              htmlFor="household-loss-cap-input"
              className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-300"
            >
              <span className="flex items-center gap-1.5">
                <Wallet className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                Monthly Household Loss Cap (₹)
              </span>
              <span className="font-mono text-[11px] text-emerald-300 font-semibold">
                {formatIntINR(settings.monthlyLossCap)}
              </span>
            </label>

            <input
              id="household-loss-cap-input"
              type="text"
              inputMode="numeric"
              value={settings.monthlyLossCap > 0 ? String(settings.monthlyLossCap) : ''}
              onChange={(e) => handleCapInputChange(e.target.value)}
              placeholder="15000"
              className="w-full rounded-xl border border-white/10 bg-navy-850 px-3.5 py-2.5 font-mono text-sm font-semibold text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus:border-cyan-400/60 transition"
            />

            <div className="mt-2.5 flex flex-wrap gap-2">
              {HOUSEHOLD_CAP_PRESETS.map((preset) => {
                const active = settings.monthlyLossCap === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onUpdateSettings({ ...settings, monthlyLossCap: preset })}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer ${
                      active
                        ? 'border-emerald-400/70 bg-emerald-400/15 text-emerald-200'
                        : 'border-white/10 bg-navy-850 text-slate-300 hover:border-white/20 hover:text-white'
                    }`}
                  >
                    {formatIntINR(preset)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label
                htmlFor="partner-name-input"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300"
              >
                <UserCheck className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                Accountability Partner Name
              </label>
              <input
                id="partner-name-input"
                type="text"
                value={settings.partnerName}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, partnerName: e.target.value })
                }
                placeholder="e.g. Priya Sharma"
                className="w-full rounded-xl border border-white/10 bg-navy-850 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              />
            </div>

            <div>
              <label
                htmlFor="partner-relation-select"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Partner Relation
              </label>
              <select
                id="partner-relation-select"
                value={settings.partnerRelation}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    partnerRelation: e.target.value as PartnerRelation,
                  })
                }
                className="w-full rounded-xl border border-white/10 bg-navy-850 px-3 py-2 text-xs text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                {RELATION_OPTIONS.map((rel) => (
                  <option key={rel} value={rel}>
                    {rel}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="partner-phone-input"
              className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-300"
            >
              <span className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                WhatsApp / Mobile Number (India)
              </span>
              {sanitizedPhone && (
                <span
                  className={`font-mono text-[10px] font-semibold ${
                    isValidIndianMobile ? 'text-emerald-300' : 'text-amber-300'
                  }`}
                >
                  {isValidIndianMobile ? `Valid: +${sanitizedPhone}` : `Formatted: +${sanitizedPhone}`}
                </span>
              )}
            </label>
            <input
              id="partner-phone-input"
              type="tel"
              value={settings.partnerPhone}
              onChange={(e) =>
                onUpdateSettings({ ...settings, partnerPhone: e.target.value })
              }
              placeholder="+91 98765 43210"
              className="w-full rounded-xl border border-white/10 bg-navy-850 px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-700/60 bg-navy-900/80 p-5 backdrop-blur-sm shadow-xl space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white">Monthly Household Capital Meter</h3>
              <p className="text-[11px] text-slate-400">
                Tracks cumulative planned rupee risk across logged trades
              </p>
            </div>
            <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${meterTone.badge}`}>
              {meterTone.label}
            </span>
          </div>

          <div className="h-3 w-full overflow-hidden rounded-full bg-navy-950 ring-1 ring-white/10">
            <div
              className={`h-full transition-all duration-500 ${meterTone.bar}`}
              style={{ width: `${clampedBarPct}%` }}
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-xs font-mono">
            <div className="rounded-xl border border-white/10 bg-navy-950/70 p-3">
              <span className="block text-[10px] font-sans text-slate-400">Cumulative Risk</span>
              <span className={`text-sm font-bold ${meterTone.text}`}>
                {formatINR(cumulativeRisk)}
              </span>
            </div>
            <div className="rounded-xl border border-white/10 bg-navy-950/70 p-3">
              <span className="block text-[10px] font-sans text-slate-400">Monthly Cap</span>
              <span className="text-sm font-bold text-white">{formatINR(monthlyCap)}</span>
            </div>
            <div className="rounded-xl border border-white/10 bg-navy-950/70 p-3">
              <span className="block text-[10px] font-sans text-slate-400">Safe Headroom</span>
              <span className="text-sm font-bold text-emerald-300">
                {formatINR(remainingHeadroom)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-6 space-y-6">
        <div className="rounded-2xl border border-slate-700/60 bg-navy-900/80 p-5 backdrop-blur-sm shadow-xl space-y-4">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Live Partner Alert Preview</h3>
                <p className="text-[11px] text-slate-400">
                  Real-time WhatsApp message sent if a trade triggers intervention
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl rounded-tl-sm border border-emerald-500/30 bg-[#0b1f1a]/90 p-4 shadow-inner">
            <div className="flex items-center justify-between gap-2 mb-2 text-[10px] font-mono text-emerald-300/80">
              <span>
                To: {settings.partnerName.trim() || settings.partnerRelation} (
                {sanitizedPhone ? `+${sanitizedPhone}` : 'No number set'})
              </span>
              <span>WhatsApp Preview</span>
            </div>
            <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-100">
              {sampleAlertMessage}
            </pre>
          </div>

          <a
            href={testWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2.5 text-xs font-bold text-navy-950 shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-500 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Send Test Alert via WhatsApp</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="rounded-2xl border border-slate-700/60 bg-navy-900/80 p-5 backdrop-blur-sm shadow-xl space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white">Logged Monthly Risk History</h3>
              <p className="text-[11px] text-slate-400">
                {loggedTrades.length} trade{loggedTrades.length === 1 ? '' : 's'} logged this month
              </p>
            </div>
            <button
              type="button"
              onClick={onResetLedger}
              disabled={loggedTrades.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-navy-850 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:border-rose-500/40 hover:text-rose-200 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Monthly Ledger</span>
            </button>
          </div>

          {loggedTrades.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 bg-navy-950/50 p-6 text-center text-xs text-slate-400">
              No trades logged yet this month. Audit a stock in Trade Audit and click &ldquo;Log Trade Risk to Monthly Cap&rdquo;.
            </div>
          ) : (
            <ul className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {loggedTrades.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-navy-950/75 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-white">
                        {item.ticker}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                          item.status === 'FLAGGED'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        }`}
                      >
                        {item.status === 'FLAGGED' ? (
                          <AlertTriangle className="h-2.5 w-2.5" aria-hidden="true" />
                        ) : (
                          <CheckCircle2 className="h-2.5 w-2.5" aria-hidden="true" />
                        )}
                        {item.score}/100
                      </span>
                    </div>
                    <span className="block text-[10px] text-slate-500 mt-0.5">
                      {new Date(item.timestamp).toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="font-mono text-xs font-bold text-amber-300">
                      {formatINR(item.riskAmount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveTrade(item.id)}
                      aria-label={`Remove logged trade ${item.ticker}`}
                      className="rounded-lg border border-white/10 bg-navy-900 p-1.5 text-slate-400 hover:border-rose-500/40 hover:text-rose-300 transition cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
};

export default HouseholdGuardTab;
