import React, { useState } from 'react';
import {
  ShieldAlert,
  MessageCircle,
  MessageSquare,
  Copy,
  Check,
  X,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react';
import {
  HouseholdSettings,
  InterventionEvaluation,
  buildPartnerAlertMessage,
  buildWhatsAppShareUrl,
  buildSmsShareUrl,
  sanitizeIndianPhone,
} from '../utils/householdGuard';

export interface AccountabilityModalProps {
  isOpen: boolean;
  ticker: string;
  stockScore: number;
  proposedRiskAmount: number;
  cumulativeMonthlyRisk: number;
  evaluation: InterventionEvaluation;
  settings: HouseholdSettings;
  onCancelTrade: () => void;
  onDismiss: () => void;
  onOpenFamilySettings?: () => void;
}

function formatINR(val: number): string {
  const safe = Number.isFinite(val) ? val : 0;
  return `₹${new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe)}`;
}

export const AccountabilityModal: React.FC<AccountabilityModalProps> = ({
  isOpen,
  ticker,
  stockScore,
  proposedRiskAmount,
  cumulativeMonthlyRisk,
  evaluation,
  settings,
  onCancelTrade,
  onDismiss,
  onOpenFamilySettings,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const partnerDisplay = settings.partnerName.trim() || settings.partnerRelation || 'Partner';
  const sanitizedPhone = sanitizeIndianPhone(settings.partnerPhone);

  const alertMessage = buildPartnerAlertMessage({
    partnerName: settings.partnerName,
    partnerRelation: settings.partnerRelation,
    ticker,
    stockScore,
    proposedRiskAmount,
    cumulativeMonthlyRisk,
    monthlyLossCap: settings.monthlyLossCap,
    reasons: evaluation.reasons,
  });

  const whatsappUrl = buildWhatsAppShareUrl(settings.partnerPhone, alertMessage);
  const smsUrl = buildSmsShareUrl(settings.partnerPhone, alertMessage);

  const handleCopyAlert = async () => {
    try {
      await navigator.clipboard.writeText(alertMessage);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = alertMessage;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch {}
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="accountability-modal-title"
      data-testid="accountability-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto"
    >
      <div className="w-full max-w-xl rounded-2xl border border-rose-500/50 bg-navy-950 shadow-2xl ring-1 ring-amber-500/30 overflow-hidden animate-slide-in my-auto">
        <div className="border-b border-rose-500/30 bg-gradient-to-r from-rose-950/90 via-navy-900 to-amber-950/70 p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-300">
                <ShieldAlert className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h2
                  id="accountability-modal-title"
                  className="text-base font-extrabold text-white tracking-tight"
                >
                  Household Second-Signature Required
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">{evaluation.headline}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onDismiss}
              aria-label="Close accountability modal"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {evaluation.reasons.includes('BLOCKED_SCORE') && (
              <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/50 bg-rose-500/25 px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase text-rose-200">
                <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                BLOCKED STOCK &lt; 40/100 ({stockScore}/100)
              </span>
            )}
            {evaluation.reasons.includes('CAP_EXCEEDED') && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/50 bg-amber-500/25 px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase text-amber-200">
                <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                MONTHLY LOSS CAP BREACHED (+{formatINR(evaluation.overCapAmount)})
              </span>
            )}
          </div>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 font-mono">
            <div className="rounded-xl border border-white/10 bg-navy-900/90 p-3">
              <span className="block text-[10px] font-sans uppercase tracking-wider text-slate-400">
                Proposed Max Loss
              </span>
              <span className="mt-0.5 block text-sm font-bold text-rose-400">
                {formatINR(proposedRiskAmount)}
              </span>
            </div>

            <div className="rounded-xl border border-white/10 bg-navy-900/90 p-3">
              <span className="block text-[10px] font-sans uppercase tracking-wider text-slate-400">
                Monthly Risk After Trade
              </span>
              <span className="mt-0.5 block text-sm font-bold text-amber-300">
                {formatINR(evaluation.cumulativeRiskAfterTrade)}
              </span>
            </div>

            <div className="rounded-xl border border-white/10 bg-navy-900/90 p-3">
              <span className="block text-[10px] font-sans uppercase tracking-wider text-slate-400">
                Monthly Cap
              </span>
              <span className="mt-0.5 block text-sm font-bold text-emerald-300">
                {formatINR(settings.monthlyLossCap)}
              </span>
            </div>
          </div>

          {!settings.partnerName.trim() && !sanitizedPhone && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
              <span>No accountability partner configured yet — alert uses generic share link.</span>
              {onOpenFamilySettings && (
                <button
                  type="button"
                  onClick={onOpenFamilySettings}
                  className="shrink-0 font-bold underline hover:text-white cursor-pointer"
                >
                  Configure Partner
                </button>
              )}
            </div>
          )}

          <div className="rounded-2xl rounded-tl-sm border border-emerald-500/30 bg-[#0b1f1a]/90 p-4">
            <div className="flex items-center justify-between gap-2 mb-2 text-[10px] font-mono text-emerald-300/80">
              <span>
                Partner Alert: {partnerDisplay}
                {sanitizedPhone ? ` (+${sanitizedPhone})` : ''}
              </span>
              <span>WhatsApp / SMS Ready</span>
            </div>
            <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-100 max-h-44 overflow-y-auto">
              {alertMessage}
            </pre>
          </div>

          <div className="space-y-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-3 text-xs font-extrabold text-navy-950 shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-500 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Send to {partnerDisplay} on WhatsApp</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={smsUrl}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-navy-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-navy-800 hover:text-white transition"
              >
                <MessageSquare className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                <span>Send via SMS</span>
              </a>

              <button
                type="button"
                onClick={handleCopyAlert}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-navy-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-navy-800 hover:text-white transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    <span className="text-emerald-300">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span>Copy Alert Text</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="border-t border-white/10 pt-3 flex flex-col sm:flex-row items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={onCancelTrade}
              className="w-full sm:w-auto rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-xs font-bold text-rose-200 hover:bg-rose-500/25 transition cursor-pointer"
            >
              Stand Down &amp; Cancel Trade (Recommended)
            </button>

            <button
              type="button"
              onClick={onDismiss}
              className="text-xs font-medium text-slate-400 hover:text-slate-200 underline transition cursor-pointer"
            >
              Dismiss &amp; Return to Audit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountabilityModal;
