import React, { createContext, useCallback, useMemo } from 'react';
import type { IPermission, IPermissionCheck, IPermissionsConfig, IPermissionsContextValue } from './types';

export const PermissionsContext = createContext<IPermissionsContextValue | null>(null);

interface IPermissionProviderProps extends IPermissionsConfig {
	children: React.ReactNode;
}

function resolveCheck(permissions: Set<IPermission>, superUser: boolean, check: IPermissionCheck): boolean {
	if (superUser) return true;
	if (typeof check === 'string') return permissions.has(check);
	if (Array.isArray(check)) return check.some(p => permissions.has(p));
	return check.all.every(p => permissions.has(p));
}

const PermissionProvider: React.FC<IPermissionProviderProps> = ({
	permissions: permissionList = [],
	roles = [],
	rolePermissions = {},
	superUser = false,
	children,
}) => {
	const permissions = useMemo<Set<IPermission>>(() => {
		const flat = [...permissionList, ...roles.reduce<string[]>((acc, r) => acc.concat(rolePermissions[r] ?? []), [])];
		return new Set(flat);
	}, [permissionList, roles, rolePermissions]);

	const hasAccessTo = useCallback(
		(check: IPermissionCheck) => resolveCheck(permissions, superUser, check),
		[permissions, superUser],
	);

	const value = useMemo<IPermissionsContextValue>(
		() => ({ permissions, roles, superUser, hasAccessTo }),
		[permissions, roles, superUser, hasAccessTo],
	);

	return <PermissionsContext.Provider value={value}>{children}</PermissionsContext.Provider>;
};

export default React.memo(PermissionProvider);
