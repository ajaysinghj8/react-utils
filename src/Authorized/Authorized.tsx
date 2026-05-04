import React from 'react';
import { useHasAccessTo } from './useHasAccessTo';
import type { IPermissionCheck } from './types';

interface IAuthorizedProps {
	to: IPermissionCheck;
	fallback?: React.ReactNode;
	children: React.ReactNode;
}

const Authorized: React.FC<IAuthorizedProps> = ({ to, fallback = null, children }) => {
	const hasAccessTo = useHasAccessTo();
	return <>{hasAccessTo(to) ? children : fallback}</>;
};

export default React.memo(Authorized);
