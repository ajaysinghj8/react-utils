import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { If } from '../../src/components/ConditionalRender/If';
import { Show } from '../../src/components/ConditionalRender/Show';

describe('If', () => {
	it('renders then when condition is true', () => {
		render(<If condition={true} then={<span>yes</span>} else={<span>no</span>} />);
		expect(screen.getByText('yes')).toBeInTheDocument();
		expect(screen.queryByText('no')).not.toBeInTheDocument();
	});

	it('renders else when condition is false', () => {
		render(<If condition={false} then={<span>yes</span>} else={<span>no</span>} />);
		expect(screen.getByText('no')).toBeInTheDocument();
	});

	it('renders nothing for else when not provided', () => {
		const { container } = render(<If condition={false} then={<span>yes</span>} />);
		expect(container.textContent).toBe('');
	});
});

describe('Show', () => {
	it('renders children when when=true', () => {
		render(<Show when={true}><span>visible</span></Show>);
		expect(screen.getByText('visible')).toBeInTheDocument();
	});

	it('renders fallback when when=false', () => {
		render(<Show when={false} fallback={<span>hidden fallback</span>}><span>visible</span></Show>);
		expect(screen.getByText('hidden fallback')).toBeInTheDocument();
		expect(screen.queryByText('visible')).not.toBeInTheDocument();
	});
});
