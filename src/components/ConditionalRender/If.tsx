import type { ReactElement, ReactNode } from 'react';

interface IIfProps {
	condition: boolean;
	then: ReactNode;
	else?: ReactNode;
}

export function If({ condition, then: thenNode, else: elseNode = null }: IIfProps): ReactElement {
	return <>{condition ? thenNode : elseNode}</>;
}
