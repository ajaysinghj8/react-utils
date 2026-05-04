import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { useClickOutside } from '../../../src/Hooks/dom/useClickOutside';

function TestComponent({ onOutside }: { onOutside: () => void }) {
	const ref = useClickOutside<HTMLDivElement>(onOutside);
	return (
		<div>
			<div ref={ref} data-testid="inside">inside</div>
			<div data-testid="outside">outside</div>
		</div>
	);
}

describe('useClickOutside', () => {
	it('fires callback on click outside the ref element', () => {
		const fn = vi.fn();
		const { getByTestId } = render(<TestComponent onOutside={fn} />);
		fireEvent.mouseDown(getByTestId('outside'));
		expect(fn).toHaveBeenCalledTimes(1);
	});

	it('does not fire when clicking inside', () => {
		const fn = vi.fn();
		const { getByTestId } = render(<TestComponent onOutside={fn} />);
		fireEvent.mouseDown(getByTestId('inside'));
		expect(fn).not.toHaveBeenCalled();
	});
});
