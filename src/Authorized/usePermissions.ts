import { useContext } from 'react';
import { PermissionsContext } from './PermissionProvider';
import type { IPermissionsContextValue } from './types';

export function usePermissions(): IPermissionsContextValue {
	const ctx = useContext(PermissionsContext);
	if (!ctx) throw new Error('usePermissions must be used inside <PermissionProvider>');
	return ctx;
}
