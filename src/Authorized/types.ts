export type IPermission = string;

export type IRole = string;

/** Single string → exact match. Array → OR (any). { all } → AND (every). */
export type IPermissionCheck = IPermission | IPermission[] | { all: IPermission[] };

export interface IPermissionsConfig {
	permissions?: IPermission[];
	roles?: IRole[];
	/** Map role names to the permissions they grant */
	rolePermissions?: Record<IRole, IPermission[]>;
	/** When true every permission check passes — use for super-admin accounts */
	superUser?: boolean;
}

export interface IPermissionsContextValue {
	permissions: Set<IPermission>;
	roles: IRole[];
	superUser: boolean;
	hasAccessTo: (check: IPermissionCheck) => boolean;
}
