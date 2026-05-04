import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Slot } from '../../src/components/Slot/Slot';

describe('Slot', () => {
	it('renders ReactNode children directly', () => {
		render(<Slot><span>static</span></Slot>);
		expect(screen.getByText('static')).toBeInTheDocument();
	});

	it('renders children as render prop with slotProps', () => {
		render(
			<Slot slotProps={{ label: 'dynamic' }}>
				{({ label }: { label: string }) => <span>{label}</span>}
			</Slot>,
		);
		expect(screen.getByText('dynamic')).toBeInTheDocument();
	});

	it('renders via render prop', () => {
		render(<Slot render={({ msg }: { msg: string }) => <span>{msg}</span>} slotProps={{ msg: 'via render' }} />);
		expect(screen.getByText('via render')).toBeInTheDocument();
	});

	it('renders nothing when no children or render', () => {
		const { container } = render(<Slot />);
		expect(container.textContent).toBe('');
	});
});
