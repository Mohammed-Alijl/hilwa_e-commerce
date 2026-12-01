import { describe, expect, it } from 'vitest';
import { formatDate, formatMobile, formatMoney, formatNumber } from './format';

describe('dashboard formatters', () => {
    it('formats dates and falls back for invalid values', () => {
        expect(
            formatDate('2026-11-23T12:00:00Z', 'en', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
            }),
        ).not.toBe('—');
        expect(formatDate('invalid', 'en')).toBe('—');
        expect(formatDate(null, 'en')).toBe('—');
    });

    it('formats SAR money and falls back for unknown values', () => {
        expect(formatMoney('1248.50', 'en', 'SAR')).toContain('1,248');
        expect(formatMoney('not-a-number', 'en')).toBe('—');
    });

    it('formats numbers and falls back for unknown values', () => {
        expect(formatNumber('1248', 'en')).toBe('1,248');
        expect(formatNumber('unknown', 'en')).toBe('—');
    });

    it('formats the stored mobile digits with the 05 prefix', () => {
        expect(formatMobile('11112222')).toBe('0511112222');
        expect(formatMobile('')).toBe('—');
    });
});
