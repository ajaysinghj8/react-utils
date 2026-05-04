import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Portal } from '../../src/components/Portal/Portal';

describe('Portal', () => {
	it('renders children into document.body by default', () => {
		render(<Portal><span>portal content</span></Portal>);
		expect(screen.getByText('portal content')).toBeInTheDocument();
	});

	it('renders into a custom container', () => {
		const container = document.createElement('div');
		document.body.appendChild(container);
		render(<Portal container={container}><span>custom</span></Portal>);
		expect(container.textContent).toBe('custom');
		document.body.removeChild(container);
	});

	it('renders nothing when container is null', () => {
		const { container } = render(<Portal container={null}><span>nothing</span></Portal>);
		expect(container.textContent).toBe('');
	});
});
