export type PartnerRelation = 'Spouse' | 'Parent' | 'Sibling' | 'Mentor';

export interface HouseholdSettings {
  monthlyLossCap: number;
  partnerName: string;
  partnerRelation: PartnerRelation;
  partnerPhone: string;
  isEnabled: boolean;
}

export interface LoggedTradeRisk {
  id: string;
  ticker: string;
  riskAmount: number;
  score: number;
  timestamp: string;
  status: 'LOGGED' | 'FLAGGED';
}

export type InterventionReason = 'BLOCKED_SCORE' | 'CAP_EXCEEDED';

export interface InterventionEvaluation {
  requiresIntervention: boolean;
  reasons: InterventionReason[];
  headline: string;
  cumulativeRiskAfterTrade: number;
  remainingCapBeforeTrade: number;
  overCapAmount: number;
  utilizationPercent: number;
}

export interface HouseholdGuardInput {
  stockScore: number;
  proposedRiskAmount: number;
  cumulativeMonthlyRisk: number;
  monthlyLossCap: number;
  isEnabled: boolean;
}

export interface PartnerAlertParams {
  partnerName: string;
  partnerRelation: PartnerRelation;
  ticker: string;
  stockScore: number;
  proposedRiskAmount: number;
  cumulativeMonthlyRisk: number;
  monthlyLossCap: number;
  reasons: InterventionReason[];
}

export const HOUSEHOLD_SETTINGS_STORAGE_KEY = 'tradeguard_household_settings_v1';
export const HOUSEHOLD_LEDGER_STORAGE_KEY = 'tradeguard_household_ledger_v1';

export const HOUSEHOLD_CAP_PRESETS = [5000, 15000, 25000, 50000];

export const DEFAULT_HOUSEHOLD_SETTINGS: HouseholdSettings = {
  monthlyLossCap: 15000,
  partnerName: '',
  partnerRelation: 'Spouse',
  partnerPhone: '',
  isEnabled: true,
};

export const DEMO_FAMILY_PROFILE: HouseholdSettings = {
  monthlyLossCap: 15000,
  partnerName: 'Priya Sharma',
  partnerRelation: 'Spouse',
  partnerPhone: '+91 98765 43210',
  isEnabled: true,
};

function formatINR(val: number): string {
  const safe = Number.isFinite(val) ? val : 0;
  return `₹${new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe)}`;
}

export function sanitizeIndianPhone(rawPhone: string): string {
  const digitsOnly = (rawPhone || '').replace(/\D/g, '');
  if (!digitsOnly) return '';
  const withoutLeadingZero = digitsOnly.replace(/^0+/, '');
  if (!withoutLeadingZero) return '';
  if (/^\d{10}$/.test(withoutLeadingZero)) {
    return `91${withoutLeadingZero}`;
  }
  return withoutLeadingZero;
}

export function evaluateHouseholdGuard(input: HouseholdGuardInput): InterventionEvaluation {
  const stockScore = Number.isFinite(input.stockScore) ? input.stockScore : 0;
  const proposedRiskAmount = Math.max(
    0,
    Number.isFinite(input.proposedRiskAmount) ? input.proposedRiskAmount : 0
  );
  const cumulativeMonthlyRisk = Math.max(
    0,
    Number.isFinite(input.cumulativeMonthlyRisk) ? input.cumulativeMonthlyRisk : 0
  );
  const monthlyLossCap = Math.max(
    0,
    Number.isFinite(input.monthlyLossCap) ? input.monthlyLossCap : 0
  );

  const reasons: InterventionReason[] = [];
  if (stockScore < 40) {
    reasons.push('BLOCKED_SCORE');
  }

  const cumulativeRiskAfterTrade = Number((cumulativeMonthlyRisk + proposedRiskAmount).toFixed(2));
  if (cumulativeRiskAfterTrade > monthlyLossCap) {
    reasons.push('CAP_EXCEEDED');
  }

  const requiresIntervention = Boolean(input.isEnabled && reasons.length > 0);
  const remainingCapBeforeTrade = Number(
    Math.max(0, monthlyLossCap - cumulativeMonthlyRisk).toFixed(2)
  );
  const overCapAmount = Number(
    Math.max(0, cumulativeRiskAfterTrade - monthlyLossCap).toFixed(2)
  );
  const utilizationPercent =
    monthlyLossCap > 0
      ? Number(((cumulativeRiskAfterTrade / monthlyLossCap) * 100).toFixed(1))
      : cumulativeRiskAfterTrade > 0
      ? 100
      : 0;

  let headline = 'Within Household Capital Guardrails';
  if (reasons.includes('BLOCKED_SCORE') && reasons.includes('CAP_EXCEEDED')) {
    headline = 'Blocked Fundamental Score & Monthly Loss Cap Breached';
  } else if (reasons.includes('BLOCKED_SCORE')) {
    headline = 'Blocked Fundamental Score (< 40/100) Requires Second Signature';
  } else if (reasons.includes('CAP_EXCEEDED')) {
    headline = 'Monthly Household Loss Cap Breached';
  }

  return {
    requiresIntervention,
    reasons,
    headline,
    cumulativeRiskAfterTrade,
    remainingCapBeforeTrade,
    overCapAmount,
    utilizationPercent,
  };
}

export function buildPartnerAlertMessage(params: PartnerAlertParams): string {
  const greetingName = params.partnerName.trim() || params.partnerRelation;
  const ticker = (params.ticker || 'NSE STOCK').trim().toUpperCase();
  const score = Math.round(Number.isFinite(params.stockScore) ? params.stockScore : 0);
  const proposedLoss = Math.max(
    0,
    Number.isFinite(params.proposedRiskAmount) ? params.proposedRiskAmount : 0
  );
  const cumulative = Math.max(
    0,
    Number.isFinite(params.cumulativeMonthlyRisk) ? params.cumulativeMonthlyRisk : 0
  );
  const cap = Math.max(
    0,
    Number.isFinite(params.monthlyLossCap) ? params.monthlyLossCap : 0
  );
  const projectedTotal = cumulative + proposedLoss;

  const reasonLines: string[] = [];
  if (params.reasons.includes('BLOCKED_SCORE')) {
    reasonLines.push(
      `• Stock scored ${score}/100 (BLOCKED — below 40/100 safety threshold)`
    );
  }
  if (params.reasons.includes('CAP_EXCEEDED')) {
    reasonLines.push(
      `• Monthly household loss cap exceeded (${formatINR(projectedTotal)} vs ${formatINR(cap)} cap)`
    );
  }
  if (reasonLines.length === 0) {
    reasonLines.push('• Guardrail test alert triggered for household capital review');
  }

  return [
    `Hi ${greetingName},`,
    '',
    `TradeGuard Household Second-Signature Alert:`,
    `• Stock: ${ticker}`,
    `• 4-Pillar Score: ${score}/100`,
    `• Proposed Max Rupee Loss: ${formatINR(proposedLoss)}`,
    `• Monthly Risk After Trade: ${formatINR(projectedTotal)} / ${formatINR(cap)} cap`,
    '',
    'Why this trade was flagged:',
    ...reasonLines,
    '',
    'Please review before I commit capital to this trade.',
  ].join('\n');
}

export function buildWhatsAppShareUrl(phone: string, message: string): string {
  const sanitizedPhone = sanitizeIndianPhone(phone);
  const encodedText = encodeURIComponent(message || '');
  if (sanitizedPhone) {
    return `https://wa.me/${sanitizedPhone}?text=${encodedText}`;
  }
  return `https://wa.me/?text=${encodedText}`;
}

export function buildSmsShareUrl(phone: string, message: string): string {
  const sanitizedPhone = sanitizeIndianPhone(phone);
  const encodedBody = encodeURIComponent(message || '');
  if (sanitizedPhone) {
    return `sms:+${sanitizedPhone}?body=${encodedBody}`;
  }
  return `sms:?body=${encodedBody}`;
}

export function loadHouseholdSettings(): HouseholdSettings {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return DEFAULT_HOUSEHOLD_SETTINGS;
    }
    const raw = window.localStorage.getItem(HOUSEHOLD_SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_HOUSEHOLD_SETTINGS;
    const parsed = JSON.parse(raw);
    const validRelations: PartnerRelation[] = ['Spouse', 'Parent', 'Sibling', 'Mentor'];
    const relation = validRelations.includes(parsed?.partnerRelation)
      ? parsed.partnerRelation
      : 'Spouse';
    const cap = Number(parsed?.monthlyLossCap);
    return {
      monthlyLossCap: Number.isFinite(cap) && cap >= 0 ? cap : DEFAULT_HOUSEHOLD_SETTINGS.monthlyLossCap,
      partnerName: typeof parsed?.partnerName === 'string' ? parsed.partnerName : '',
      partnerRelation: relation,
      partnerPhone: typeof parsed?.partnerPhone === 'string' ? parsed.partnerPhone : '',
      isEnabled: typeof parsed?.isEnabled === 'boolean' ? parsed.isEnabled : true,
    };
  } catch {
    return DEFAULT_HOUSEHOLD_SETTINGS;
  }
}

export function saveHouseholdSettings(settings: HouseholdSettings): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(HOUSEHOLD_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {}
}

export function loadLoggedTrades(): LoggedTradeRisk[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return [];
    }
    const raw = window.localStorage.getItem(HOUSEHOLD_LEDGER_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is LoggedTradeRisk =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.ticker === 'string' &&
        typeof item.riskAmount === 'number' &&
        Number.isFinite(item.riskAmount) &&
        typeof item.score === 'number' &&
        typeof item.timestamp === 'string'
    );
  } catch {
    return [];
  }
}

export function saveLoggedTrades(trades: LoggedTradeRisk[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(HOUSEHOLD_LEDGER_STORAGE_KEY, JSON.stringify(trades));
  } catch {}
}
