import React from 'react';
import Box from '@material-ui/core/Box';
import type { BoxProps } from '@material-ui/core/Box';
import { makeStyles } from '@material-ui/core/styles';
import clsx from 'clsx';

const useStyles = makeStyles({
	root: {
		background: '#fff',
		boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.06)',
		borderRadius: '6px',
	},
});

const Card: React.FC<BoxProps> = ({ className, ...props }) => {
	const classes = useStyles();
	return <Box {...props} className={clsx(classes.root, className)} />;
};

export default React.memo(Card);
