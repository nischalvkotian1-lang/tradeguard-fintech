import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  detectUrgencyPhrases,
  parseTipText,
  analyzeTip,
  extractTipFromImage,
} from './tipAnalyzer';

describe('TradeGuard Tip-to-Trap Scam Analyzer', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('1. Deterministic Regex & Keyword Parser', () => {
    it('detects Indian stock-scam urgency and operator trigger phrases', () => {
      const sample =
        "URGENT INSIDER CALL: Buy immediately! 100% sure shot guaranteed operator jackpot multibagger upper circuit tomorrow blast! Double your money, don't miss, target confirmed!";
      const phrases = detectUrgencyPhrases(sample);

      expect(phrases).toContain('insider');
      expect(phrases).toContain('buy immediately');
      expect(phrases).toContain('100%');
      expect(phrases).toContain('sure shot');
      expect(phrases).toContain('guaranteed');
      expect(phrases).toContain('operator');
      expect(phrases).toContain('jackpot');
      expect(phrases).toContain('multibagger');
      expect(phrases).toContain('upper circuit');
      expect(phrases).toContain('tomorrow blast');
      expect(phrases).toContain('double your money');
      expect(phrases).toContain("don't miss");
      expect(phrases).toContain('target confirmed');
      expect(phrases).toHaveLength(13);
    });

    it('extracts NSE tickers and target prices across Rs., INR, and ₹ formats', () => {
      const p1 = parseTipText('Buy TATASTEEL target 220 soon');
      expect(p1.ticker).toBe('TATASTEEL');
      expect(p1.isVerifiedNseStock).toBe(true);
      expect(p1.claimedTargetPrice).toBe(220);

      const p2 = parseTipText('Accumulate Coal India for target Rs. 540 over 6 months');
      expect(p2.ticker).toBe('COALINDIA');
      expect(p2.isVerifiedNseStock).toBe(true);
      expect(p2.claimedTargetPrice).toBe(540);

      const p3 = parseTipText('TCS looks solid around ₹3850, target ₹4,250');
      expect(p3.ticker).toBe('TCS');
      expect(p3.isVerifiedNseStock).toBe(true);
      expect(p3.claimedTargetPrice).toBe(4250);
    });
  });

  describe('2. Trap Level Classification & Fundamental Mismatch', () => {
    it('flags weak/high-debt WhatsApp operator tips as HIGH PROBABILITY TRAP', () => {
      const result = analyzeTip({
        rawText:
          "URGENT INSIDER CALL: Buy SUZLON immediately! 100% sure shot upper circuit tomorrow blast. Operator accumulation confirmed, target ₹120 — double your money, don't miss!",
      });

      expect(result.ticker).toBe('SUZLON');
      expect(result.isVerifiedNseStock).toBe(true);
      expect(result.trapLevel).toBe('HIGH PROBABILITY TRAP');
      expect(result.trapRiskScore).toBeGreaterThanOrEqual(70);
      expect(result.fourPillarScore).toBeLessThan(45);
      expect(result.impliedUpsidePercent).toBeGreaterThan(50);
      expect(result.urgencyPhrases.length).toBeGreaterThanOrEqual(5);
      expect(result.mismatchReasons.length).toBeGreaterThanOrEqual(2);
    });

    it('flags stretched/moderate stocks with hype or aggressive targets as SUSPICIOUS HYPE', () => {
      const result = analyzeTip({
        rawText:
          'Next multibagger alert! TITAN looking strong on festive demand. Target ₹5200 over 3 months.',
      });

      expect(result.ticker).toBe('TITAN');
      expect(result.isVerifiedNseStock).toBe(true);
      expect(result.trapLevel).toBe('SUSPICIOUS HYPE');
      expect(result.trapRiskScore).toBeGreaterThanOrEqual(35);
      expect(result.trapRiskScore).toBeLessThan(70);
      expect(result.fourPillarScore).toBeGreaterThanOrEqual(45);
      expect(result.fourPillarScore).toBeLessThan(75);
      expect(result.impliedUpsidePercent).toBeGreaterThan(35);
      expect(result.urgencyPhrases).toContain('multibagger');
    });

    it('marks factual blue-chip commentary (TCS) with strong 4-pillar score as LOW RISK', () => {
      const result = analyzeTip({
        rawText:
          'Reviewed TCS Q3 earnings update. Steady deal wins, 24.5% operating margin, net cash balance sheet. Reasonable accumulation near ₹3850 with target ₹4250 over 12 months.',
      });

      expect(result.ticker).toBe('TCS');
      expect(result.isVerifiedNseStock).toBe(true);
      expect(result.trapLevel).toBe('LOW RISK');
      expect(result.trapRiskScore).toBeLessThanOrEqual(34);
      expect(result.fourPillarScore).toBeGreaterThanOrEqual(80);
      expect(result.urgencyPhrases).toHaveLength(0);
      expect(result.impliedUpsidePercent).toBeCloseTo(10.4, 1);
      expect(result.fundamentals?.verdict).toBe('APPROVED');
    });

    it('flags unverified or unlisted micro-cap tickers with hype language as HIGH PROBABILITY TRAP', () => {
      const result = analyzeTip({
        rawText:
          'VIP CALL: BUY ZYPHRTECH immediately! 100% guaranteed upper circuit jackpot, target ₹180 tomorrow!',
      });

      expect(result.ticker).toBe('ZYPHRTECH');
      expect(result.isVerifiedNseStock).toBe(false);
      expect(result.trapLevel).toBe('HIGH PROBABILITY TRAP');
      expect(result.trapRiskScore).toBeGreaterThanOrEqual(70);
      expect(result.fourPillarScore).toBeNull();
      expect(result.mismatchReasons.some((r) => /not in TradeGuard's verified NSE/i.test(r))).toBe(true);
    });

    it('flags 2+ hype triggers paired with high P/E (>45) or high D/E (>1.0) as HIGH PROBABILITY TRAP even if 4-pillar score >= 45', () => {
      const result = analyzeTip({
        rawText: 'Sure shot multibagger TITAN target confirmed at ₹5000!',
      });

      expect(result.ticker).toBe('TITAN');
      expect(result.fundamentals?.peRatio).toBeGreaterThan(45);
      expect(result.urgencyPhrases.length).toBeGreaterThanOrEqual(2);
      expect(result.trapLevel).toBe('HIGH PROBABILITY TRAP');
    });
  });

  describe('3. Multimodal Screenshot Extraction & Fallback', () => {
    it('returns non-blocking fallback notice without internal env names when Gemini API key is missing or placeholder', async () => {
      const file = new File(['dummy'], 'tip.png', { type: 'image/png' });
      const missingOutcome = await extractTipFromImage(file, '');

      expect(missingOutcome.ok).toBe(false);
      expect(missingOutcome.extracted).toBeNull();
      expect(missingOutcome.fallbackNotice).toMatch(/paste the tip text/i);
      expect(missingOutcome.fallbackNotice).not.toContain('VITE_GEMINI_API_KEY');

      const placeholderOutcome = await extractTipFromImage(file, '  "PASTE_KEY_HERE"  ');
      expect(placeholderOutcome.ok).toBe(false);
      expect(placeholderOutcome.fallbackNotice).not.toContain('VITE_GEMINI_API_KEY');
    });

    it('accepts valid AIza keys even with surrounding whitespace or quotes', async () => {
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        ticker: 'TCS',
                        companyName: 'Tata Consultancy Services Ltd',
                        claimedTargetPrice: 4200,
                        claimedTimeframe: '12 months',
                        urgencyPhrases: [],
                        extractedText: 'TCS target ₹4200',
                      }),
                    },
                  ],
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );

      const file = new File(['pngbytes'], 'tcs.png', { type: 'image/png' });
      const outcome = await extractTipFromImage(file, '  "AIzaSyTestKey12345"  ');

      expect(outcome.ok).toBe(true);
      expect(fetchMock).toHaveBeenCalledWith(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=AIzaSyTestKey12345',
        expect.any(Object)
      );
    });

    it('extracts the preset WhatsApp SUZLON screenshot cleanly even without a Gemini API key', async () => {
      const presetFile = new File(['preset-bytes'], 'Gemini_Generated_Image_1o4nfw1o4nfw1o4n.png', {
        type: 'image/png',
      });
      const outcome = await extractTipFromImage(presetFile, '');

      expect(outcome.ok).toBe(true);
      expect(outcome.fallbackNotice).toBeNull();
      expect(outcome.extracted?.ticker).toBe('SUZLON');
      expect(outcome.extracted?.claimedTargetPrice).toBe(120);
      expect(outcome.extracted?.extractedText).toContain('URGENT INSIDER CALL: Buy SUZLON immediately!');

      const analysis = analyzeTip({
        rawText: outcome.extracted!.extractedText,
        ticker: outcome.extracted!.ticker,
        companyName: outcome.extracted!.companyName,
        claimedTargetPrice: outcome.extracted!.claimedTargetPrice,
        claimedTimeframe: outcome.extracted!.claimedTimeframe,
        urgencyPhrases: outcome.extracted!.urgencyPhrases,
      });

      expect(analysis.trapLevel).toBe('HIGH PROBABILITY TRAP');
      expect(analysis.trapRiskScore).toBeGreaterThanOrEqual(70);
    });

    it('extracts structured JSON from Gemini API and feeds deterministically into analyzeTip', async () => {
      const mockGeminiPayload = {
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    ticker: 'TCS',
                    companyName: 'Tata Consultancy Services Ltd',
                    claimedTargetPrice: 4200,
                    claimedTimeframe: '12 months',
                    urgencyPhrases: [],
                    extractedText: 'TCS steady Q3 results, target ₹4200 over 12 months.',
                  }),
                },
              ],
            },
          },
        ],
      };

      vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
        new Response(JSON.stringify(mockGeminiPayload), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

      const file = new File(['pngbytes'], 'tcs-tip.png', { type: 'image/png' });
      const outcome = await extractTipFromImage(file, 'test-key');

      expect(outcome.ok).toBe(true);
      expect(outcome.extracted?.ticker).toBe('TCS');

      const analysis = analyzeTip({
        rawText: outcome.extracted!.extractedText,
        ticker: outcome.extracted!.ticker,
        companyName: outcome.extracted!.companyName,
        claimedTargetPrice: outcome.extracted!.claimedTargetPrice,
        claimedTimeframe: outcome.extracted!.claimedTimeframe,
        urgencyPhrases: outcome.extracted!.urgencyPhrases,
      });

      expect(analysis.trapLevel).toBe('LOW RISK');
      expect(analysis.fourPillarScore).toBeGreaterThanOrEqual(80);
    });

    it('falls back to an available flash model from v1beta/models when primary model returns 404', async () => {
      const fetchMock = vi
        .spyOn(globalThis, 'fetch')
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              error: { code: 404, message: 'models/gemini-2.5-flash is not found for API version v1beta' },
            }),
            { status: 404, headers: { 'Content-Type': 'application/json' } }
          )
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              models: [
                {
                  name: 'models/gemini-2.0-flash',
                  supportedGenerationMethods: ['generateContent'],
                },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              candidates: [
                {
                  content: {
                    parts: [
                      {
                        text: JSON.stringify({
                          ticker: 'TCS',
                          companyName: 'Tata Consultancy Services Ltd',
                          claimedTargetPrice: 4300,
                          claimedTimeframe: '12 months',
                          urgencyPhrases: [],
                          extractedText: 'TCS target ₹4300',
                        }),
                      },
                    ],
                  },
                },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        );

      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const file = new File(['pngbytes'], 'tcs-tip.png', { type: 'image/png' });
      const outcome = await extractTipFromImage(file, 'test-key');

      expect(outcome.ok).toBe(true);
      expect(outcome.extracted?.ticker).toBe('TCS');
      expect(fetchMock).toHaveBeenCalledTimes(3);
      expect(fetchMock.mock.calls[0][0]).toBe(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=test-key'
      );
      expect(fetchMock.mock.calls[1][0]).toBe(
        'https://generativelanguage.googleapis.com/v1beta/models?key=test-key'
      );
      expect(fetchMock.mock.calls[2][0]).toBe(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=test-key'
      );
      expect(errorSpy).toHaveBeenCalled();
    });

    it('logs full error JSON and surfaces error.message when extraction fails', async () => {
      const apiError = {
        error: {
          code: 400,
          message: 'API key not valid. Please pass a valid API key.',
          status: 'INVALID_ARGUMENT',
        },
      };

      vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
        new Response(JSON.stringify(apiError), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        })
      );

      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const file = new File(['pngbytes'], 'bad-key.png', { type: 'image/png' });
      const outcome = await extractTipFromImage(file, 'bad-key');

      expect(outcome.ok).toBe(false);
      expect(outcome.fallbackNotice).toContain('API key not valid. Please pass a valid API key.');
      expect(errorSpy).toHaveBeenCalledWith('Gemini screenshot extraction error:', apiError);
    });
  });
});
