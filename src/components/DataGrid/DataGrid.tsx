import { useMemo, useState } from 'react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  type SortingState,
  type ColumnFiltersState,
  type VisibilityState,
  useReactTable,
} from '@tanstack/react-table';
import type { SecurityEvent } from '../../types/index';
import { formatEventDate } from '../../utils/dateUtils';
import styles from './DataGrid.module.css';

interface DataGridProps {
  data: SecurityEvent[];
  onSelectEvent: (event: SecurityEvent) => void;
  isLoading?: boolean;
  error?: string | null;
}

const columnHelper = createColumnHelper<SecurityEvent>();

export function DataGrid({
  data,
  onSelectEvent,
  isLoading = false,
  error = null,
}: DataGridProps) {
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'timestamp', desc: true },
  ]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [globalFilter, setGlobalFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const columns = useMemo(
    () => [
      columnHelper.accessor('timestamp', {
        header: 'Time',
        cell: (info) => formatEventDate(info.getValue()),
        size: 180,
      }),
      columnHelper.accessor('type', {
        header: 'Type',
        cell: (info) => {
          const type = info.getValue();
          const icons: Record<string, string> = {
            motion_alert: '◉',
            door_access: '▣',
            plate_read: '◈',
            alarm_trigger: '⬡',
          };
          return `${icons[type] ?? '·'} ${type.replace(/_/g, ' ').toUpperCase()}`;
        },
        size: 160,
      }),
      columnHelper.accessor('severity', {
        header: 'Severity',
        cell: (info) => {
          const severity = info.getValue();
          return (
            <span className={`${styles.badge} ${styles[`severity-${severity}`] ?? ''}`}>
              {severity.toUpperCase()}
            </span>
          );
        },
        size: 100,
      }),
      columnHelper.accessor('location', {
        header: 'Location',
        cell: (info) => info.getValue(),
        size: 210,
      }),
      columnHelper.accessor('description', {
        header: 'Description',
        cell: (info) => {
          const desc = info.getValue();
          return (
            <span title={desc} className={styles.truncate}>
              {desc}
            </span>
          );
        },
      }),
      columnHelper.accessor('status', {
        header: 'Status',
        cell: (info) => {
          const status = info.getValue();
          return (
            <span className={`${styles.statusBadge} ${styles[`status-${status}`] ?? ''}`}>
              {status.toUpperCase()}
            </span>
          );
        },
        size: 130,
      }),
    ],
    []
  );

  const filteredData = useMemo(() => {
    return data.filter((event) => {
      if (typeFilter && event.type !== typeFilter) return false;
      if (severityFilter && event.severity !== severityFilter) return false;
      if (statusFilter && event.status !== statusFilter) return false;
      if (globalFilter) {
        const q = globalFilter.toLowerCase();
        return (
          event.description.toLowerCase().includes(q) ||
          event.location.toLowerCase().includes(q) ||
          event.type.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [data, typeFilter, severityFilter, statusFilter, globalFilter]);

  const table = useReactTable({
    data: filteredData,
    columns,
    state: { sorting, columnFilters, globalFilter, columnVisibility },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    // Keep the user on their current page when event data updates (e.g. after
    // resolving an event). Without this, TanStack Table resets to page 0
    // whenever the data array reference changes.
    autoResetPageIndex: false,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  const visibleColCount = table.getVisibleLeafColumns().length;

  return (
    <div className={styles.container}>
      {/* ── Controls ── */}
      <div className={styles.controls}>
        <div className={styles.filterRow}>
          <input
            type="text"
            placeholder="Search events…"
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className={styles.searchInput}
            aria-label="Search events"
          />

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className={styles.filterSelect}
            aria-label="Filter by type"
          >
            <option value="">All Types</option>
            <option value="motion_alert">Motion Alert</option>
            <option value="door_access">Door Access</option>
            <option value="plate_read">Plate Read</option>
            <option value="alarm_trigger">Alarm Trigger</option>
          </select>

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className={styles.filterSelect}
            aria-label="Filter by severity"
          >
            <option value="">All Severities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={styles.filterSelect}
            aria-label="Filter by status"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="acknowledged">Acknowledged</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>

        {/* Column visibility toggles — satisfies spec: hide/show/label/accessor */}
        <div className={styles.columnToggle} role="group" aria-label="Toggle columns">
          <span className={styles.columnToggleLabel}>Columns:</span>
          <div className={styles.columnCheckboxes}>
            {table.getAllLeafColumns().map((col) => (
              <label key={col.id} className={styles.columnCheckbox}>
                <input
                  type="checkbox"
                  checked={col.getIsVisible()}
                  onChange={col.getToggleVisibilityHandler()}
                />
                <span>{String(col.columnDef.header)}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* ── Table ── */}
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((header) => (
                  <th
                    key={header.id}
                    onClick={header.column.getToggleSortingHandler()}
                    className={styles.headerCell}
                    style={{ width: header.getSize(), cursor: header.column.getCanSort() ? 'pointer' : 'default' }}
                    aria-sort={
                      header.column.getIsSorted() === 'asc'
                        ? 'ascending'
                        : header.column.getIsSorted() === 'desc'
                        ? 'descending'
                        : 'none'
                    }
                  >
                    <div className={styles.headerContent}>
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getCanSort() && (
                        <span className={styles.sortIcon} aria-hidden="true">
                          {header.column.getIsSorted() === 'desc'
                            ? ' ↓'
                            : header.column.getIsSorted() === 'asc'
                            ? ' ↑'
                            : ' ⇅'}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={visibleColCount} className={styles.stateCell}>
                  <div className={styles.loadingMessage}>
                    <span className={styles.spinner} aria-hidden="true" />
                    Loading events…
                  </div>
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={visibleColCount} className={styles.stateCell}>
                  <div className={styles.errorMessage}>⚠ {error}</div>
                </td>
              </tr>
            ) : table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={visibleColCount} className={styles.stateCell}>
                  <div className={styles.emptyMessage}>
                    No events match your filters
                  </div>
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className={styles.row}
                  onClick={() => onSelectEvent(row.original)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectEvent(row.original);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`View details for ${row.original.type} event at ${row.original.location}`}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} style={{ width: cell.column.getSize() }}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ── Pagination ── */}
      <div className={styles.pagination} role="navigation" aria-label="Table pagination">
        <button
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
          className={styles.paginationButton}
        >
          ← Previous
        </button>
        <span className={styles.pageInfo}>
          Page {table.getState().pagination.pageIndex + 1} of{' '}
          {Math.max(table.getPageCount(), 1)}
        </span>
        <button
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
          className={styles.paginationButton}
        >
          Next →
        </button>
      </div>
    </div>
  );
}
