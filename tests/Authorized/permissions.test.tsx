import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, renderHook, screen } from '@testing-library/react';
import PermissionProvider from '../../src/Authorized/PermissionProvider';
import { usePermissions } from '../../src/Authorized/usePermissions';
import { useHasAccessTo } from '../../src/Authorized/useHasAccessTo';
import Authorized from '../../src/Authorized/Authorized';
import { withPermission } from '../../src/Authorized/withPermission';

const wrapper =
	(permissions: string[] = [], roles: string[] = [], superUser = false) =>
	({ children }: { children: React.ReactNode }) =>
		(
			<PermissionProvider
				permissions={permissions}
				roles={roles}
				rolePermissions={{ editor: ['posts:read', 'comments:moderate'] }}
				superUser={superUser}>
				{children}
			</PermissionProvider>
		);

describe('usePermissions', () => {
	it('throws outside provider', () => {
		expect(() => renderHook(() => usePermissions())).toThrow();
	});

	it('exposes permissions set', () => {
		const { result } = renderHook(() => usePermissions(), {
			wrapper: wrapper(['posts:create']),
		});
		expect(result.current.permissions.has('posts:create')).toBe(true);
	});
});

describe('useHasAccessTo', () => {
	it('single permission — match', () => {
		const { result } = renderHook(() => useHasAccessTo(), {
			wrapper: wrapper(['posts:read']),
		});
		expect(result.current('posts:read')).toBe(true);
	});

	it('single permission — no match', () => {
		const { result } = renderHook(() => useHasAccessTo(), {
			wrapper: wrapper(['posts:read']),
		});
		expect(result.current('posts:delete')).toBe(false);
	});

	it('array — OR: at least one matches', () => {
		const { result } = renderHook(() => useHasAccessTo(), {
			wrapper: wrapper(['posts:read']),
		});
		expect(result.current(['posts:read', 'posts:delete'])).toBe(true);
	});

	it('array — OR: none match', () => {
		const { result } = renderHook(() => useHasAccessTo(), {
			wrapper: wrapper(['posts:read']),
		});
		expect(result.current(['posts:delete', 'posts:edit'])).toBe(false);
	});

	it('{ all } — AND: all match', () => {
		const { result } = renderHook(() => useHasAccessTo(), {
			wrapper: wrapper(['posts:read', 'posts:edit']),
		});
		expect(result.current({ all: ['posts:read', 'posts:edit'] })).toBe(true);
	});

	it('{ all } — AND: one missing', () => {
		const { result } = renderHook(() => useHasAccessTo(), {
			wrapper: wrapper(['posts:read']),
		});
		expect(result.current({ all: ['posts:read', 'posts:edit'] })).toBe(false);
	});

	it('superUser bypasses all checks', () => {
		const { result } = renderHook(() => useHasAccessTo(), {
			wrapper: wrapper([], [], true),
		});
		expect(result.current('anything:goes')).toBe(true);
		expect(result.current({ all: ['a', 'b', 'c'] })).toBe(true);
	});

	it('resolves role permissions', () => {
		const { result } = renderHook(() => useHasAccessTo(), {
			wrapper: wrapper([], ['editor']),
		});
		expect(result.current('posts:read')).toBe(true);
		expect(result.current('comments:moderate')).toBe(true);
		expect(result.current('admin:panel')).toBe(false);
	});
});

describe('Authorized component', () => {
	it('renders children when permitted', () => {
		render(
			<PermissionProvider permissions={['can_view']}>
				<Authorized to="can_view">
					<span>allowed</span>
				</Authorized>
			</PermissionProvider>,
		);
		expect(screen.getByText('allowed')).toBeInTheDocument();
	});

	it('renders fallback when not permitted', () => {
		render(
			<PermissionProvider permissions={[]}>
				<Authorized to="can_view" fallback={<span>denied</span>}>
					<span>allowed</span>
				</Authorized>
			</PermissionProvider>,
		);
		expect(screen.getByText('denied')).toBeInTheDocument();
		expect(screen.queryByText('allowed')).not.toBeInTheDocument();
	});
});

describe('withPermission HOC', () => {
	function Secret() {
		return <span>secret</span>;
	}

	it('renders wrapped component when permitted', () => {
		const Protected = withPermission(Secret, { permission: 'can_view' });
		render(
			<PermissionProvider permissions={['can_view']}>
				<Protected />
			</PermissionProvider>,
		);
		expect(screen.getByText('secret')).toBeInTheDocument();
	});

	it('renders fallback when not permitted', () => {
		const Protected = withPermission(Secret, { permission: 'can_view', fallback: <span>nope</span> });
		render(
			<PermissionProvider permissions={[]}>
				<Protected />
			</PermissionProvider>,
		);
		expect(screen.getByText('nope')).toBeInTheDocument();
		expect(screen.queryByText('secret')).not.toBeInTheDocument();
	});
});
