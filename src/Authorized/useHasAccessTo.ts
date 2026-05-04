import { usePermissions } from './usePermissions';
import type { IPermissionCheck } from './types';

/** Returns a stable function that checks whether the current user has a given permission. */
export function useHasAccessTo(): (check: IPermissionCheck) => boolean {
	return usePermissions().hasAccessTo;
}
