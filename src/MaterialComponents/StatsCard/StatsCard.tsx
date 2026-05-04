import React from 'react';
import Grid from '@material-ui/core/Grid';
import Typography from '@material-ui/core/Typography';
import { makeStyles } from '@material-ui/core/styles';
import clsx from 'clsx';
import HeaderIconWrapper from './HeaderIconWrapper';

export interface IStatsCardProps {
	label: string;
	value: string | React.ReactElement;
	Icon?: React.FC<{ size?: string }>;
	subValue?: string | React.ReactElement;
	active?: boolean;
	htmlColor?: string;
	className?: string;
}

interface IStyleProps {
	active: boolean;
	htmlColor: string;
}

const useStyles = makeStyles((theme) => ({
	root: {
		border: ({ active, htmlColor }: IStyleProps) =>
			`1px solid ${htmlColor || (active ? '#34A853' : '#E0E0E0')}`,
		borderRadius: '6px',
		padding: theme.spacing(2),
		background: ({ active, htmlColor }: IStyleProps) =>
			htmlColor || (active ? '#34A853' : '#fff'),
	},
	iconWrap: {
		width: 'fit-content',
	},
	label: {
		marginLeft: theme.spacing(2),
		color: ({ active }: IStyleProps) => (active ? '#fff' : '#1c1c1c'),
	},
	value: {
		fontSize: theme.spacing(2),
		fontWeight: 700,
		color: ({ active }: IStyleProps) => (active ? '#fff' : '#1c1c1c'),
	},
	subValue: {
		fontSize: theme.spacing(2),
		fontWeight: 700,
		marginTop: theme.spacing(1),
		color: ({ active }: IStyleProps) => (active ? '#fff' : '#1c1c1c'),
	},
}));

const StatsCard: React.FC<IStatsCardProps> = ({
	label,
	value,
	Icon,
	subValue,
	active = false,
	htmlColor = '',
	className,
}) => {
	const classes = useStyles({ active, htmlColor });

	return (
		<Grid
			container
			alignItems="center"
			justify="space-between"
			wrap="nowrap"
			className={clsx(classes.root, className)}>
			<Grid container alignItems="center" wrap="nowrap" className={classes.iconWrap}>
				{Icon && (
					<HeaderIconWrapper
						Icon={Icon as React.FC}
						background={active ? '#fff' : ''}
						size="48px"
					/>
				)}
				<Typography className={classes.label} noWrap>
					{label}
				</Typography>
			</Grid>
			<Grid container direction="column" alignItems="flex-end">
				<Typography className={classes.value}>{value}</Typography>
				{subValue && <Typography className={classes.subValue}>{subValue}</Typography>}
			</Grid>
		</Grid>
	);
};

export default React.memo(StatsCard);
