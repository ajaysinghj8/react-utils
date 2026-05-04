/** Uppercase the first character of `str`. */
export const capitalizeFirstLetter = (str: string): string =>
	str.charAt(0).toUpperCase() + str.slice(1);

/**
 * Generate a random 10-character alphanumeric string.
 * Useful for temporary IDs, keys, or nonces.
 */
export const randomStr = (): string =>
	Math.random().toString(36).replace(/[^a-z]+/g, '').substring(2, 12);

/**
 * Extract the first `lines` logical lines from `text`.
 * Doubles the slice count because Markdown requires blank lines between paragraphs.
 */
export const previewLines = (text: string, lines = 3): string =>
	text.split('\n').slice(0, lines * 2).join('\n');

/** Generate a random hex colour string (e.g. `'#A3F2C1'`). */
export const getRandomColor = (): string => {
	let color = '#';
	for (let i = 0; i < 6; i++) color += '0123456789ABCDEF'[Math.floor(Math.random() * 16)];
	return color;
};
