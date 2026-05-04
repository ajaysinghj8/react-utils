import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
	formatDateTime,
	formatCurrency,
	formatNumber,
	formatBooleanValue,
	dateDifference,
	getColorByStatus,
	STATUS_COLOR_MAP,
} from '../../src/utils/formatters';

describe('formatDateTime', () => {
	it('returns empty string for falsy input', () => {
		expect(formatDateTime('')).toBe('');
		expect(formatDateTime(0)).toBe('');
	});

	it('formats a timestamp with default date-only pattern', () => {
		// 2024-01-15 in UTC
		const ts = new Date('2024-01-15T00:00:00.000Z').getTime();
		const result = formatDateTime(ts);
		// dd/MM/yy — verify structure without depending on timezone
		expect(result).toMatch(/^\d{2}\/\d{2}\/\d{2}$/);
	});

	it('includes time when showTime=true', () => {
		const ts = new Date('2024-06-01T14:30:00.000Z').getTime();
		const result = formatDateTime(ts, true);
		expect(result).toMatch(/^\d{2}\/\d{2}\/\d{2} \d{2}:\d{2}$/);
	});

	it('respects a custom pattern', () => {
		const ts = new Date('2024-03-05T00:00:00.000Z').getTime();
		const result = formatDateTime(ts, false, 'yyyy');
		expect(result).toBe('2024');
	});

	it('accepts an ISO string', () => {
		const result = formatDateTime('2024-01-01T00:00:00.000Z', false, 'yyyy');
		expect(result).toBe('2024');
	});
});

describe('formatCurrency', () => {
	it('returns ₹0 for 0', () => {
		expect(formatCurrency(0)).toBe('₹0');
		expect(formatCurrency('0')).toBe('₹0');
	});

	it('returns ₹0 for empty/null-ish values', () => {
		expect(formatCurrency('')).toBe('₹0');
	});

	it('formats a positive number with ₹ prefix', () => {
		const result = formatCurrency(1000);
		expect(result).toMatch(/^₹/);
		expect(result).toContain('1');
	});

	it('handles string numbers', () => {
		const result = formatCurrency('500.50');
		expect(result).toMatch(/^₹/);
	});
});

describe('formatNumber', () => {
	it('returns "0" for falsy values', () => {
		expect(formatNumber(0)).toBe('0');
		expect(formatNumber('0')).toBe('0');
		expect(formatNumber('')).toBe('0');
	});

	it('formats a number in en-IN locale', () => {
		const result = formatNumber(1000);
		expect(typeof result).toBe('string');
		expect(result).not.toBe('');
	});

	it('handles string numbers', () => {
		expect(formatNumber('42')).toBe('42');
	});
});

describe('formatBooleanValue', () => {
	it('converts "true" to "Yes"', () => {
		expect(formatBooleanValue('true')).toBe('Yes');
	});

	it('converts "false" to "No"', () => {
		expect(formatBooleanValue('false')).toBe('No');
	});

	it('returns empty string for other values', () => {
		expect(formatBooleanValue('maybe')).toBe('');
		expect(formatBooleanValue('')).toBe('');
	});
});

describe('dateDifference', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date('2024-06-10T12:00:00.000Z'));
	});
	afterEach(() => { vi.useRealTimers(); });

	it('returns 0 for empty string', () => {
		expect(dateDifference('')).toBe(0);
	});

	it('returns correct day difference for an ISO string', () => {
		expect(dateDifference('2024-06-07T12:00:00.000Z')).toBe(3);
	});

	it('returns 0 for an invalid date string', () => {
		expect(dateDifference('not-a-date')).toBe(0);
	});

	it('returns 0 for today', () => {
		expect(dateDifference('2024-06-10T12:00:00.000Z')).toBe(0);
	});
});

describe('getColorByStatus', () => {
	it('returns green for success-like statuses', () => {
		expect(getColorByStatus('APPROVED')).toBe('#34A853');
		expect(getColorByStatus('SUCCESS')).toBe('#34A853');
		expect(getColorByStatus('ACTIVE')).toBe('#34A853');
		expect(getColorByStatus('CREDIT')).toBe('#34A853');
	});

	it('returns red for failure-like statuses', () => {
		expect(getColorByStatus('REJECTED')).toBe('#ED6A5B');
		expect(getColorByStatus('FAILED')).toBe('#ED6A5B');
		expect(getColorByStatus('CANCELLED')).toBe('#ED6A5B');
	});

	it('returns yellow for PENDING', () => {
		expect(getColorByStatus('PENDING')).toBe('#FFCC00');
	});

	it('returns primary cyan for REFUNDED', () => {
		expect(getColorByStatus('REFUNDED')).toBe('#00afcb');
	});

	it('returns black for unknown statuses', () => {
		expect(getColorByStatus('UNKNOWN_STATUS')).toBe('black');
	});

	it('accepts an overrides map', () => {
		expect(getColorByStatus('CUSTOM', { CUSTOM: '#ff00ff' })).toBe('#ff00ff');
	});

	it('overrides take precedence over built-in colours', () => {
		expect(getColorByStatus('PENDING', { PENDING: '#0000ff' })).toBe('#0000ff');
	});

	it('exports STATUS_COLOR_MAP with the built-in entries', () => {
		expect(STATUS_COLOR_MAP['APPROVED']).toBe('#34A853');
		expect(STATUS_COLOR_MAP['FAILED']).toBe('#ED6A5B');
	});
});
