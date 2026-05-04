import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { saveState, loadState, removeState } from '../../src/utils/localStorage';

describe('localStorage utilities', () => {
	beforeEach(() => {
		localStorage.clear();
	});

	afterEach(() => {
		localStorage.clear();
	});

	describe('saveState', () => {
		it('should save state to localStorage with prefix', () => {
			const testData = { name: 'John', age: 30 };
			const result = saveState('user', testData);

			expect(result).toBe(true);
			const stored = localStorage.getItem('@ajaysinghj8/react-utils_0.1.0_user');
			expect(stored).toBe(JSON.stringify(testData));
		});

		it('should save state without prefix when ignorePrefix is true', () => {
			const testData = { role: 'admin' };
			const result = saveState('permissions', testData, true);

			expect(result).toBe(true);
			expect(localStorage.getItem('permissions')).toBe(JSON.stringify(testData));
		});

		it('should return false on serialization error', () => {
			const circular: any = { a: 1 };
			circular.self = circular; // Create a circular reference

			const result = saveState('circular', circular);
			expect(result).toBe(false);
		});

		it('should handle various data types', () => {
			const testCases = [
				{ label: 'string', data: 'hello' },
				{ label: 'number', data: 42 },
				{ label: 'boolean', data: true },
				{ label: 'array', data: [1, 2, 3] },
				{ label: 'null', data: null },
			];

			testCases.forEach(({ label, data }) => {
				const result = saveState(label, data);
				expect(result).toBe(true);
				expect(JSON.parse(localStorage.getItem(`@ajaysinghj8/react-utils_0.1.0_${label}`) || '')).toEqual(data);
			});
		});
	});

	describe('loadState', () => {
		it('should load state from localStorage', () => {
			const testData = { user: 'Alice', status: 'active' };
			saveState('profile', testData);

			const loaded = loadState('profile');
			expect(loaded).toEqual(testData);
		});

		it('should load state without prefix when ignorePrefix is true', () => {
			const testData = { theme: 'dark' };
			localStorage.setItem('theme', JSON.stringify(testData));

			const loaded = loadState('theme', true);
			expect(loaded).toEqual(testData);
		});

		it('should return null when key does not exist', () => {
			const loaded = loadState('nonexistent');
			expect(loaded).toBeNull();
		});

		it('should return null on deserialization error', () => {
			localStorage.setItem('@ajaysinghj8/react-utils_0.1.0_invalid', 'not valid json');
			const loaded = loadState('invalid');
			expect(loaded).toBeNull();
		});

		it('should restore typed data correctly', () => {
			const testData = {
				id: 1,
				name: 'Test',
				items: ['a', 'b', 'c'],
				nested: { key: 'value' },
			};
			saveState('complex', testData);

			const loaded = loadState('complex');
			expect(loaded).toEqual(testData);
		});
	});

	describe('removeState', () => {
		it('should remove a single key from localStorage', () => {
			saveState('key1', 'value1');
			expect(localStorage.getItem('@ajaysinghj8/react-utils_0.1.0_key1')).toBeDefined();

			removeState('key1');
			expect(localStorage.getItem('@ajaysinghj8/react-utils_0.1.0_key1')).toBeNull();
		});

		it('should remove a single key without prefix', () => {
			localStorage.setItem('key2', 'value2');
			removeState('key2', true);
			expect(localStorage.getItem('key2')).toBeNull();
		});

		it('should remove multiple keys when passed an array', () => {
			saveState('key1', 'value1');
			saveState('key2', 'value2');
			saveState('key3', 'value3');

			removeState(['key1', 'key2']);

			expect(localStorage.getItem('@ajaysinghj8/react-utils_0.1.0_key1')).toBeNull();
			expect(localStorage.getItem('@ajaysinghj8/react-utils_0.1.0_key2')).toBeNull();
			expect(localStorage.getItem('@ajaysinghj8/react-utils_0.1.0_key3')).not.toBeNull();
		});

		it('should remove multiple keys without prefix', () => {
			localStorage.setItem('a', 'val1');
			localStorage.setItem('b', 'val2');
			localStorage.setItem('c', 'val3');

			removeState(['a', 'b'], true);

			expect(localStorage.getItem('a')).toBeNull();
			expect(localStorage.getItem('b')).toBeNull();
			expect(localStorage.getItem('c')).not.toBeNull();
		});
	});

	describe('integration', () => {
		it('should save, load, and remove state in sequence', () => {
			const testData = { counter: 0, active: true };

			// Save
			expect(saveState('counter-state', testData)).toBe(true);

			// Load
			expect(loadState('counter-state')).toEqual(testData);

			// Remove
			removeState('counter-state');
			expect(loadState('counter-state')).toBeNull();
		});

		it('should handle multiple independent keys', () => {
			const data1 = { type: 'user' };
			const data2 = { type: 'settings' };

			saveState('user', data1);
			saveState('settings', data2);

			expect(loadState('user')).toEqual(data1);
			expect(loadState('settings')).toEqual(data2);

			removeState(['user', 'settings']);

			expect(loadState('user')).toBeNull();
			expect(loadState('settings')).toBeNull();
		});
	});
});
