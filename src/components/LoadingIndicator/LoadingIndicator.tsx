import React from 'react';
import { makeStyles } from '@material-ui/core/styles';

export interface ILoadingIndicatorProps {
	small?: boolean;
	size?: number | string;
	className?: string;
}

const SPEED = 1.5;

const useStyles = makeStyles((theme) => ({
	'@keyframes lvRotate': {
		'100%': { transform: 'rotate(360deg)' },
	},
	'@keyframes lvDash': {
		'0%': { strokeDasharray: '0, 150', strokeDashoffset: '0' },
		'50%': { strokeDasharray: '100, 150', strokeDashoffset: '-24' },
		'100%': { strokeDasharray: '0, 150', strokeDashoffset: '-124' },
	},
	svg: {
		animation: `$lvRotate ${SPEED * 1.75}s linear infinite`,
		transformOrigin: 'center',
		display: 'block',
	},
	circle: {
		animation: `$lvDash ${SPEED}s ease-in-out infinite`,
		stroke: theme.palette.primary.main,
		strokeLinecap: 'round',
		fill: 'none',
		strokeWidth: 4,
	},
}));

/**
 * Animated circular loading spinner.
 *
 * @example
 * <LoadingIndicator />
 * <LoadingIndicator small />
 * <LoadingIndicator size={64} />
 */
const LoadingIndicator: React.FC<ILoadingIndicatorProps> = ({ small, size, className }) => {
	const classes = useStyles();
	const dimension = size ?? (small ? '1.25rem' : '3rem');

	return (
		<svg
			viewBox="-24 -24 48 48"
			className={`${classes.svg}${className ? ` ${className}` : ''}`}
			style={{ width: dimension, height: dimension }}
			aria-label="Loading"
			role="status">
			<circle cx="0" cy="0" r="20" className={classes.circle} />
		</svg>
	);
};

export default React.memo(LoadingIndicator);
