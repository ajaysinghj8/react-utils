import React from 'react';
import Box from '@material-ui/core/Box';
import Divider from '@material-ui/core/Divider';
import { makeStyles } from '@material-ui/core/styles';
import Typography from '@material-ui/core/Typography';

export interface ICardHeaderProps {
	title: string;
	divider?: boolean;
	mb?: number;
}

const useStyles = makeStyles((theme) => ({
	title: {
		fontSize: theme.spacing(2.5),
		fontWeight: 500,
	},
}));

const CardHeader: React.FC<ICardHeaderProps> = ({ title, divider = false, mb = 1.5 }) => {
	const classes = useStyles();
	return (
		<Box mb={mb}>
			<Typography color="primary" className={classes.title}>
				{title}
			</Typography>
			{divider && <Divider />}
		</Box>
	);
};

export default React.memo(CardHeader);
