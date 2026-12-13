import { describe, it, expect } from 'vitest';
import {
  sanitizeIndianPhone,
  evaluateHouseholdGuard,
  buildPartnerAlertMessage,
  buildWhatsAppShareUrl,
  buildSmsShareUrl,
} from './householdGuard';

describe('TradeGuard HouseholdGuard Utility Engine', () => {
  describe('1. Indian Phone Sanitization', () => {
    it('prepends 91 for 10-digit Indian mobile numbers', () => {
      expect(sanitizeIndianPhone('9876543210')).toBe('919876543210');
      expect(sanitizeIndianPhone('98765 43210')).toBe('919876543210');
    });

    it('handles +91 prefix, spaces, dashes, and brackets cleanly', () => {
      expect(sanitizeIndianPhone('+91-9876543210')).toBe('919876543210');
      expect(sanitizeIndianPhone('+91 (98765) 432-10')).toBe('919876543210');
    });

    it('strips leading trunk zero before normalizing 10-digit numbers', () => {
      expect(sanitizeIndianPhone('09876543210')).toBe('919876543210');
      expect(sanitizeIndianPhone('009876543210')).toBe('919876543210');
    });

    it('returns empty string for empty or non-digit inputs', () => {
      expect(sanitizeIndianPhone('')).toBe('');
      expect(sanitizeIndianPhone('   --- ')).toBe('');
    });
  });

  describe('2. Deterministic Guardrail Evaluation', () => {
    it('approves safe trades with score >= 40 within the monthly loss cap', () => {
      const res = evaluateHouseholdGuard({
        stockScore: 88,
        proposedRiskAmount: 5000,
        cumulativeMonthlyRisk: 4000,
        monthlyLossCap: 15000,
        isEnabled: true,
      });

      expect(res.requiresIntervention).toBe(false);
      expect(res.reasons).toEqual([]);
      expect(res.cumulativeRiskAfterTrade).toBe(9000);
      expect(res.remainingCapBeforeTrade).toBe(11000);
      expect(res.overCapAmount).toBe(0);
      expect(res.utilizationPercent).toBe(60);
    });

    it('triggers BLOCKED_SCORE when 4-pillar score < 40', () => {
      const res = evaluateHouseholdGuard({
        stockScore: 34,
        proposedRiskAmount: 3000,
        cumulativeMonthlyRisk: 2000,
        monthlyLossCap: 15000,
        isEnabled: true,
      });

      expect(res.requiresIntervention).toBe(true);
      expect(res.reasons).toEqual(['BLOCKED_SCORE']);
      expect(res.overCapAmount).toBe(0);
    });

    it('triggers CAP_EXCEEDED when cumulative + proposed risk exceeds monthly cap', () => {
      const res = evaluateHouseholdGuard({
        stockScore: 82,
        proposedRiskAmount: 7000,
        cumulativeMonthlyRisk: 10000,
        monthlyLossCap: 15000,
        isEnabled: true,
      });

      expect(res.requiresIntervention).toBe(true);
      expect(res.reasons).toEqual(['CAP_EXCEEDED']);
      expect(res.cumulativeRiskAfterTrade).toBe(17000);
      expect(res.remainingCapBeforeTrade).toBe(5000);
      expect(res.overCapAmount).toBe(2000);
      expect(res.utilizationPercent).toBeCloseTo(113.3, 1);
    });

    it('triggers both BLOCKED_SCORE and CAP_EXCEEDED together when applicable', () => {
      const res = evaluateHouseholdGuard({
        stockScore: 28,
        proposedRiskAmount: 8000,
        cumulativeMonthlyRisk: 10000,
        monthlyLossCap: 15000,
        isEnabled: true,
      });

      expect(res.requiresIntervention).toBe(true);
      expect(res.reasons).toContain('BLOCKED_SCORE');
      expect(res.reasons).toContain('CAP_EXCEEDED');
      expect(res.reasons).toHaveLength(2);
    });

    it('suppresses intervention when guardrail is disabled while still reporting reasons and math', () => {
      const res = evaluateHouseholdGuard({
        stockScore: 25,
        proposedRiskAmount: 20000,
        cumulativeMonthlyRisk: 0,
        monthlyLossCap: 15000,
        isEnabled: false,
      });

      expect(res.requiresIntervention).toBe(false);
      expect(res.reasons).toEqual(['BLOCKED_SCORE', 'CAP_EXCEEDED']);
      expect(res.overCapAmount).toBe(5000);
    });
  });

  describe('3. Partner Alert Message & Share URL Builders', () => {
    it('builds valid wa.me and sms URLs with properly encoded partner alert text', () => {
      const msg = buildPartnerAlertMessage({
        partnerName: 'Priya Sharma',
        partnerRelation: 'Spouse',
        ticker: 'ADANIENT',
        stockScore: 34,
        proposedRiskAmount: 6000,
        cumulativeMonthlyRisk: 11000,
        monthlyLossCap: 15000,
        reasons: ['BLOCKED_SCORE', 'CAP_EXCEEDED'],
      });

      expect(msg).toContain('Hi Priya Sharma,');
      expect(msg).toContain('ADANIENT');
      expect(msg).toContain('34/100');

      const waUrl = buildWhatsAppShareUrl('+91 98765 43210', msg);
      expect(waUrl.startsWith('https://wa.me/919876543210?text=')).toBe(true);
      expect(decodeURIComponent(waUrl.split('?text=')[1])).toBe(msg);

      const blankWaUrl = buildWhatsAppShareUrl('', msg);
      expect(blankWaUrl.startsWith('https://wa.me/?text=')).toBe(true);

      const smsUrl = buildSmsShareUrl('09876543210', msg);
      expect(smsUrl.startsWith('sms:+919876543210?body=')).toBe(true);
    });
  });
});
