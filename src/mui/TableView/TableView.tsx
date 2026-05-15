import React, { useMemo } from 'react';
import Table from '@material-ui/core/Table';
import TableBody from '@material-ui/core/TableBody';
import TableCell from '@material-ui/core/TableCell';
import TableContainer from '@material-ui/core/TableContainer';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';
import { makeStyles } from '@material-ui/core/styles';
import clsx from 'clsx';
import CardHeader from '../CardHeader/CardHeader';
import EmptyField from '../EmptyField/EmptyField';
import NoDataContainer from '../NoDataContainer/NoDataContainer';

const useStyles = makeStyles({
	smallCell: {
		wordBreak: 'break-word',
		textAlign: 'center',
		padding: '16px 4px',
		fontSize: '0.8rem',
		border: 0,
	},
	root: {
		opacity: 0.7,
	},
	Table: {
		overflowX: 'scroll',
		minWidth: 'max-content',
	},
	tableHeader: {
		background: '#EAFBFE',
		'& :first-child': {
			borderTopLeftRadius: '6px',
		},
		'& :last-child': {
			borderTopRightRadius: '6px',
		},
	},
	styledRow: {
		'&:nth-of-type(even)': {
			backgroundColor: '#F5FEFF',
		},
	},
});

export interface IBaseItem {
	id: number | string;
}

export interface ITableFieldObjectFilled<T, K extends keyof T> {
	title: string | React.ReactElement;
	condition: () => boolean;
	value: (value: T[K], item: T) => string | React.ReactElement;
	key: K;
	exportable: boolean;
	exportValue?: (value: T[K], item: T) => string | number;
}

interface ITableFieldObject<T, K extends keyof T> {
	title: string | React.ReactElement;
	condition?: () => boolean;
	value?: (value: T[K], item: T) => React.ReactElement | string | number | null | undefined | boolean;
	key?: K;
	exportable?: boolean;
	exportValue?: (value: T[K], item: T) => string | number;
}

export type ITableField<T> = ITableFieldObject<T, keyof T> | string;
export type ITableFields<T> = Array<ITableField<T>>;

export interface ITableViewClasses {
	cell?: string;
	loadingContainer?: string;
	table?: string;
	tableHeader?: string;
	row?: string;
}

interface ITableViewProps<T> {
	title?: string;
	data: Array<T>;
	loading?: boolean;
	fields: ITableFields<T>;
	/** Pre-computed fields from a parent (e.g. DataTable). When provided, skips recomputation. */
	resolvedFields?: Array<ITableFieldObjectFilled<T, keyof T>>;
	as?: 'div' | 'list' | '';
	defaultEmptyValue?: string | React.ReactElement;
	noRecordMsg?: string;
	classes?: ITableViewClasses;
}

export function getValue<T>(field: ITableFieldObjectFilled<T, keyof T>, item: T): string | React.ReactElement {
	const val = Reflect.get(item || {}, field.key);
	return field.value(val, item);
}

export function getExportValue<T>(field: ITableFieldObjectFilled<T, keyof T>, item: T): string | number {
	if (!field.exportValue) return '';
	const val = Reflect.get(item || {}, field.key);
	return field.exportValue(val, item);
}

export function getDefaultValue(
	value: string | React.ReactElement,
	defaultEmptyValue: string | React.ReactElement,
): string | React.ReactElement {
	if (value === '' || value === null || value === undefined) return defaultEmptyValue;
	return value;
}

const truthyCondition = () => true;

function returnValue<T>(val: T): string {
	return (val as unknown) as string;
}

function transformField<T>(field: ITableField<T>): ITableFieldObjectFilled<T, keyof T> {
	if (typeof field === 'string') {
		return {
			key: field.toLocaleLowerCase().replace(/ /g, '_') as keyof T,
			title: field,
			condition: truthyCondition,
			value: returnValue,
			exportable: true,
		};
	}
	const f = field as ITableFieldObject<T, keyof T>;
	const key = f.key ?? (typeof f.title === 'string'
		? f.title.toLocaleLowerCase().replace(/ /g, '_') as keyof T
		: undefined);
	return {
		key: key as keyof T,
		title: f.title,
		condition: f.condition ?? truthyCondition,
		value: (f.value ?? returnValue) as ITableFieldObjectFilled<T, keyof T>['value'],
		exportable: Reflect.has(f, 'exportable') ? (f.exportable as boolean) : true,
		exportValue: f.exportValue,
	};
}

function getFields<T>(fields: ITableFields<T>): Array<ITableFieldObjectFilled<T, keyof T>> {
	return fields.map(transformField).filter(f => f.condition());
}

export { getFields as getFieldsToRender };

interface IExtraProps<T> {
	component?: T | undefined;
}

function TableView<T extends IBaseItem>({
	data,
	loading = false,
	fields,
	resolvedFields,
	title,
	as: tagType = '',
	defaultEmptyValue = <EmptyField />,
	noRecordMsg = 'No Record Found!',
	classes: overrideClasses,
}: ITableViewProps<T>): React.ReactElement {
	const classes = useStyles();

	const extraProps: IExtraProps<'div'> = tagType ? { component: 'div' } : {};
	const extraPropsList: IExtraProps<'div' | 'ul'> = tagType ? { component: tagType === 'div' ? 'div' : 'ul' } : {};
	const extraPropsListItem: IExtraProps<'div' | 'li'> = tagType
		? { component: tagType === 'div' ? 'div' : 'li' }
		: {};

	// Use pre-computed fields from parent when available — avoids reprocessing the same array.
	const fieldsToRender = useMemo(
		() => resolvedFields ?? getFields(fields),
		[fields, resolvedFields],
	);

	return (
		<>
			{title && <CardHeader title={title} />}
			{!data.length ? (
				<NoDataContainer>{String(noRecordMsg)}</NoDataContainer>
			) : (
				<TableContainer className={clsx(loading && classes.root, overrideClasses?.loadingContainer)}>
					<Table {...extraProps} size="small" className={clsx(classes.Table, overrideClasses?.table)} role="table">
						<TableHead {...extraPropsList} role="rowgroup">
							<TableRow {...extraPropsListItem} role="row" className={clsx(classes.tableHeader, overrideClasses?.tableHeader)}>
								{fieldsToRender.map((field, i) => (
									<TableCell
										{...extraProps}
										key={typeof field.title === 'string' ? field.title : i}
										className={clsx(classes.smallCell, overrideClasses?.cell)}
										role="columnheader">
										{field.title}
									</TableCell>
								))}
							</TableRow>
						</TableHead>
						<TableBody {...extraPropsList} role="rowgroup">
							{data.map((item) => (
								<TableRow
									{...extraPropsListItem}
									key={item.id}
									hover
									role="row"
									classes={{ root: clsx(classes.styledRow, overrideClasses?.row) }}>
									{fieldsToRender.map((field, i) => (
										<TableCell
											{...extraProps}
											key={i}
											className={clsx(classes.smallCell, overrideClasses?.cell)}
											role="cell">
											{getDefaultValue(getValue(field, item), defaultEmptyValue)}
										</TableCell>
									))}
								</TableRow>
							))}
						</TableBody>
					</Table>
				</TableContainer>
			)}
		</>
	);
}

export default TableView;
