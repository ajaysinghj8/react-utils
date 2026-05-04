import React from 'react';
import Typography from '@material-ui/core/Typography';
import { makeStyles } from '@material-ui/core/styles';

interface IProps {
	children?: React.ReactNode;
}

const useStyles = makeStyles(() => ({
	nodata: {
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'center',
		height: '100px',
		fontSize: '0.8rem',
	},
}));

const NoDataContainer: React.FC<IProps> = ({ children }) => {
	const classes = useStyles();
	return (
		<Typography variant="caption" className={classes.nodata}>
			{children}
		</Typography>
	);
};

export default React.memo(NoDataContainer);
