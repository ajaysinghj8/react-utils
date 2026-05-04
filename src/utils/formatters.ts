import { format as formatDate, differenceInDays, parse } from 'date-fns';

/**
 * Format a timestamp to a date/time string.
 * @param timestamp - Unix ms, ISO string, or any value accepted by `new Date()`
 * @param showTime  - Include HH:mm in the output when no custom pattern is given
 * @param pattern   - date-fns format pattern (overrides showTime)
 */
export const formatDateTime = (timestamp: string | number, showTime = false, pattern?: string): string => {
	if (!timestamp) return '';
	const resolvedPattern = pattern ?? (showTime ? 'dd/MM/yy HH:mm' : 'dd/MM/yy');
	return formatDate(new Date(timestamp), resolvedPattern);
};

/**
 * Format a number as Indian Rupee currency (e.g. `₹1,23,456.78`).
 * Returns `₹0` for falsy or `'0'` values.
 */
export const formatCurrency = (value: number | string): string => {
	if (!value || value === '0') return '₹0';
	return '₹' + Number.parseFloat(value as string).toLocaleString('en-IN');
};

/**
 * Format a number in Indian locale (e.g. `1,23,456.78`).
 * Returns `'0'` for falsy or `'0'` values.
 */
export const formatNumber = (value: number | string): string => {
	if (!value || value === '0') return '0';
	return Number.parseFloat(value as string).toLocaleString('en-IN');
};

/** Convert the string literals `'true'` / `'false'` to `'Yes'` / `'No'`. */
export const formatBooleanValue = (val: string): string => {
	if (val === 'true') return 'Yes';
	if (val === 'false') return 'No';
	return '';
};

/**
 * Return the number of whole days between `value` and today.
 * Accepts ISO 8601 strings (`"yyyy-MM-dd'T'HH:mm:ss.SSSXXX"`) or any
 * date string that `new Date()` can parse. Returns 0 on invalid input.
 */
export const dateDifference = (value: string): number => {
	if (!value) return 0;
	try {
		// Try native parsing first (handles any valid ISO string)
		let date = new Date(value);
		// Fall back to date-fns parse for the project's specific format
		if (isNaN(date.getTime())) {
			date = parse(value, "yyyy-MM-dd'T'HH:mm:ss.SSSXXX", new Date());
		}
		if (isNaN(date.getTime())) return 0;
		return differenceInDays(new Date(), date);
	} catch {
		return 0;
	}
};

/** Status-to-colour map. Pass `overrides` to extend or replace individual statuses. */
export const STATUS_COLOR_MAP: Record<string, string> = {
	APPROVED: '#34A853',
	SUCCESS: '#34A853',
	YES: '#34A853',
	ACTIVE: '#34A853',
	Y: '#34A853',
	CREDIT: '#34A853',
	EARNED: '#34A853',
	FULFILMENT_SUCCESS: '#34A853',

	REJECTED: '#ED6A5B',
	FAILED: '#ED6A5B',
	NO: '#ED6A5B',
	INACTIVE: '#ED6A5B',
	N: '#ED6A5B',
	DEBIT: '#ED6A5B',
	CANCEL: '#ED6A5B',
	CANCELED: '#ED6A5B',
	CANCELLED: '#ED6A5B',
	REDEEMED: '#ED6A5B',

	PENDING: '#FFCC00',
	REFUNDED: '#00afcb',
};

/**
 * Return the display colour for a given status string.
 * Falls back to `'black'` for unrecognised values.
 * @param status    - Status string (case-sensitive)
 * @param overrides - Optional map merged over the built-in map
 */
export const getColorByStatus = (status: string, overrides?: Record<string, string>): string => {
	const map = overrides ? { ...STATUS_COLOR_MAP, ...overrides } : STATUS_COLOR_MAP;
	return map[status] ?? 'black';
};

/**
 * Extract initials from a full name — first letter of the first word and
 * first letter of the last word, both uppercased.
 * Single-word names return just the first letter.
 * @example formatNameInitials('John Doe') → 'JD'
 * @example formatNameInitials('Alice')    → 'A'
 */
export const formatNameInitials = (name: string): string => {
	const words = name.trim().split(/\s+/);
	if (words.length === 1) return words[0].charAt(0).toUpperCase();
	return words[0].charAt(0).toUpperCase() + words[words.length - 1].charAt(0).toUpperCase();
};
