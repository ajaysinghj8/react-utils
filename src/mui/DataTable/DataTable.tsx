import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import Typography from '@material-ui/core/Typography';
import { makeStyles } from '@material-ui/core/styles';
import TableView from '../TableView/TableView';
import Pagination from '../Pagination/Pagination';
import NoDataContainer from '../NoDataContainer/NoDataContainer';
import CardHeader from '../CardHeader/CardHeader';
import ExportTable from '../ExportTable/ExportTable';
import useService from '../../Hooks/async/useService';
import { getFieldsToRender } from '../TableView/TableView';
import type { IBaseItem, ITableFields, ITableViewClasses } from '../TableView/TableView';

export interface IPagedResponse<T> {
	data: Array<T>;
	total: number;
}

export interface IDataTableProps<T extends IBaseItem> {
	api: (page: number, limit: number) => Promise<IPagedResponse<T>>;
	fields: ITableFields<T>;
	title?: string;
	defaultLimit?: number;
	pageOptions?: Array<number>;
	noRecordMsg?: string;
	defaultEmptyValue?: string | React.ReactElement;
	classes?: ITableViewClasses;
	labelRowsPerPage?: string;
	/** When provided, renders an Export button that downloads the current page as CSV. */
	exportFileName?: string;
	exportLabel?: string;
}

const useStyles = makeStyles((theme) => ({
	toolbar: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'space-between',
		marginBottom: theme.spacing(1),
	},
	footer: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'space-between',
		paddingTop: theme.spacing(1),
		borderTop: '1px solid rgba(0,0,0,0.06)',
	},
	recordCount: {
		whiteSpace: 'nowrap',
		color: theme.palette.text.secondary,
	},
}));

function DataTable<T extends IBaseItem>({
	api,
	fields,
	title,
	defaultLimit = 20,
	pageOptions,
	noRecordMsg,
	defaultEmptyValue,
	classes,
	labelRowsPerPage,
	exportFileName,
	exportLabel,
}: IDataTableProps<T>): React.ReactElement {
	const styles = useStyles();
	const [page, setPage] = useState(1);
	const [limit, setLimit] = useState(defaultLimit);
	const [apiVersion, setApiVersion] = useState(0);
	const mountedRef = useRef(false);

	// When api reference changes after mount (filter change), reset to page 1 and
	// bump apiVersion so useService — which only tracks options — re-fetches.
	useEffect(() => {
		if (!mountedRef.current) {
			mountedRef.current = true;
			return;
		}
		setPage(1);
		setApiVersion(v => v + 1);
	}, [api]);

	// _version is a dep sentinel consumed by useService but not forwarded to the caller's api.
	const wrappedApi = useCallback(
		(p: number, l: number, _version: number) => api(p, l),
		[api],
	);

	const [response, error, loading] = useService(
		wrappedApi,
		[page, limit, apiVersion] as [number, number, number],
	);

	// Compute fields once here and share with TableView + ExportTable — no duplicate processing.
	const resolvedFields = useMemo(() => getFieldsToRender(fields), [fields]);

	const data = response?.data ?? [];
	const total = response?.total ?? 0;

	const handleLimitChange = useCallback((newLimit: number) => {
		setPage(1);
		setLimit(newLimit);
	}, []);

	const showToolbar = !!(title || (exportFileName && data.length > 0));
	const showFooter = total > 0 || loading;

	const from = total > 0 ? (page - 1) * limit + 1 : 0;
	const to = Math.min(page * limit, total);

	if (error) {
		return <NoDataContainer>{error.message}</NoDataContainer>;
	}

	return (
		<div>
			{showToolbar && (
				<div className={styles.toolbar}>
					{title && <CardHeader title={title} />}
					{exportFileName && data.length > 0 && (
						<ExportTable
							data={data}
							fields={fields}
							fileName={exportFileName}
							label={exportLabel}
							resolvedFields={resolvedFields}
						/>
					)}
				</div>
			)}

			<TableView
				data={data}
				fields={fields}
				resolvedFields={resolvedFields}
				loading={loading}
				noRecordMsg={noRecordMsg}
				defaultEmptyValue={defaultEmptyValue}
				classes={classes}
			/>

			{showFooter && (
				<div className={styles.footer}>
					<Typography variant="caption" className={styles.recordCount}>
						{total > 0 ? `Showing ${from}–${to} of ${total}` : ''}
					</Typography>
					<Pagination
						count={data.length}
						current={page}
						changeTo={setPage}
						limit={limit}
						changeLimit={handleLimitChange}
						disabled={loading}
						totalCount={total}
						pageOptions={pageOptions}
						labelRowsPerPage={labelRowsPerPage}
						showCurrentPage
					/>
				</div>
			)}
		</div>
	);
}

export default DataTable;
