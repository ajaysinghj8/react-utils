import React, { useCallback } from 'react';
import Typography from '@material-ui/core/Typography';
import Select from '@material-ui/core/Select';
import InputBase from '@material-ui/core/InputBase';
import MenuItem from '@material-ui/core/MenuItem';
import IconButton from '@material-ui/core/IconButton';
import KeyboardArrowLeft from '@material-ui/icons/KeyboardArrowLeft';
import KeyboardArrowRight from '@material-ui/icons/KeyboardArrowRight';
import { makeStyles } from '@material-ui/core/styles';

const useStyles = makeStyles((theme) => ({
	root: {
		width: '100%',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'flex-end',
		color: theme.palette.text.primary,
		fontSize: theme.typography.pxToRem(14),
		overflow: 'auto',
		'&:last-child': {
			padding: 0,
		},
		'& div': {
			paddingRight: '4px',
			textAlign: 'right',
			textAlignLast: 'right',
		},
	},
	button: {
		'& .MuiIconButton-label': {
			background: '#EAFBFE',
			borderRadius: '4px',
		},
	},
}));

const PAGE_OPTIONS = [20, 50, 100, 200];

interface IPaginationProps {
	count: number;
	current: number;
	changeTo: (value: number) => void;
	limit: number;
	changeLimit: (value: number) => void;
	disabled?: boolean;
	labelRowsPerPage?: string;
	pageOptions?: Array<number>;
	showCurrentPage?: boolean;
	totalCount?: number;
}

const Pagination: React.FC<IPaginationProps> = ({
	count,
	current,
	changeTo,
	limit,
	changeLimit,
	disabled,
	labelRowsPerPage = 'Rows per page:',
	pageOptions = PAGE_OPTIONS,
	showCurrentPage,
	totalCount = 0,
}) => {
	const classes = useStyles();
	const totalPages = ~~(totalCount / limit) + (totalCount % limit ? 1 : 0);

	const handleChangeLimit = useCallback(
		(event: React.ChangeEvent<{ value: unknown }>) => {
			changeLimit(parseInt(event.target.value as string, 10));
		},
		[changeLimit],
	);

	const handlePrev = useCallback(() => changeTo(current - 1), [changeTo, current]);
	const handleNext = useCallback(() => changeTo(current + 1), [changeTo, current]);

	return (
		<div className={classes.root} data-testid="table-pagination">
			<div>
				<Typography color="inherit" variant="body2">
					{labelRowsPerPage}
				</Typography>
			</div>
			<Select
				input={<InputBase />}
				value={limit}
				onChange={handleChangeLimit}
				disabled={disabled || count === 1}>
				{pageOptions.map((opt) => (
					<MenuItem key={opt} value={opt}>
						{opt}
					</MenuItem>
				))}
			</Select>
			<div>
				<IconButton
					disabled={current === 1 || disabled}
					onClick={handlePrev}
					color="primary"
					classes={{ root: classes.button }}>
					<KeyboardArrowLeft />
				</IconButton>
				{!!showCurrentPage && (
					<span>
						{current}/{totalPages}
					</span>
				)}
				<IconButton
					disabled={(totalCount ? current >= totalPages : count === 1 || count < limit) || disabled}
					color="primary"
					classes={{ root: classes.button }}
					onClick={handleNext}>
					<KeyboardArrowRight />
				</IconButton>
			</div>
		</div>
	);
};

export default React.memo(Pagination);
