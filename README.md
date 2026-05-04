# @ajaysinghj8/react-utils

Tree-shakeable React hooks, components, and RBAC permission system for React ≥ 16.13.1 + TypeScript.

---

## Table of Contents

- [Installation](#installation)
- [Peer Dependencies](#peer-dependencies)
- [Import Paths](#import-paths)
- [Authorization](#authorization)
- [Hooks](#hooks)
  - [Lifecycle](#lifecycle-hooks)
  - [State](#state-hooks)
  - [Async](#async-hooks)
  - [DOM](#dom-hooks)
- [Components](#components)
- [Material Components](#material-components)
  - [DataTable](#datatable)
  - [TableView](#tableview)
  - [ListView](#listview)
  - [Pagination](#pagination)
  - [ProgressBar](#progressbar)
  - [CardHeader · EmptyField · NoDataContainer](#cardheader--emptyfield--nodatacontainer)
- [Utilities](#utilities)
  - [Formatters](#formatters)
  - [Validators](#validators)
  - [Download](#download)
  - [LocalStorage](#localstorage)
  - [Image Compression](#image-compression)

---

## Installation

```bash
yarn add @ajaysinghj8/react-utils
```

---

## Peer Dependencies

Install only what you actually use:

| Dependency | Required by |
|---|---|
| `react` `react-dom` ≥ 16.13.1 | Everything |
| `@material-ui/core` `@material-ui/icons` `@material-ui/lab` ≥ 4 | Material Components |
| `axios` ≥ 0.20 | `useService`, `DataTable` |
| `date-fns` ≥ 2 | `formatDateTime`, `dateDifference` |
| `clsx` ≥ 1 | `TableView`, `DataTable` |
| `jszip` ≥ 3 | `DownloadZIPFile` |
| `compressorjs` ≥ 1 | `CompressorProvider` |

```bash
# Full install
yarn add react react-dom @material-ui/core @material-ui/icons @material-ui/lab axios date-fns clsx jszip compressorjs
```

---

## Import Paths

Import from the root (everything) or from a sub-path for better tree-shaking:

```ts
import { useToggle, useAsync }          from '@ajaysinghj8/react-utils/hooks';
import { ErrorBoundary, Portal }        from '@ajaysinghj8/react-utils/components';
import { Authorized, PermissionProvider } from '@ajaysinghj8/react-utils/authorized';
import { DataTable, TableView }         from '@ajaysinghj8/react-utils/material';
import { formatCurrency, isValidEmail } from '@ajaysinghj8/react-utils/utils';

// Or from the root barrel (less optimal for bundlers):
import { useToggle, DataTable, Authorized } from '@ajaysinghj8/react-utils';
```

---

## Authorization

Role-based access control. Wrap your app once with `PermissionProvider`, then gate any subtree with `Authorized` or the hooks.

### PermissionProvider

```tsx
import { PermissionProvider } from '@ajaysinghj8/react-utils/authorized';

<PermissionProvider
  permissions={['VIEW_USERS', 'EDIT_ORDERS']}
  roles={['admin']}
  rolePermissions={{ admin: ['DELETE_USER', 'MANAGE_SETTINGS'] }}
  superUser={false}
>
  <App />
</PermissionProvider>
```

| Prop | Type | Description |
|---|---|---|
| `permissions` | `string[]` | Direct permissions for the current user |
| `roles` | `string[]` | Roles assigned to the current user |
| `rolePermissions` | `Record<role, permission[]>` | Permissions granted to each role |
| `superUser` | `boolean` | Bypasses all permission checks when `true` |

---

### Authorized (component)

```tsx
import { Authorized } from '@ajaysinghj8/react-utils/authorized';

// Single permission
<Authorized to="EDIT_ORDERS">
  <EditButton />
</Authorized>

// Any of these (OR)
<Authorized to={['EDIT_ORDERS', 'MANAGE_ORDERS']} fallback={<ReadOnlyView />}>
  <EditButton />
</Authorized>

// All of these (AND)
<Authorized to={{ all: ['VIEW_USERS', 'EXPORT_USERS'] }}>
  <ExportButton />
</Authorized>
```

| Prop | Type | Description |
|---|---|---|
| `to` | `IPermissionCheck` | Permission(s) to check (see below) |
| `fallback` | `ReactNode` | Rendered when permission is denied |
| `children` | `ReactNode` | Rendered when permission is granted |

**`IPermissionCheck`** can be:
- `string` — exact permission match
- `string[]` — OR logic: passes if user has **any**
- `{ all: string[] }` — AND logic: passes if user has **all**

---

### useHasAccessTo

```tsx
import { useHasAccessTo } from '@ajaysinghj8/react-utils/authorized';

function OrderActions() {
  const hasAccessTo = useHasAccessTo();

  return (
    <div>
      {hasAccessTo('EDIT_ORDERS') && <EditButton />}
      {hasAccessTo(['DELETE_ORDER', 'ADMIN']) && <DeleteButton />}
      {hasAccessTo({ all: ['VIEW_REPORT', 'EXPORT_REPORT'] }) && <ExportButton />}
    </div>
  );
}
```

---

### withPermission (HOC)

```tsx
import { withPermission } from '@ajaysinghj8/react-utils/authorized';

const ProtectedSettings = withPermission(SettingsPage, {
  permission: 'MANAGE_SETTINGS',
  fallback: <AccessDenied />,
});
```

---

### usePermissions

```tsx
import { usePermissions } from '@ajaysinghj8/react-utils/authorized';

const { permissions, roles, superUser, hasAccessTo } = usePermissions();
```

---

## Hooks

### Lifecycle Hooks

#### useMountEffect

Runs an effect exactly once on mount. Communicates intent more clearly than `useEffect(fn, [])`.

```tsx
import { useMountEffect } from '@ajaysinghj8/react-utils/hooks';

useMountEffect(() => {
  analytics.track('page_view');
});
```

#### useUnmountEffect

Runs an effect on unmount. Always captures the latest version of the callback.

```tsx
import { useUnmountEffect } from '@ajaysinghj8/react-utils/hooks';

useUnmountEffect(() => {
  subscription.unsubscribe();
});
```

#### useIsFirstRender

Returns `true` on the first render only. Never triggers a re-render.

```tsx
import { useIsFirstRender } from '@ajaysinghj8/react-utils/hooks';

const isFirst = useIsFirstRender();
// isFirst === true on first render, false on all subsequent
```

---

### State Hooks

#### useToggle

```tsx
import { useToggle } from '@ajaysinghj8/react-utils/hooks';

const [isOpen, toggle, setIsOpen] = useToggle(false);

<button onClick={toggle}>Toggle</button>
<button onClick={() => setIsOpen(true)}>Open</button>
```

#### usePrevious

```tsx
import { usePrevious } from '@ajaysinghj8/react-utils/hooks';

const [count, setCount] = useState(0);
const prevCount = usePrevious(count); // undefined on first render
```

#### useCounter

```tsx
import { useCounter } from '@ajaysinghj8/react-utils/hooks';

const { count, increment, decrement, reset, set } = useCounter({
  initial: 0,
  min: 0,
  max: 10,
  step: 2,
});
```

| Option | Type | Default | Description |
|---|---|---|---|
| `initial` | `number` | `0` | Starting value |
| `min` | `number` | `−∞` | Lower bound (clamped on decrement) |
| `max` | `number` | `+∞` | Upper bound (clamped on increment) |
| `step` | `number` | `1` | Amount per increment/decrement |

#### useLocalStorage / useSessionStorage

```tsx
import { useLocalStorage, useSessionStorage } from '@ajaysinghj8/react-utils/hooks';

const [theme, setTheme, removeTheme] = useLocalStorage('theme', 'light');

// Custom serializer (e.g. for dates)
const [date, setDate] = useLocalStorage('lastVisit', new Date(), {
  serializer: (d) => d.toISOString(),
  deserializer: (s) => new Date(s),
});
```

`useLocalStorage` also syncs across browser tabs via the `storage` event.

| Param | Type | Description |
|---|---|---|
| `key` | `string` | Storage key |
| `initialValue` | `T` | Fallback when key is absent |
| `options.serializer` | `(T) => string` | Custom stringify (default `JSON.stringify`) |
| `options.deserializer` | `(string) => T` | Custom parse (default `JSON.parse`) |

Returns `[value, setValue, removeValue]`.

---

### Async Hooks

#### useAsync

```tsx
import { useAsync } from '@ajaysinghj8/react-utils/hooks';

const { state, execute } = useAsync(
  () => fetchUserById(userId),
  [userId],           // re-runs when userId changes
  { immediate: true } // default: true
);

if (state.status === 'loading') return <Spinner />;
if (state.status === 'error')   return <Error msg={state.error.message} />;
if (state.status === 'success') return <UserCard user={state.data} />;
```

Set `immediate: false` to run only via `execute()` (useful for mutations).

```tsx
const { state, execute } = useAsync(
  () => submitForm(formData),
  [formData],
  { immediate: false },
);

<button onClick={execute}>Submit</button>
```

#### useFetch

```tsx
import { useFetch } from '@ajaysinghj8/react-utils/hooks';

const { state, refetch } = useFetch<User[]>('/api/users', { skip: !isReady });

if (state.status === 'success') return <List items={state.data} />;
```

| Option | Type | Description |
|---|---|---|
| `skip` | `boolean` | Prevents fetch when `true` |
| ...rest | `RequestInit` | Passed directly to `fetch()` |

Pass `null` as the URL to skip the fetch declaratively.

#### useService

Axios-backed fetching. Mirrors the pattern from crm-frontend-react. The API function receives all options args plus an Axios `CancelToken` as its last argument — in-flight requests are cancelled when options change or the component unmounts.

```tsx
import { useService } from '@ajaysinghj8/react-utils/hooks';

const [users, error, loading] = useService(
  fetchUsersApi,      // (page, limit, cancelToken?) => Promise<T>
  [page, limit],      // re-fetches when these change
  isDisabled,         // optional: skip the call
);
```

```ts
// API function shape
async function fetchUsersApi(page: number, limit: number) {
  const { data } = await axios.get('/api/users', { params: { page, limit } });
  return data;
}
```

Returns `[data | undefined, IError | null, isLoading]`.

**`IError`**: `{ name, message, code, stack, data? }`

#### useDebounce / useThrottle

```tsx
import { useDebounce, useThrottle } from '@ajaysinghj8/react-utils/hooks';

const [query, setQuery] = useState('');
const debouncedQuery = useDebounce(query, 400); // waits 400 ms after last change

const [scroll, setScroll] = useState(0);
const throttledScroll = useThrottle(scroll, 100); // updates at most once per 100 ms
```

---

### DOM Hooks

#### useMediaQuery

```tsx
import { useMediaQuery } from '@ajaysinghj8/react-utils/hooks';

const isMobile = useMediaQuery('(max-width: 768px)');
const prefersDark = useMediaQuery('(prefers-color-scheme: dark)');
```

#### useClickOutside

```tsx
import { useClickOutside } from '@ajaysinghj8/react-utils/hooks';

const ref = useClickOutside<HTMLDivElement>(() => setOpen(false));

<div ref={ref}>
  <DropdownMenu />
</div>
```

#### useWindowSize

```tsx
import { useWindowSize } from '@ajaysinghj8/react-utils/hooks';

const { width, height } = useWindowSize();
```

#### useIntersectionObserver

```tsx
import { useIntersectionObserver } from '@ajaysinghj8/react-utils/hooks';

const [ref, entry] = useIntersectionObserver<HTMLDivElement>({ threshold: 0.5 });

const isVisible = entry?.isIntersecting ?? false;

<div ref={ref}>
  {isVisible ? 'Visible' : 'Hidden'}
</div>
```

---

## Components

### ErrorBoundary

```tsx
import { ErrorBoundary } from '@ajaysinghj8/react-utils/components';

// Static fallback
<ErrorBoundary fallback={<p>Something went wrong.</p>}>
  <RiskyComponent />
</ErrorBoundary>

// Function fallback — receives the error and a reset callback
<ErrorBoundary
  fallback={(error, reset) => (
    <div>
      <p>{error.message}</p>
      <button onClick={reset}>Retry</button>
    </div>
  )}
  onError={(error, info) => logger.error(error, info)}
>
  <RiskyComponent />
</ErrorBoundary>
```

### AsyncBoundary

Combines `ErrorBoundary` (outer) and `Suspense` (inner) in the correct nesting order.

```tsx
import { AsyncBoundary } from '@ajaysinghj8/react-utils/components';

<AsyncBoundary
  fallback={<Spinner />}
  errorFallback={(error, reset) => <ErrorCard error={error} onRetry={reset} />}
>
  <LazyComponent />
</AsyncBoundary>
```

### Portal

SSR-safe portal. Renders children into `document.body` or a custom container.

```tsx
import { Portal } from '@ajaysinghj8/react-utils/components';

<Portal>
  <Toast message="Saved!" />
</Portal>

<Portal container={document.getElementById('modal-root')}>
  <Modal />
</Portal>
```

### If / Show

Lightweight conditional rendering without ternaries.

```tsx
import { If, Show } from '@ajaysinghj8/react-utils/components';

<If condition={isAdmin} then={<AdminPanel />} else={<ReadOnly />} />

<Show when={isLoaded} fallback={<Skeleton />}>
  <Content />
</Show>
```

### Slot

Flexible render-props slot. Supports both a `render` prop and function children.

```tsx
import { Slot } from '@ajaysinghj8/react-utils/components';

// render prop
<Slot render={(props) => <Button {...props} />} slotProps={{ disabled: true }} />

// function children
<Slot slotProps={{ count: 5 }}>
  {({ count }) => <Badge>{count}</Badge>}
</Slot>

// static children passthrough
<Slot>
  <Icon />
</Slot>
```

---

## Material Components

Requires `@material-ui/core`, `@material-ui/icons`, `clsx`.

```ts
import { DataTable, TableView, ListView, Pagination } from '@ajaysinghj8/react-utils/material';
```

---

### DataTable

Server-paginated table. Pass an API function — the component manages page, limit, loading, and error state automatically.

```tsx
import { DataTable } from '@ajaysinghj8/react-utils/material';
import type { IPagedResponse } from '@ajaysinghj8/react-utils/material';

interface IUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

// API function: receives (page, limit) and returns { data, total }
async function fetchUsers(page: number, limit: number): Promise<IPagedResponse<IUser>> {
  const res = await axios.get('/api/users', { params: { page, limit } });
  return { data: res.data.items, total: res.data.total };
}

function UsersPage() {
  return (
    <DataTable<IUser>
      api={fetchUsers}
      fields={['name', 'email', 'role']}
      title="Users"
      defaultLimit={20}
    />
  );
}
```

**With filters** — wrap in `useCallback` so reference only changes when filters change:

```tsx
function UsersPage({ status }: { status: string }) {
  const api = useCallback(
    (page: number, limit: number) =>
      fetchUsers(page, limit, status),
    [status],
  );

  return <DataTable api={api} fields={userFields} />;
}
```

When `api` reference changes (e.g. `status` changes), `DataTable` automatically resets to page 1 and re-fetches.

| Prop | Type | Default | Description |
|---|---|---|---|
| `api` | `(page, limit) => Promise<IPagedResponse<T>>` | required | Data source |
| `fields` | `ITableFields<T>` | required | Column definitions |
| `title` | `string` | — | Section heading |
| `defaultLimit` | `number` | `20` | Initial rows per page |
| `pageOptions` | `number[]` | `[20,50,100,200]` | Rows-per-page choices |
| `noRecordMsg` | `string` | `'No Record Found!'` | Empty state text |
| `defaultEmptyValue` | `string \| ReactElement` | `<EmptyField />` | Cell fallback |
| `classes` | `ITableViewClasses` | — | Style overrides (see TableView) |
| `labelRowsPerPage` | `string` | `'Rows per page:'` | Pagination label |

**`IPagedResponse<T>`**: `{ data: T[]; total: number }`

---

### TableView

Renders a Material UI table from typed data. Use `DataTable` for server pagination; use `TableView` directly when you already have the data in memory.

```tsx
import { TableView } from '@ajaysinghj8/react-utils/material';
import type { ITableFields } from '@ajaysinghj8/react-utils/material';

interface IOrder {
  id: number;
  orderId: string;
  amount: number;
  status: string;
  createdAt: string;
}

const fields: ITableFields<IOrder> = [
  'orderId',
  {
    title: 'Amount',
    key: 'amount',
    value: (v) => formatCurrency(v),
    exportValue: (v) => v,
  },
  {
    title: 'Status',
    key: 'status',
    value: (v) => <StatusChip status={v} />,
    exportable: false,
  },
  {
    title: 'Date',
    key: 'createdAt',
    value: (v) => formatDateTime(v),
  },
  {
    title: 'Actions',
    condition: () => hasAccessTo('EDIT_ORDER'),
    value: (_v, item) => <EditButton id={item.id} />,
    exportable: false,
  },
];

<TableView<IOrder>
  data={orders}
  fields={fields}
  title="Recent Orders"
  loading={isLoading}
/>
```

**Field definition** — each element of `fields` is either:

- `string` — key name used as both column header and data accessor
- `object`:

| Key | Type | Default | Description |
|---|---|---|---|
| `title` | `string \| ReactElement` | key name | Column header |
| `key` | `keyof T` | inferred from title | Data accessor |
| `value` | `(val, item) => ReactElement \| string` | raw value | Cell renderer |
| `condition` | `() => boolean` | `() => true` | Hides column when `false` |
| `exportable` | `boolean` | `true` | Included in CSV export |
| `exportValue` | `(val, item) => string \| number` | — | Raw value for CSV export |

**Style overrides** — pass a `classes` prop to override any part of the table styling:

```tsx
<TableView
  data={data}
  fields={fields}
  classes={{
    tableHeader: styles.blueHeader,  // header row background
    cell: styles.compactCell,        // all cells (header + body)
    row: styles.stripeRow,           // body rows (alternating stripe)
    table: styles.fixedWidth,        // <Table> element
    loadingContainer: styles.dim,    // <TableContainer> when loading
  }}
/>
```

| Prop | Type | Default | Description |
|---|---|---|---|
| `data` | `T[]` | required | Row data |
| `fields` | `ITableFields<T>` | required | Column definitions |
| `title` | `string` | — | Section heading |
| `loading` | `boolean` | `false` | Dims table during fetch |
| `as` | `'div' \| 'list' \| ''` | `''` | Override table element tags |
| `defaultEmptyValue` | `string \| ReactElement` | `<EmptyField />` | Shown for empty/null cells |
| `noRecordMsg` | `string` | `'No Record Found!'` | Shown when `data` is empty |
| `classes` | `ITableViewClasses` | — | Per-slot class overrides |

**Exported helpers** — useful for CSV export outside the component:

```ts
import { getFieldsToRender, getValue, getExportValue } from '@ajaysinghj8/react-utils/material';

const visibleFields = getFieldsToRender(fields);
const csvRows = data.map(item =>
  visibleFields
    .filter(f => f.exportable)
    .map(f => getExportValue(f, item))
);
```

---

### ListView

Renders key: value pairs for a single object in a responsive grid. Good for detail/summary sections.

```tsx
import { ListView } from '@ajaysinghj8/react-utils/material';
import type { IListFields } from '@ajaysinghj8/react-utils/material';

interface IMerchant {
  name: string;
  phone: string;
  email: string;
  city: string;
  status: string;
}

const fields: IListFields<IMerchant> = [
  'name',
  'phone',
  {
    key: 'email',
    title: 'Email Address',
    value: (v) => <a href={`mailto:${v}`}>{v}</a>,
  },
  {
    key: 'status',
    value: (v) => <StatusChip status={v} />,
  },
  {
    key: 'city',
    condition: (item) => item.status === 'ACTIVE',
  },
];

<ListView<IMerchant>
  title="Merchant Details"
  data={merchant}
  fields={fields}
  delimiter=" : "
  defaultEmptyValue="N/A"
/>
```

**Side-by-side layouts** with `fromGroup`:

```tsx
import { ListView, fromGroup } from '@ajaysinghj8/react-utils/material';

// Interleaves two column lists: col1[0], col2[0], col1[1], col2[1], ...
const fields = fromGroup([personalFields, businessFields]);
<ListView data={merchant} fields={fields} />
```

| Prop | Type | Default | Description |
|---|---|---|---|
| `data` | `T` | required | The object to display |
| `fields` | `IListFields<T>` | required | Field definitions |
| `title` | `string` | — | Section heading with divider |
| `gridSize` | `[xs, sm, md, lg]` | `[12, 6, 3, 3]` | MUI Grid column sizes |
| `spacing` | `GridSpacing` | `0` | Grid gap |
| `delimiter` | `string` | `' : '` | Separator between label and value |
| `defaultEmptyValue` | `string` | `'N/A'` | Shown for empty/null values |
| `noWrap` | `boolean` | `false` | Prevents text wrapping |

---

### Pagination

Standalone pagination bar with rows-per-page selector and prev/next navigation.

```tsx
import { Pagination } from '@ajaysinghj8/react-utils/material';

const [page, setPage] = useState(1);
const [limit, setLimit] = useState(20);

<Pagination
  count={data.length}
  current={page}
  changeTo={setPage}
  limit={limit}
  changeLimit={(newLimit) => { setPage(1); setLimit(newLimit); }}
  totalCount={totalRecords}
  showCurrentPage
/>
```

| Prop | Type | Default | Description |
|---|---|---|---|
| `count` | `number` | required | Items on current page |
| `current` | `number` | required | Current page number (1-based) |
| `changeTo` | `(page) => void` | required | Page change handler |
| `limit` | `number` | required | Current rows per page |
| `changeLimit` | `(limit) => void` | required | Rows-per-page change handler |
| `totalCount` | `number` | `0` | Total records (for page count) |
| `pageOptions` | `number[]` | `[20,50,100,200]` | Rows-per-page options |
| `showCurrentPage` | `boolean` | `false` | Shows `current/total` display |
| `disabled` | `boolean` | `false` | Disables all controls |
| `labelRowsPerPage` | `string` | `'Rows per page:'` | Selector label |

---

### ProgressBar

```tsx
import { ProgressBar } from '@ajaysinghj8/react-utils/material';

<ProgressBar loading={isFetching} />
```

Renders a Material UI `LinearProgress` that is visible (`opacity: 1`) when `loading` is true and invisible (`opacity: 0`) otherwise — preserving layout space.

---

### CardHeader · EmptyField · NoDataContainer

Lower-level building blocks used internally by `TableView` and `ListView`. Available for use in custom layouts.

```tsx
import { CardHeader, EmptyField, NoDataContainer } from '@ajaysinghj8/react-utils/material';

<CardHeader title="Section Title" divider />

// In a table cell or form field
<EmptyField />  // renders grey "N/A"

// For empty states
<NoDataContainer>No results match your search.</NoDataContainer>
```

---

## Utilities

### Formatters

```ts
import {
  formatDateTime, formatCurrency, formatNumber,
  formatBooleanValue, dateDifference, getColorByStatus,
} from '@ajaysinghj8/react-utils/utils';
```

#### formatDateTime

```ts
formatDateTime('2024-03-15T10:30:00')         // '15/03/24 10:30'
formatDateTime(1710496200000)                  // '15/03/24 10:30'
formatDateTime('2024-03-15', false)            // '15/03/24'
formatDateTime('2024-03-15', true, 'MM/dd/yyyy HH:mm') // '03/15/2024 10:30'
```

#### formatCurrency / formatNumber

```ts
formatCurrency(123456.78)   // '₹1,23,456.78'
formatCurrency(0)           // '₹0'
formatNumber(1234567.5)     // '12,34,567.5'
```

#### formatBooleanValue

```ts
formatBooleanValue('true')   // 'Yes'
formatBooleanValue('false')  // 'No'
```

#### dateDifference

```ts
// Today is 2024-03-20
dateDifference('2024-03-15')  // 5
dateDifference('2024-03-25')  // -5
```

#### getColorByStatus

```ts
getColorByStatus('APPROVED')  // 'green'
getColorByStatus('REJECTED')  // 'red'
getColorByStatus('PENDING')   // 'yellow'

// With overrides
getColorByStatus('CUSTOM_STATUS', { CUSTOM_STATUS: '#ff6b00' })  // '#ff6b00'
```

Built-in status → color map:

| Color | Statuses |
|---|---|
| `green` | APPROVED, SUCCESS, YES, ACTIVE, CREDIT, EARNED, FULFILMENT_SUCCESS |
| `red` | REJECTED, FAILED, NO, INACTIVE, DEBIT, CANCEL, CANCELLED, REDEEMED |
| `yellow` | PENDING |
| `cyan` | REFUNDED |
| `black` | *(fallback)* |

---

### Validators

```ts
import { isValidEmail, isValidMobile, isValidPincode, isNumeric } from '@ajaysinghj8/react-utils/utils';

isValidEmail('user@example.com')   // true
isValidMobile('9876543210')        // true  (Indian numbers: 6/7/8/9 prefix, 10 digits)
isValidPincode('110001')           // true  (Indian 6-digit PIN)
isNumeric('12345')                 // true

// Regex constants (for form validation libraries)
import { EMAIL_REGEX, MOBILE_REGEX, PINCODE_REGEX, NUMBER_REGEX } from '@ajaysinghj8/react-utils/utils';
```

---

### Download

```ts
import { DownloadCSVFile, DownloadFile, DownloadZIPFile } from '@ajaysinghj8/react-utils/utils';

// CSV
DownloadCSVFile(csvString, 'report');          // downloads report.csv

// Custom format
DownloadFile(content, 'export', 'application/json', 'json');

// ZIP (requires jszip)
await DownloadZIPFile(
  [
    { name: 'users.csv', data: csvData },
    { name: 'orders.csv', data: ordersBlob },
  ],
  'export',   // downloads export.zip
);
```

---

### LocalStorage

Version-aware localStorage helpers with a configurable key prefix.

```ts
import { saveState, loadState, removeState } from '@ajaysinghj8/react-utils/utils';

// Keys are automatically prefixed with `packageName_packageVersion_`
saveState('filters', { status: 'ACTIVE', page: 1 });  // true on success
const filters = loadState<IFilters>('filters');        // IFilters | null
removeState('filters');
removeState(['filters', 'sorting']);                   // remove multiple

// Skip prefix
saveState('raw_key', value, true);
loadState('raw_key', true);
```

---

### Image Compression

Factory pattern. Call once to create a reusable compressor with your settings.

```ts
import { CompressorProvider, DEFAULT_IMAGE_CONFIG } from '@ajaysinghj8/react-utils/utils';

const compress = CompressorProvider({ quality: 0.6 });

// Accept File, Blob, or base64/data-URL
const base64 = await compress(file);      // resolves to data URL string
const base64 = await compress(blob);
const base64 = await compress(dataUrl);
```

| Config | Default | Description |
|---|---|---|
| `quality` | `0.2` | Compression quality (0–1) |
| `strict` | `false` | Throw on non-image files |
| `checkOrientation` | `false` | Auto-correct EXIF orientation |
