import React, { forwardRef, memo } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { useHasAccessTo } from './useHasAccessTo';
import type { IPermissionCheck } from './types';

interface IWithPermissionOptions {
	permission: IPermissionCheck;
	fallback?: ComponentType | ReactNode;
}

export function withPermission<P extends object>(
	WrappedComponent: ComponentType<P>,
	options: IWithPermissionOptions,
): ComponentType<P> {
	const { permission, fallback: Fallback = null } = options;

	const WithPermissionInner = forwardRef<unknown, P>((props, ref) => {
		const hasAccessTo = useHasAccessTo();
		if (!hasAccessTo(permission)) {
			return typeof Fallback === 'function' ? <Fallback /> : <>{Fallback}</>;
		}
		return <WrappedComponent {...(props as P)} ref={ref} />;
	});

	WithPermissionInner.displayName = `WithPermission(${WrappedComponent.displayName ?? WrappedComponent.name})`;

	return memo(WithPermissionInner) as unknown as ComponentType<P>;
}
