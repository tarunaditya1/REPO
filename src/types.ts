/**
 * Column definition schema supporting renderers, editors, validators, and metadata
 */

export type SortDirection = 'asc' | 'desc' | null;

export interface SortState {
  columnId: string;
  direction: 'asc' | 'desc';
  priority: number;
}

export interface ColumnMetadata {
  pinned?: 'left' | 'right';
  resizable?: boolean;
  reorderable?: boolean;
  sortable?: boolean;
  filterable?: boolean;
  minWidth?: number;
  maxWidth?: number;
  defaultWidth?: number;
  align?: 'left' | 'center' | 'right';
  headerClassName?: string;
  cellClassName?: string;
}

export interface ColumnRendererProps<T = unknown> {
  value: unknown;
  row: T;
  rowIndex: number;
  columnId: string;
  isEditing: boolean;
}

export interface ColumnEditorProps<T = unknown> {
  value: unknown;
  row: T;
  rowIndex: number;
  columnId: string;
  onChange: (value: unknown) => void;
  onBlur: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
}

export type ColumnRenderer<T = unknown> = (
  props: ColumnRendererProps<T>
) => React.ReactNode;

export type ColumnEditor<T = unknown> = (
  props: ColumnEditorProps<T>
) => React.ReactElement;

export type Validator<T = unknown> = (
  value: unknown,
  row: T,
  columnId: string
) => Promise<{ valid: boolean; error?: string }> | { valid: boolean; error?: string };

export interface ColumnDef<T = unknown> {
  id: string;
  header: string | ((props: { column: ColumnDef<T> }) => React.ReactNode);
  accessor?: (row: T) => unknown;
  accessorKey?: keyof T;
  render?: ColumnRenderer<T>;
  editor?: ColumnEditor<T>;
  validator?: Validator<T>;
  width?: number;
  metadata?: ColumnMetadata;
}

export interface RowMetadata {
  id: string | number;
  [key: string]: unknown;
}

export type DataRow<T = Record<string, unknown>> = T & RowMetadata;

export interface GridState {
  columns: ColumnDef[];
  visibleColumns: string[];
  columnOrder: string[];
  columnWidths: Record<string, number>;
  sortState: SortState[];
  pinnedLeft: string[];
  pinnedRight: string[];
  editingCell: { rowId: string | number; columnId: string } | null;
  selectedCell: { rowId: string | number; columnId: string } | null;
  focusedCell: { rowId: string | number; columnId: string } | null;
}

export interface VirtualizationState {
  startRow: number;
  endRow: number;
  startCol: number;
  endCol: number;
  rowHeight: number;
  headerHeight: number;
  totalHeight: number;
  totalWidth: number;
  scrollTop: number;
  scrollLeft: number;
}

export interface DataGridProps<T = Record<string, unknown>> {
  columns: ColumnDef<T>[];
  data: DataRow<T>[];
  rowHeight?: number;
  headerHeight?: number;
  overscan?: number;
  onCellEdit?: (
    rowId: string | number,
    columnId: string,
    value: unknown
  ) => Promise<void>;
  onSortChange?: (sortState: SortState[]) => void;
  onColumnResize?: (columnId: string, width: number) => void;
  onColumnReorder?: (columnOrder: string[]) => void;
  onColumnVisibilityChange?: (visibleColumns: string[]) => void;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  className?: string;
}
