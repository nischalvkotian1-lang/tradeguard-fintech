import React, { useState, useRef } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Upload,
  X,
  Search,
  Sparkles,
  ArrowRight,
  Loader2,
  Image as ImageIcon,
  MessageSquareWarning,
  CheckCircle2,
  Info,
} from 'lucide-react';
import {
  analyzeTip,
  extractTipFromImage,
  TipAnalysisResult,
  TrapLevel,
} from '../utils/tipAnalyzer';

export interface TipAuditorProps {
  onRunPositionAudit: (ticker: string) => void;
  className?: string;
}

interface DemoPreset {
  id: string;
  label: string;
  badge: string;
  tone: 'red' | 'amber' | 'emerald';
  text: string;
}

const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'operator-trap',
    label: 'WhatsApp Operator Tip',
    badge: 'Trap Demo',
    tone: 'red',
    text: "URGENT INSIDER CALL: Buy SUZLON immediately! 100% sure shot upper circuit tomorrow blast. Operator accumulation confirmed, target ₹120 — double your money, don't miss!",
  },
  {
    id: 'finfluencer-hype',
    label: 'Finfluencer Hype Post',
    badge: 'Hype Demo',
    tone: 'amber',
    text: 'Next multibagger alert! TITAN looking strong on festive jewelry demand. Aggressive target ₹5200 over 3 months.',
  },
  {
    id: 'bluechip-share',
    label: 'Blue-Chip Share (TCS)',
    badge: 'Safe Demo',
    tone: 'emerald',
    text: 'Reviewed TCS Q3 earnings update. Steady order book, 24.5% operating margin, net cash balance sheet. Reasonable accumulation around ₹3850 with target ₹4250 over 12 months.',
  },
];

function formatINR(val: number | null): string {
  if (val == null || !Number.isFinite(val)) return 'N/A';
  return `₹${new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(val)}`;
}

export const TipAuditor: React.FC<TipAuditorProps> = ({
  onRunPositionAudit,
  className = '',
}) => {
  const [tipText, setTipText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAuditing, setIsAuditing] = useState(false);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<TipAnalysisResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelected = (file: File | null) => {
    if (!file) return;
    const validTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      setInputError('Please upload a PNG, JPG, or WEBP screenshot image.');
      return;
    }
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setInputError(null);
    setFallbackNotice(null);
  };

  const handleRemoveImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setFallbackNotice(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0] ?? null;
    handleFileSelected(file);
  };

  const handlePresetClick = (preset: DemoPreset) => {
    setTipText(preset.text);
    setInputError(null);
    setFallbackNotice(null);
    const result = analyzeTip({ rawText: preset.text });
    setAnalysis(result);
  };

  const handleLoadSampleScreenshot = async () => {
    setInputError(null);
    setFallbackNotice(null);
    setIsAuditing(true);
    try {
      const response = await fetch('/demo-whatsapp-tip.jpg');
      if (!response.ok) {
        setInputError('Unable to load sample WhatsApp screenshot.');
        return;
      }
      const blob = await response.blob();
      const sampleFile = new File([blob], 'demo-whatsapp-tip.jpg', {
        type: blob.type || 'image/jpeg',
      });
      handleFileSelected(sampleFile);
      const outcome = await extractTipFromImage(sampleFile);
      if (outcome.ok && outcome.extracted) {
        setTipText(outcome.extracted.extractedText);
        const result = analyzeTip({
          rawText: outcome.extracted.extractedText,
          ticker: outcome.extracted.ticker,
          companyName: outcome.extracted.companyName,
          claimedTargetPrice: outcome.extracted.claimedTargetPrice,
          claimedTimeframe: outcome.extracted.claimedTimeframe,
          urgencyPhrases: outcome.extracted.urgencyPhrases,
        });
        setAnalysis(result);
      }
    } catch {
      setInputError('Unable to load sample WhatsApp screenshot.');
    } finally {
      setIsAuditing(false);
    }
  };

  const handleAudit = async () => {
    const trimmed = tipText.trim();
    setFallbackNotice(null);
    if (!trimmed && !selectedFile) {
      setInputError('Paste a WhatsApp/Telegram tip message or upload a screenshot first.');
      return;
    }

    setIsAuditing(true);
    setInputError(null);

    try {
      if (selectedFile) {
        const outcome = await extractTipFromImage(selectedFile);
        if (outcome.ok && outcome.extracted) {
          setFallbackNotice(null);
          const combinedText = [trimmed, outcome.extracted.extractedText]
            .filter(Boolean)
            .join('\n')
            .trim();
          if (outcome.extracted.extractedText && !trimmed) {
            setTipText(outcome.extracted.extractedText);
          }
          const result = analyzeTip({
            rawText: combinedText || outcome.extracted.extractedText,
            ticker: outcome.extracted.ticker,
            companyName: outcome.extracted.companyName,
            claimedTargetPrice: outcome.extracted.claimedTargetPrice,
            claimedTimeframe: outcome.extracted.claimedTimeframe,
            urgencyPhrases: outcome.extracted.urgencyPhrases,
          });
          setAnalysis(result);
          return;
        }

        if (outcome.fallbackNotice) {
          setFallbackNotice(outcome.fallbackNotice);
        }

        if (!trimmed) {
          return;
        }
      }

      const result = analyzeTip({ rawText: trimmed });
      setAnalysis(result);
    } finally {
      setIsAuditing(false);
    }
  };

  const trapTheme = (level: TrapLevel) => {
    switch (level) {
      case 'HIGH PROBABILITY TRAP':
        return {
          container: 'border-rose-500/45 bg-rose-500/10 ring-1 ring-rose-500/30',
          badge: 'border-rose-500/50 bg-rose-500/20 text-rose-200',
          scoreText: 'text-rose-400 text-glow-red',
          icon: ShieldAlert,
          iconColor: 'text-rose-400',
          subtitle: 'Severe manipulation & fundamental mismatch detected. Capital protection alert.',
        };
      case 'SUSPICIOUS HYPE':
        return {
          container: 'border-amber-500/45 bg-amber-500/10 ring-1 ring-amber-500/30',
          badge: 'border-amber-500/50 bg-amber-500/20 text-amber-200',
          scoreText: 'text-amber-300',
          icon: AlertTriangle,
          iconColor: 'text-amber-400',
          subtitle: 'Promotional hype or aggressive target detected. Verify sizing before entry.',
        };
      case 'LOW RISK':
        return {
          container: 'border-emerald-500/45 bg-emerald-500/10 ring-1 ring-emerald-500/30',
          badge: 'border-emerald-500/50 bg-emerald-500/20 text-emerald-200',
          scoreText: 'text-emerald-300 text-glow-green',
          icon: ShieldCheck,
          iconColor: 'text-emerald-400',
          subtitle: 'No operator hype triggers detected; backed by strong 4-pillar NSE fundamentals.',
        };
    }
  };

  const activeTheme = analysis ? trapTheme(analysis.trapLevel) : null;
  const StatusIcon = activeTheme?.icon ?? ShieldAlert;

  return (
    <section
      aria-labelledby="tip-auditor-heading"
      className={`grid gap-6 lg:grid-cols-12 items-start ${className}`}
    >
      <div className="lg:col-span-5 rounded-2xl border border-slate-700/60 bg-navy-900/80 p-5 backdrop-blur-sm shadow-xl space-y-5">
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-400/30 text-amber-300">
            <MessageSquareWarning className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 id="tip-auditor-heading" className="text-sm font-bold text-white">
                Tip-to-Trap Scam & Screenshot Auditor
              </h2>
              <span className="rounded bg-amber-500/15 border border-amber-400/30 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-amber-300">
                Layer 1 Firewall
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Cross-check WhatsApp, Telegram & finfluencer tips against NSE fundamentals
            </p>
          </div>
        </div>

        <div>
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Demo Presets (One-Click Audit)
          </span>
          <div className="flex flex-wrap gap-2">
            {DEMO_PRESETS.map((preset) => {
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
                  onClick={() => handlePresetClick(preset)}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer ${toneClasses}`}
                >
                  <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="tip-text-input"
            className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-300"
          >
            <span>Forwarded Tip Message</span>
            {tipText.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setTipText('');
                  setInputError(null);
                  setFallbackNotice(null);
                }}
                className="text-[11px] text-slate-400 hover:text-white transition"
              >
                Clear text
              </button>
            )}
          </label>
          <textarea
            id="tip-text-input"
            rows={5}
            value={tipText}
            onChange={(e) => {
              setTipText(e.target.value);
              setInputError(null);
              setFallbackNotice(null);
            }}
            placeholder="Paste a forwarded WhatsApp / Telegram tip or finfluencer post (e.g., 'Buy SUZLON 100% sure shot upper circuit target ₹120')..."
            className="w-full rounded-xl border border-white/10 bg-navy-850 p-3 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus:border-cyan-400/60 transition"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-300">
              Screenshot Upload (Optional · PNG / JPG / WEBP)
            </span>
            <button
              type="button"
              onClick={handleLoadSampleScreenshot}
              disabled={isAuditing}
              className="inline-flex items-center gap-1 rounded-md border border-amber-400/35 bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/20 transition cursor-pointer disabled:opacity-60"
            >
              <ImageIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>Sample Screenshot</span>
            </button>
          </div>

          {!previewUrl ? (
            <div
              role="button"
              tabIndex={0}
              aria-label="Upload tip screenshot image"
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`flex flex-col items-center justify-center rounded-xl border border-dashed p-5 text-center transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                isDragging
                  ? 'border-emerald-400 bg-emerald-500/10'
                  : 'border-slate-700 bg-navy-850/60 hover:border-slate-500 hover:bg-navy-850'
              }`}
            >
              <Upload className="h-6 w-6 text-amber-300 mb-2" aria-hidden="true" />
              <p className="text-xs font-semibold text-slate-200">
                Drop tip screenshot here or click to browse
              </p>
              <p className="text-[10px] text-slate-500 mt-1">
                Supports WhatsApp, Telegram, or X/YouTube screenshot captures
              </p>
            </div>
          ) : (
            <div className="relative rounded-xl border border-white/15 bg-navy-850 p-3">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <ImageIcon className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
                  <span className="truncate text-xs font-medium text-slate-200">
                    {selectedFile?.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  aria-label="Remove uploaded screenshot"
                  className="rounded-lg border border-white/10 bg-navy-900 p-1 text-slate-400 hover:text-rose-300 hover:border-rose-500/40 transition"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <img
                src={previewUrl}
                alt="Uploaded stock tip screenshot preview"
                className="max-h-44 w-full rounded-lg object-contain bg-navy-950 border border-white/5"
              />
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => handleFileSelected(e.target.files?.[0] ?? null)}
            className="hidden"
          />
        </div>

        {inputError && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" aria-hidden="true" />
            <span>{inputError}</span>
          </div>
        )}

        {fallbackNotice && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200"
          >
            <Info className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" aria-hidden="true" />
            <span>{fallbackNotice}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleAudit}
          disabled={isAuditing}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-3 text-sm font-bold text-navy-950 shadow-lg shadow-emerald-500/20 transition hover:from-emerald-400 hover:to-teal-500 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer"
        >
          {isAuditing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Auditing Tip & Fundamentals...</span>
            </>
          ) : (
            <>
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Audit Tip for Traps</span>
            </>
          )}
        </button>
      </div>

      <div className="lg:col-span-7">
        {!analysis ? (
          <div className="rounded-2xl border border-dashed border-slate-700/70 bg-navy-900/50 p-10 text-center flex flex-col items-center justify-center min-h-[420px]">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10 border border-amber-400/25 mb-4">
              <ShieldAlert className="h-7 w-7 text-amber-300" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-white">Trap Alert Card Ready</h3>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-slate-400">
              Select a Demo Preset on the left or paste any forwarded stock message to verify claimed upside, detect operator manipulation triggers, and cross-check NSE 4-Pillar fundamentals.
            </p>
          </div>
        ) : (
          <div
            role="status"
            aria-live="polite"
            data-testid="trap-alert-card"
            className={`rounded-2xl border p-5 sm:p-6 shadow-2xl backdrop-blur-md space-y-5 animate-slide-in ${activeTheme?.container}`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-4">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-950/70 border border-white/10">
                  <StatusIcon className={`h-6 w-6 ${activeTheme?.iconColor}`} aria-hidden="true" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      data-testid="trap-level-badge"
                      className={`rounded-full border px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider ${activeTheme?.badge}`}
                    >
                      {analysis.trapLevel}
                    </span>
                    {analysis.ticker && (
                      <span className="rounded bg-navy-950/80 border border-white/10 px-2 py-0.5 font-mono text-xs font-bold text-white">
                        {analysis.ticker}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-300 mt-1.5">{activeTheme?.subtitle}</p>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-navy-950/80 px-4 py-2.5 text-left sm:text-right shrink-0">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Trap Risk Score
                </span>
                <span
                  data-testid="trap-risk-score"
                  className={`font-mono text-2xl font-extrabold ${activeTheme?.scoreText}`}
                >
                  {analysis.trapRiskScore}
                  <span className="text-xs text-slate-500 font-normal">/100</span>
                </span>
              </div>
            </div>

            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Detected Manipulation & Urgency Triggers
              </span>
              {analysis.urgencyPhrases.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {analysis.urgencyPhrases.map((phrase) => (
                    <span
                      key={phrase}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[11px] font-bold uppercase ${
                        analysis.trapLevel === 'HIGH PROBABILITY TRAP'
                          ? 'border-rose-500/45 bg-rose-500/20 text-rose-200'
                          : 'border-amber-500/45 bg-amber-500/20 text-amber-200'
                      }`}
                    >
                      <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                      {phrase}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  No scam or urgency triggers detected
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-white/10 bg-navy-950/75 p-4 space-y-2.5">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  What the Tip Claims
                </span>
                <div className="space-y-2 text-xs font-mono">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400 font-sans">Detected Stock</span>
                    <span className="font-bold text-white text-right">
                      {analysis.ticker
                        ? `${analysis.ticker}${analysis.isVerifiedNseStock ? ' (NSE)' : ' (Unverified)'}`
                        : 'Not Identified'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400 font-sans">Claimed Target</span>
                    <span className="font-bold text-amber-300">
                      {formatINR(analysis.claimedTargetPrice)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400 font-sans">Implied Upside</span>
                    <span
                      className={`font-bold ${
                        analysis.impliedUpsidePercent != null && analysis.impliedUpsidePercent > 35
                          ? 'text-rose-400'
                          : 'text-slate-200'
                      }`}
                    >
                      {analysis.impliedUpsidePercent != null
                        ? `${analysis.impliedUpsidePercent >= 0 ? '+' : ''}${analysis.impliedUpsidePercent}%`
                        : 'N/A'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400 font-sans">Urgency Triggers</span>
                    <span className="font-bold text-slate-200">
                      {analysis.urgencyPhrases.length} detected
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-navy-950/75 p-4 space-y-2.5">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  What NSE Fundamentals Show
                </span>
                <div className="space-y-2 text-xs font-mono">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400 font-sans">4-Pillar Score</span>
                    <span className="font-bold text-white">
                      {analysis.fourPillarScore != null ? `${analysis.fourPillarScore}/100` : 'Unverified'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400 font-sans">P/E Ratio</span>
                    <span className="font-bold text-slate-200">
                      {analysis.fundamentals?.peRatio != null
                        ? `${analysis.fundamentals.peRatio.toFixed(1)}x`
                        : 'N/A'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400 font-sans">ROE %</span>
                    <span className="font-bold text-slate-200">
                      {analysis.fundamentals?.roe != null
                        ? `${analysis.fundamentals.roe.toFixed(1)}%`
                        : 'N/A'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400 font-sans">Debt-to-Equity</span>
                    <span className="font-bold text-slate-200">
                      {analysis.fundamentals?.debtToEquity != null
                        ? analysis.fundamentals.debtToEquity.toFixed(2)
                        : 'N/A'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-1.5">
                    <span className="text-slate-400 font-sans">Fundamental Verdict</span>
                    <span
                      className={`font-bold ${
                        analysis.fundamentals?.verdict === 'APPROVED'
                          ? 'text-emerald-300'
                          : analysis.fundamentals?.verdict === 'BLOCKED'
                          ? 'text-rose-400'
                          : 'text-amber-300'
                      }`}
                    >
                      {analysis.fundamentals?.verdict ?? 'UNVERIFIED'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-navy-950/60 p-4">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Claim vs. Reality Breakdown
              </span>
              <ul className="space-y-1.5 text-xs text-slate-200">
                {analysis.mismatchReasons.map((reason, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span
                      className={`mt-1 h-1.5 w-1.5 rounded-full shrink-0 ${
                        analysis.trapLevel === 'LOW RISK'
                          ? 'bg-emerald-400'
                          : analysis.trapLevel === 'SUSPICIOUS HYPE'
                          ? 'bg-amber-400'
                          : 'bg-rose-400'
                      }`}
                    />
                    <span className="leading-relaxed">{reason}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <span className="text-[11px] text-slate-400 font-mono">
                {analysis.currentMarketPrice != null
                  ? `Verified Baseline CMP: ${formatINR(analysis.currentMarketPrice)}`
                  : 'Deterministic NSE Firewall Check'}
              </span>

              {analysis.ticker && (
                <button
                  type="button"
                  onClick={() => onRunPositionAudit(analysis.ticker!)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-4 py-2.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25 hover:border-emerald-300 transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer"
                >
                  <span>Run Full Position-Size Audit</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default TipAuditor;
