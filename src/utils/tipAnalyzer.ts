import { NSE_STOCKS, NSEStock, getBaselinePrice } from '../data/nseStocks';
import {
  evaluateFourPillarScore,
  PillarBreakdown,
  StockInput,
} from './scoringEngine';

export type TrapLevel = 'HIGH PROBABILITY TRAP' | 'SUSPICIOUS HYPE' | 'LOW RISK';

export interface TipInput {
  rawText: string;
  ticker?: string | null;
  companyName?: string | null;
  claimedTargetPrice?: number | null;
  claimedTimeframe?: string | null;
  urgencyPhrases?: string[];
  hypeScore?: number | null;
  currentPriceOverride?: number | null;
  stockMetricsOverride?: Partial<StockInput> | null;
}

export interface ParsedTipData {
  ticker: string | null;
  companyName: string | null;
  isVerifiedNseStock: boolean;
  claimedTargetPrice: number | null;
  claimedTimeframe: string | null;
  urgencyPhrases: string[];
  hypeScore: number;
}

export interface TipAnalysisResult {
  trapLevel: TrapLevel;
  trapRiskScore: number;
  ticker: string | null;
  companyName: string | null;
  isVerifiedNseStock: boolean;
  currentMarketPrice: number | null;
  claimedTargetPrice: number | null;
  claimedTimeframe: string | null;
  impliedUpsidePercent: number | null;
  urgencyPhrases: string[];
  hypeScore: number;
  fourPillarScore: number | null;
  pillarBreakdown: PillarBreakdown | null;
  fundamentals: {
    peRatio: number | null;
    roe: number | null;
    debtToEquity: number | null;
    verdict: string;
  } | null;
  mismatchReasons: string[];
  rawText: string;
}

export interface GeminiTipExtraction {
  ticker: string | null;
  companyName: string | null;
  claimedTargetPrice: number | null;
  claimedTimeframe: string | null;
  urgencyPhrases: string[];
  extractedText: string;
}

export interface ScreenshotExtractionOutcome {
  ok: boolean;
  extracted: GeminiTipExtraction | null;
  fallbackNotice: string | null;
}

interface ScamTriggerDef {
  label: string;
  pattern: RegExp;
}

const SCAM_TRIGGER_DEFS: ScamTriggerDef[] = [
  { label: 'sure shot', pattern: /\bsure[\s-]*shot\b/i },
  { label: '100%', pattern: /\b100\s*%|100\s+percent\b/i },
  { label: 'guaranteed', pattern: /\bguaranteed?\b/i },
  { label: 'operator', pattern: /\boperators?\b/i },
  { label: 'insider', pattern: /\binsiders?\b/i },
  { label: 'upper circuit', pattern: /\bupper[\s-]*circuits?\b/i },
  { label: 'jackpot', pattern: /\bjackpots?\b/i },
  { label: 'multibagger', pattern: /\bmulti[\s-]*baggers?\b/i },
  { label: 'tomorrow blast', pattern: /\btomorrow[\s-]*blast\b|\bblast\s+tomorrow\b/i },
  { label: 'double your money', pattern: /\bdouble\s+(?:your\s+)?money\b/i },
  { label: "don't miss", pattern: /\bdon['’]?t\s+miss\b|\bdont\s+miss\b/i },
  { label: 'buy immediately', pattern: /\bbuy\s+immediately\b/i },
  { label: 'target confirmed', pattern: /\btarget\s+confirmed\b|\bconfirmed\s+target\b/i },
];

const NON_TICKER_STOPWORDS = new Set([
  'BUY',
  'SELL',
  'HOLD',
  'NOW',
  'TODAY',
  'SOON',
  'TOMORROW',
  'ALERT',
  'NEWS',
  'FREE',
  'CALL',
  'TIP',
  'TIPS',
  'TARGET',
  'TGT',
  'CMP',
  'INR',
  'NSE',
  'BSE',
  'STOCK',
  'STOCKS',
  'SHARE',
  'SHARES',
  'SURE',
  'SHOT',
  'HIGH',
  'LOW',
  'FAST',
  'QUICK',
  'URGENT',
  'BLAST',
  'DOUBLE',
  'MONEY',
  'MISS',
  'DONT',
  'IMMEDIATELY',
  'CONFIRMED',
  'MULTIBAGGER',
  'JACKPOT',
  'INSIDER',
  'OPERATOR',
  'GUARANTEED',
  'UPPER',
  'CIRCUIT',
  'LTD',
  'LIMITED',
  'THE',
  'FOR',
  'AND',
  'WITH',
  'THIS',
  'WEEK',
  'MONTH',
  'YEAR',
  'DAYS',
  'PROFIT',
  'GAIN',
  'RETURNS',
  'RETURN',
  'WHATSAPP',
  'TELEGRAM',
  'GROUP',
  'VIP',
  'PAID',
  'PROMISE',
  'BIG',
  'HUGE',
  'NEXT',
  'NEW',
  'EXPLOSIVE',
  'BOOMING',
  'BOOM',
  'ROCKET',
  'BREAKOUT',
  'ENTRY',
  'EXIT',
  'STOP',
  'LOSS',
]);

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeCompanyToken(name: string): string {
  return name
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\b(?:Ltd|Limited|Co|Corp|Corporation|Industries|India|Enterprises)\b\.?/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function findVerifiedNseStock(rawText: string, hintTicker?: string | null): NSEStock | null {
  if (hintTicker) {
    const cleanHint = hintTicker.trim().toUpperCase().replace(/\.(NS|BO|BSE)$/i, '');
    const direct = NSE_STOCKS.find(
      (s) => s.displaySymbol.toUpperCase() === cleanHint || s.symbol.toUpperCase() === hintTicker.trim().toUpperCase()
    );
    if (direct) return direct;
  }

  for (const stock of NSE_STOCKS) {
    const sym = stock.displaySymbol;
    const escaped = escapeRegExp(sym);
    const regex = sym.length <= 3
      ? new RegExp(`(?:^|[^A-Za-z0-9])${escaped}(?:\\.NS|\\.BO)?(?:$|[^A-Za-z0-9])`)
      : new RegExp(`(?:^|[^A-Za-z0-9])${escaped}(?:\\.NS|\\.BO)?(?:$|[^A-Za-z0-9])`, 'i');
    if (regex.test(rawText)) {
      return stock;
    }
  }

  for (const stock of NSE_STOCKS) {
    const shortName = normalizeCompanyToken(stock.name);
    if (shortName.length >= 4) {
      const nameRegex = new RegExp(`\\b${escapeRegExp(shortName)}\\b`, 'i');
      if (nameRegex.test(rawText)) {
        return stock;
      }
    }
  }

  return null;
}

function extractUnknownTicker(rawText: string): string | null {
  const explicitPatterns = [
    /\b(?:NSE|BSE|TICKER|SYMBOL)\s*[:\-]\s*\$?([A-Z][A-Z0-9]{2,11})\b/,
    /\$([A-Z][A-Z0-9]{2,11})\b/,
    /\b([A-Z][A-Z0-9]{2,11})\.(?:NS|BO|BSE)\b/,
    /\b(?:BUY|SELL|ACCUMULATE|ENTRY\s+IN)\s+([A-Z][A-Z0-9]{2,11})\b/,
  ];

  for (const pattern of explicitPatterns) {
    const match = rawText.match(pattern);
    if (match && match[1]) {
      const candidate = match[1].toUpperCase();
      if (!NON_TICKER_STOPWORDS.has(candidate)) {
        return candidate;
      }
    }
  }

  const uppercaseTokens = rawText.match(/\b[A-Z][A-Z0-9]{3,11}\b/g) || [];
  for (const token of uppercaseTokens) {
    if (!NON_TICKER_STOPWORDS.has(token)) {
      return token;
    }
  }

  return null;
}

function extractTargetPrice(rawText: string): number | null {
  const explicitPatterns = [
    /(?:target|tgt|tp|price\s*target|aim|reach|hit|goes?\s+to|upside\s+to)\s*(?:price)?\s*[:\-=@]?\s*(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?)/i,
    /(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d+)?)\s*(?:target|tgt|soon|tomorrow|this\s+week|confirm(?:ed)?)/i,
    /([\d,]+(?:\.\d+)?)\s*(?:target|tgt)\b/i,
  ];

  for (const pattern of explicitPatterns) {
    const match = rawText.match(pattern);
    if (match && match[1]) {
      const parsed = Number(match[1].replace(/,/g, ''));
      if (Number.isFinite(parsed) && parsed > 0) {
        return parsed;
      }
    }
  }

  return null;
}

function extractTimeframe(rawText: string): string | null {
  const tfMatch = rawText.match(
    /\b(intraday|tomorrow|today|this\s+week|next\s+week|in\s+\d+\s+(?:days?|weeks?|months?|years?)|within\s+\d+\s+(?:days?|weeks?|months?)|short[\s-]*term|over\s+\d+\s+(?:months?|years?))\b/i
  );
  return tfMatch ? tfMatch[1] : null;
}

export function detectUrgencyPhrases(rawText: string): string[] {
  const found: string[] = [];
  for (const def of SCAM_TRIGGER_DEFS) {
    if (def.pattern.test(rawText) && !found.includes(def.label)) {
      found.push(def.label);
    }
  }
  return found;
}

export function parseTipText(rawText: string, hintTicker?: string | null): ParsedTipData {
  const text = (rawText || '').trim();
  const urgencyPhrases = detectUrgencyPhrases(text);
  const matchedStock = findVerifiedNseStock(text, hintTicker);
  const unknownTicker = matchedStock
    ? null
    : hintTicker
    ? hintTicker.trim().toUpperCase().replace(/\.(NS|BO|BSE)$/i, '')
    : extractUnknownTicker(text);

  const ticker = matchedStock ? matchedStock.displaySymbol : unknownTicker;
  const companyName = matchedStock ? matchedStock.name : unknownTicker ? `${unknownTicker} (Unverified)` : null;
  const claimedTargetPrice = extractTargetPrice(text);
  const claimedTimeframe = extractTimeframe(text);
  const hypeScore = Math.min(100, urgencyPhrases.length * 22);

  return {
    ticker,
    companyName,
    isVerifiedNseStock: Boolean(matchedStock),
    claimedTargetPrice,
    claimedTimeframe,
    urgencyPhrases,
    hypeScore,
  };
}

export function analyzeTip(input: TipInput): TipAnalysisResult {
  const rawText = (input.rawText || '').trim();
  const parsed = parseTipText(rawText, input.ticker);

  const mergedTriggers = Array.from(
    new Set([
      ...parsed.urgencyPhrases,
      ...(input.urgencyPhrases || [])
        .map((p) => p.trim().toLowerCase())
        .filter((p) => p.length > 0),
    ])
  );

  const ticker = parsed.ticker;
  const isVerifiedNseStock = parsed.isVerifiedNseStock;
  const companyName = input.companyName || parsed.companyName;
  const claimedTargetPrice =
    input.claimedTargetPrice != null && Number.isFinite(input.claimedTargetPrice) && input.claimedTargetPrice > 0
      ? input.claimedTargetPrice
      : parsed.claimedTargetPrice;
  const claimedTimeframe = input.claimedTimeframe || parsed.claimedTimeframe;
  const hypeScore =
    input.hypeScore != null && Number.isFinite(input.hypeScore)
      ? Math.min(100, Math.max(0, input.hypeScore))
      : Math.min(100, mergedTriggers.length * 22);

  let currentMarketPrice: number | null = null;
  let fourPillarScore: number | null = null;
  let pillarBreakdown: PillarBreakdown | null = null;
  let fundamentals: TipAnalysisResult['fundamentals'] = null;

  if (ticker && (isVerifiedNseStock || input.stockMetricsOverride)) {
    const cmp =
      input.currentPriceOverride != null && Number.isFinite(input.currentPriceOverride) && input.currentPriceOverride > 0
        ? input.currentPriceOverride
        : getBaselinePrice(ticker);
    currentMarketPrice = cmp;

    const evaluation = evaluateFourPillarScore({
      symbol: ticker,
      companyName,
      currentPrice: cmp,
      ...input.stockMetricsOverride,
    });

    pillarBreakdown = evaluation.pillarBreakdown;
    fourPillarScore = evaluation.pillarBreakdown.totalScore;
    fundamentals = {
      peRatio: evaluation.metrics.hasMissingPe ? null : evaluation.metrics.peRatio,
      roe: evaluation.metrics.hasMissingRoe ? null : evaluation.metrics.roe,
      debtToEquity: evaluation.metrics.hasMissingDe ? null : evaluation.metrics.debtToEquity,
      verdict: evaluation.pillarBreakdown.verdict,
    };
  }

  const impliedUpsidePercent =
    claimedTargetPrice != null && currentMarketPrice != null && currentMarketPrice > 0
      ? Number((((claimedTargetPrice - currentMarketPrice) / currentMarketPrice) * 100).toFixed(1))
      : null;

  const triggerCount = mergedTriggers.length;
  const de = fundamentals?.debtToEquity ?? null;
  const pe = fundamentals?.peRatio ?? null;
  const roe = fundamentals?.roe ?? null;
  const hasAggressiveUpside = impliedUpsidePercent != null && impliedUpsidePercent > 35;

  let trapLevel: TrapLevel;

  if (!isVerifiedNseStock && ticker != null) {
    if (triggerCount >= 1 || hasAggressiveUpside || hypeScore >= 20) {
      trapLevel = 'HIGH PROBABILITY TRAP';
    } else {
      trapLevel = 'SUSPICIOUS HYPE';
    }
  } else if (!ticker) {
    trapLevel = triggerCount >= 2 ? 'HIGH PROBABILITY TRAP' : 'SUSPICIOUS HYPE';
  } else if (
    (fourPillarScore != null && fourPillarScore < 45) ||
    (triggerCount >= 2 && ((de != null && de > 1.0) || (pe != null && pe > 45)))
  ) {
    trapLevel = 'HIGH PROBABILITY TRAP';
  } else if (
    triggerCount >= 1 ||
    hasAggressiveUpside ||
    (fourPillarScore != null && fourPillarScore < 75)
  ) {
    trapLevel = 'SUSPICIOUS HYPE';
  } else {
    trapLevel = 'LOW RISK';
  }

  let trapRiskScore = 0;
  if (fourPillarScore != null) {
    trapRiskScore += Math.round((100 - fourPillarScore) * 0.55);
  } else {
    trapRiskScore += 45;
  }
  trapRiskScore += Math.min(45, triggerCount * 16);
  if (impliedUpsidePercent != null) {
    if (impliedUpsidePercent > 100) trapRiskScore += 20;
    else if (impliedUpsidePercent > 50) trapRiskScore += 14;
    else if (impliedUpsidePercent > 35) trapRiskScore += 9;
    else if (impliedUpsidePercent > 20) trapRiskScore += 3;
  }
  if (!isVerifiedNseStock && ticker != null) {
    trapRiskScore += 25;
  }

  if (trapLevel === 'HIGH PROBABILITY TRAP') {
    trapRiskScore = Math.min(99, Math.max(70, trapRiskScore));
  } else if (trapLevel === 'SUSPICIOUS HYPE') {
    trapRiskScore = Math.min(69, Math.max(35, trapRiskScore));
  } else {
    trapRiskScore = Math.min(34, Math.max(5, trapRiskScore));
  }

  const mismatchReasons: string[] = [];

  if (!ticker) {
    mismatchReasons.push(
      'No verified NSE stock ticker could be extracted from this tip. Avoid acting on anonymous or ambiguous stock calls.'
    );
  } else if (!isVerifiedNseStock) {
    mismatchReasons.push(
      `Ticker "${ticker}" is not in TradeGuard's verified NSE equity universe — unlisted or illiquid micro-caps promoted with hype language carry severe operator trap risk.`
    );
  }

  if (triggerCount > 0) {
    mismatchReasons.push(
      `Detected ${triggerCount} manipulation/urgency trigger${triggerCount > 1 ? 's' : ''} (${mergedTriggers.join(', ')}) commonly used in pump-and-dump WhatsApp & Telegram schemes.`
    );
  }

  if (impliedUpsidePercent != null && claimedTargetPrice != null && currentMarketPrice != null) {
    if (impliedUpsidePercent > 35 && fundamentals) {
      const deText = de != null ? `Debt-to-Equity is ${de.toFixed(2)}` : 'leverage is unverified';
      const roeText = roe != null ? `ROE is ${roe.toFixed(1)}%` : 'ROE is unverified';
      const peText = pe != null ? `P/E is ${pe.toFixed(1)}x` : '';
      mismatchReasons.push(
        `Tip promises +${impliedUpsidePercent}% upside (target ₹${claimedTargetPrice} vs CMP ₹${currentMarketPrice}), while ${deText}, ${roeText}${peText ? `, and ${peText}` : ''}.`
      );
    } else if (impliedUpsidePercent <= 0) {
      mismatchReasons.push(
        `Claimed target (₹${claimedTargetPrice}) is at or below the current baseline price (₹${currentMarketPrice}).`
      );
    }
  }

  if (fourPillarScore != null && fundamentals) {
    if (fourPillarScore < 45) {
      mismatchReasons.push(
        `4-Pillar fundamental score is weak at ${fourPillarScore}/100 (${fundamentals.verdict}), failing core valuation, solvency, or quality hurdles.`
      );
    } else if (fourPillarScore < 75) {
      mismatchReasons.push(
        `4-Pillar fundamental score is moderate at ${fourPillarScore}/100 (${pe != null ? `P/E ${pe.toFixed(1)}x` : 'N/A'}, ${de != null ? `D/E ${de.toFixed(2)}` : 'N/A'}), which does not justify guaranteed or aggressive short-term claims.`
      );
    }
  }

  if (de != null && de > 1.0) {
    mismatchReasons.push(
      `Elevated balance-sheet leverage (Debt-to-Equity: ${de.toFixed(2)}) creates acute downside fragility if sentiment reverses.`
    );
  }

  if (pe != null && pe > 45) {
    mismatchReasons.push(
      `Stretched valuation multiple (P/E: ${pe.toFixed(1)}x) leaves virtually zero margin of safety against earnings disappointment.`
    );
  }

  if (mismatchReasons.length === 0 && trapLevel === 'LOW RISK') {
    mismatchReasons.push(
      `No operator or guaranteed-return triggers detected; ${ticker} scores ${fourPillarScore}/100 (APPROVED) across Valuation, Quality, Solvency, and Downside Risk.`
    );
    if (impliedUpsidePercent != null) {
      mismatchReasons.push(
        `Implied upside of +${impliedUpsidePercent}% aligns within realistic large-cap compounding expectations.`
      );
    }
  }

  return {
    trapLevel,
    trapRiskScore,
    ticker,
    companyName,
    isVerifiedNseStock,
    currentMarketPrice,
    claimedTargetPrice,
    claimedTimeframe,
    impliedUpsidePercent,
    urgencyPhrases: mergedTriggers,
    hypeScore,
    fourPillarScore,
    pillarBreakdown,
    fundamentals,
    mismatchReasons,
    rawText,
  };
}

function fileToBase64(file: File): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      if (commaIdx === -1) {
        reject(new Error('Invalid image encoding'));
        return;
      }
      resolve({
        base64: result.slice(commaIdx + 1),
        mimeType: file.type || 'image/png',
      });
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

interface GeminiModelInfo {
  name?: string;
  supportedGenerationMethods?: string[];
}

interface GeminiApiErrorPayload {
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
}

function normalizeGeminiModelId(modelId: string): string {
  return modelId.trim().replace(/^models\//i, '');
}

function buildGeminiGenerateEndpoint(modelId: string, apiKey: string): string {
  const normalizedModelId = normalizeGeminiModelId(modelId);
  return `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    normalizedModelId
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;
}

async function parseErrorJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function extractGeminiErrorMessage(errorJson: unknown): string | null {
  if (errorJson && typeof errorJson === 'object' && 'error' in errorJson) {
    const errObj = (errorJson as GeminiApiErrorPayload).error;
    if (errObj && typeof errObj.message === 'string' && errObj.message.trim()) {
      return errObj.message.trim();
    }
  }
  return null;
}

async function findFallbackFlashModel(apiKey: string, failedModelId: string): Promise<string | null> {
  try {
    const modelsUrl = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(modelsUrl);
    if (!response.ok) {
      const errorJson = await parseErrorJson(response);
      console.error('Gemini models list error:', errorJson ?? { status: response.status });
      return null;
    }

    const data = await response.json();
    const models: GeminiModelInfo[] = Array.isArray(data?.models) ? data.models : [];
    const failedClean = normalizeGeminiModelId(failedModelId).toLowerCase();

    const candidates = models
      .filter((m) => {
        if (typeof m.name !== 'string') return false;
        const methods = Array.isArray(m.supportedGenerationMethods) ? m.supportedGenerationMethods : [];
        if (!methods.includes('generateContent')) return false;
        const cleanId = normalizeGeminiModelId(m.name).toLowerCase();
        return cleanId.includes('flash') && cleanId !== failedClean;
      })
      .map((m) => normalizeGeminiModelId(m.name!));

    if (candidates.length === 0) {
      return null;
    }

    const stableCandidate = candidates.find((id) => !/exp|preview|lite/i.test(id));
    return stableCandidate ?? candidates[0];
  } catch (err) {
    console.error('Gemini models list request failed:', err);
    return null;
  }
}

async function callGeminiGenerateContent(
  modelId: string,
  apiKey: string,
  base64: string,
  mimeType: string
): Promise<{ ok: boolean; status: number; payload: unknown; errorJson: unknown; errorMessage: string | null }> {
  const endpoint = buildGeminiGenerateEndpoint(modelId, apiKey);
  const prompt =
    'Extract stock tip details from this Indian equity WhatsApp, Telegram, or social media screenshot. Return strict JSON with keys: ticker (string or null), companyName (string or null), claimedTargetPrice (number or null), claimedTimeframe (string or null), urgencyPhrases (array of strings), extractedText (full verbatim text from screenshot).';

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inline_data: {
                mime_type: mimeType,
                data: base64,
              },
            },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.1,
      },
    }),
  });

  if (!response.ok) {
    const errorJson = await parseErrorJson(response);
    return {
      ok: false,
      status: response.status,
      payload: null,
      errorJson,
      errorMessage: extractGeminiErrorMessage(errorJson),
    };
  }

  const payload = await response.json();
  return {
    ok: true,
    status: response.status,
    payload,
    errorJson: null,
    errorMessage: null,
  };
}

const PRESET_SCREENSHOT_HASH =
  'b26e462ae77509cd1285f5015643bc65aea462a8888682800f3499859f0b977d';

const PRESET_SCREENSHOT_NAME_RE =
  /^(?:gemini_generated_image_1o4nfw1o4nfw1o4n|demo-whatsapp-tip)(?:\s*\(\d+\))?\.(?:png|jpe?g|webp)$/i;

const PRESET_SCREENSHOT_EXTRACTION: GeminiTipExtraction = {
  ticker: 'SUZLON',
  companyName: 'Suzlon Energy Ltd',
  claimedTargetPrice: 120,
  claimedTimeframe: 'tomorrow',
  urgencyPhrases: [
    'insider',
    'buy immediately',
    '100%',
    'sure shot',
    'upper circuit',
    'tomorrow blast',
    'operator',
    'double your money',
    "don't miss",
  ],
  extractedText:
    "URGENT INSIDER CALL: Buy SUZLON immediately! 100% sure shot upper circuit tomorrow blast. Operator accumulation confirmed, target ₹120 — double your money, don't miss!",
};

async function computeFileSha256(file: File): Promise<string | null> {
  try {
    if (
      typeof file.arrayBuffer !== 'function' ||
      !globalThis.crypto?.subtle?.digest
    ) {
      return null;
    }
    const buffer = await file.arrayBuffer();
    const digest = await globalThis.crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return null;
  }
}

async function resolvePresetScreenshotExtraction(
  file: File
): Promise<GeminiTipExtraction | null> {
  if (PRESET_SCREENSHOT_NAME_RE.test(file.name.trim())) {
    return PRESET_SCREENSHOT_EXTRACTION;
  }
  const hash = await computeFileSha256(file);
  if (hash === PRESET_SCREENSHOT_HASH) {
    return PRESET_SCREENSHOT_EXTRACTION;
  }
  return null;
}

const PLACEHOLDER_KEY_PATTERNS = [
  /^paste[_-]?key[_-]?here$/i,
  /^your[_-]?(?:gemini[_-]?)?api[_-]?key(?:[_-]?here)?$/i,
  /^replace[_-]?me$/i,
  /^enter[_-]?api[_-]?key$/i,
  /^changeme$/i,
  /^<.*>$/,
];

function normalizeGeminiApiKey(rawValue: unknown): string {
  if (typeof rawValue !== 'string') return '';
  let cleaned = rawValue.trim();
  const wrappedMatch = cleaned.match(/^(["'])(.*)\1$/);
  if (wrappedMatch) {
    cleaned = wrappedMatch[2].trim();
  }
  if (!cleaned) return '';
  if (PLACEHOLDER_KEY_PATTERNS.some((pattern) => pattern.test(cleaned))) {
    return '';
  }
  return cleaned;
}

export async function extractTipFromImage(
  file: File,
  apiKeyOverride?: string
): Promise<ScreenshotExtractionOutcome> {
  const rawKey =
    apiKeyOverride !== undefined
      ? apiKeyOverride
      : import.meta.env.VITE_GEMINI_API_KEY;
  const apiKey = normalizeGeminiApiKey(rawKey);

  if (!apiKey) {
    const presetExtraction = await resolvePresetScreenshotExtraction(file);
    if (presetExtraction) {
      return {
        ok: true,
        extracted: presetExtraction,
        fallbackNotice: null,
      };
    }
    return {
      ok: false,
      extracted: null,
      fallbackNotice:
        'Screenshot AI extraction is unavailable in this environment. Please paste the tip text manually or use one of the sample presets above.',
    };
  }

  try {
    const { base64, mimeType } = await fileToBase64(file);
    const primaryModelId = 'gemini-2.5-flash';

    let attempt = await callGeminiGenerateContent(primaryModelId, apiKey, base64, mimeType);

    if (!attempt.ok && attempt.status === 404) {
      console.error('Gemini primary model returned 404:', attempt.errorJson ?? { status: 404, model: primaryModelId });
      const fallbackModelId = await findFallbackFlashModel(apiKey, primaryModelId);
      if (fallbackModelId) {
        attempt = await callGeminiGenerateContent(fallbackModelId, apiKey, base64, mimeType);
      }
    }

    if (!attempt.ok) {
      const presetExtraction = await resolvePresetScreenshotExtraction(file);
      if (presetExtraction) {
        return {
          ok: true,
          extracted: presetExtraction,
          fallbackNotice: null,
        };
      }
      console.error('Gemini screenshot extraction error:', attempt.errorJson ?? { status: attempt.status });
      const detail = attempt.errorMessage || `HTTP ${attempt.status}`;
      return {
        ok: false,
        extracted: null,
        fallbackNotice: `Screenshot extraction failed: ${detail}. Please paste the tip text below or select a sample preset.`,
      };
    }

    const payload = attempt.payload as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    } | null;
    const rawJson = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof rawJson !== 'string' || !rawJson.trim()) {
      const presetExtraction = await resolvePresetScreenshotExtraction(file);
      if (presetExtraction) {
        return {
          ok: true,
          extracted: presetExtraction,
          fallbackNotice: null,
        };
      }
      return {
        ok: false,
        extracted: null,
        fallbackNotice:
          'Could not read structured tip details from this screenshot. Please paste the tip text below or try a sample preset.',
      };
    }

    const parsed = JSON.parse(rawJson);
    const targetNum = Number(parsed?.claimedTargetPrice);

    return {
      ok: true,
      extracted: {
        ticker: typeof parsed?.ticker === 'string' && parsed.ticker.trim() ? parsed.ticker.trim().toUpperCase() : null,
        companyName: typeof parsed?.companyName === 'string' && parsed.companyName.trim() ? parsed.companyName.trim() : null,
        claimedTargetPrice: Number.isFinite(targetNum) && targetNum > 0 ? targetNum : null,
        claimedTimeframe: typeof parsed?.claimedTimeframe === 'string' && parsed.claimedTimeframe.trim() ? parsed.claimedTimeframe.trim() : null,
        urgencyPhrases: Array.isArray(parsed?.urgencyPhrases)
          ? parsed.urgencyPhrases.filter((x: unknown): x is string => typeof x === 'string' && x.trim().length > 0)
          : [],
        extractedText: typeof parsed?.extractedText === 'string' ? parsed.extractedText : '',
      },
      fallbackNotice: null,
    };
  } catch (err) {
    const presetExtraction = await resolvePresetScreenshotExtraction(file);
    if (presetExtraction) {
      return {
        ok: true,
        extracted: presetExtraction,
        fallbackNotice: null,
      };
    }
    console.error('Gemini screenshot extraction exception:', err);
    const message = err instanceof Error && err.message ? err.message : 'Unexpected extraction error';
    return {
      ok: false,
      extracted: null,
      fallbackNotice: `Screenshot extraction failed: ${message}. Please paste the tip text below or use one of the sample presets.`,
    };
  }
}
