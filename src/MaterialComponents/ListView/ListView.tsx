import React, { useMemo } from 'react';
import Grid from '@material-ui/core/Grid';
import type { GridSize, GridSpacing } from '@material-ui/core/Grid';
import Typography from '@material-ui/core/Typography';
import { makeStyles } from '@material-ui/core/styles';

import CardHeader from '../CardHeader/CardHeader';

const useStyles = makeStyles((theme) => ({
	root: {
		display: 'inline-flex',
	},
	rootNoWrap: {
		display: 'inline-flex',
		whiteSpace: 'nowrap',
	},
	heading: {
		flex: 1,
		textTransform: 'capitalize',
	},
	value: {
		flex: 1,
		flexBasis: 'inherit',
	},
	delimiter: {
		color: theme.palette.text.primary,
		marginRight: theme.spacing(0.5),
	},
	emptyValue: {
		color: theme.palette.text.hint,
	},
	main: {
		paddingLeft: theme.spacing(2),
	},
}));

interface IField<T, K extends keyof T> {
	id: string;
	key: K;
	title: string;
	condition: (item: T) => boolean;
	value: (val: T[K], item: T) => React.ReactElement | string;
}

interface IFieldConfig<T, K extends keyof T> {
	id?: string;
	key: K;
	title?: string;
	condition?: (item: T) => boolean;
	value?: (val: T[K], item: T) => React.ReactElement | string;
}

export type IListFields<T> = Array<IFieldConfig<T, keyof T> | keyof T>;

function defaultFieldValue<T, K extends keyof T>(v: T[K]): string {
	return v == null ? '' : String(v);
}

function transformField<T, K extends keyof T>(field: IListFields<T>[number]): IField<T, K> {
	if (typeof field === 'object') {
		const f = field as unknown as IFieldConfig<T, K>;
		return {
			id: f.id || f.key.toString(),
			title: f.key.toString().replace(/_/g, ' '),
			condition: () => true,
			value: defaultFieldValue,
			...f,
		};
	}
	return {
		id: field as string,
		key: field as K,
		title: field.toString().replace(/_/g, ' '),
		condition: () => true,
		value: defaultFieldValue,
	} as IField<T, K>;
}

function canShow<T>(field: IField<T, keyof T>, data: T): boolean {
	return typeof field.condition === 'function' ? field.condition(data) : true;
}

const getDefaultValue = (
	value: string | React.ReactElement,
	defaultEmptyValue: string,
	className: string,
): string | React.ReactElement => {
	if (value === '' || value === null || value === undefined)
		return <span className={className}>{defaultEmptyValue}</span>;
	return value;
};

interface IListViewProps<T> {
	title?: string;
	data: T;
	fields: IListFields<T>;
	children?: React.ReactElement;
	gridSize?: [GridSize, GridSize, GridSize, GridSize];
	spacing?: GridSpacing;
	delimiter?: string;
	defaultEmptyValue?: string;
	noWrap?: boolean;
}

function ListView<T>({
	title,
	data,
	fields,
	children,
	gridSize = [12, 6, 3, 3],
	spacing = 0,
	delimiter = ' : ',
	defaultEmptyValue = 'N/A',
	noWrap = false,
}: IListViewProps<T>): React.ReactElement {
	const classes = useStyles();
	const displayFields = useMemo(
		() => fields.map(transformField).filter((f) => canShow(f, data)),
		[fields, data],
	);
	const rootClass = noWrap ? classes.rootNoWrap : classes.root;

	return (
		<>
			{title && <CardHeader title={title} divider />}
			<Grid
				container
				component="ul"
				spacing={spacing}
				justify="flex-start"
				alignItems="baseline"
				className={classes.main}>
				{displayFields.map((field) => (
					<Grid
						key={field.id}
						item
						xs={gridSize[0]}
						sm={gridSize[1]}
						md={gridSize[2]}
						lg={gridSize[3]}
						component="li"
						className={rootClass}>
						{field.title && (
							<>
								<Typography variant="body2" classes={{ root: classes.heading }}>
									{field.title}
								</Typography>
								<b className={classes.delimiter}>{delimiter}</b>
								<Typography component="p" variant="subtitle2" color="primary" classes={{ root: classes.value }}>
									<b>
										{getDefaultValue(
											field.value(data[field.key], data),
											defaultEmptyValue,
											classes.emptyValue,
										)}
									</b>
								</Typography>
							</>
						)}
					</Grid>
				))}
				{children}
			</Grid>
		</>
	);
}

export default ListView;

const idGenerator = () => {
	let next = 1;
	return () => next++;
};

/** Interleave multiple field arrays column-by-column for side-by-side ListView layouts. */
export function fromGroup<T>(arrFields: Array<IListFields<T>>): IListFields<T> {
	const maxLen = Math.max(...arrFields.map((f) => f.length));
	const result: IListFields<T> = [];
	const nextId = idGenerator();
	for (let i = 0; i < maxLen; i++) {
		for (const fields of arrFields) {
			result.push(fields[i] ?? ({ id: `empty-${nextId()}`, title: '', key: '' } as IFieldConfig<T, keyof T>));
		}
	}
	return result;
}
