import React, { useMemo } from 'react';
import Grid from '@material-ui/core/Grid';

export interface IHeaderIconWrapperProps {
	Icon: React.FC;
	size?: string;
	background?: string;
}

const HeaderIconWrapper: React.FC<IHeaderIconWrapperProps> = ({ Icon, size = '36px', background = '#F9FEFF' }) => {
	const style = useMemo(() => ({
		width: size,
		height: size,
		background,
		border: '1px solid #E2FBFF',
		borderRadius: '100%',
	}), [size, background]);

	return (
		<Grid container alignItems="center" justify="center" style={style}>
			<Icon />
		</Grid>
	);
};

export default React.memo(HeaderIconWrapper);
