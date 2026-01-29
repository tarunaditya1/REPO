# Advanced Data Grid Component

A production-grade, accessible data grid component built from scratch with React 18+, TypeScript, and Tailwind CSS. Capable of handling 50,000+ rows with virtualization, editing, sorting, and full keyboard accessibility.

## Features

- ✅ **Virtualization**: Custom row and column virtualization for handling 50k+ rows
- ✅ **Sticky Headers**: Headers remain visible during scroll
- ✅ **Pinned Columns**: Left and right column pinning with proper alignment
- ✅ **Multi-Column Sorting**: Deterministic multi-column sorting with priority indicators
- ✅ **Column Management**: Resize, reorder, and toggle visibility
- ✅ **In-Cell Editing**: Optimistic UI updates with async validation and rollback on failure
- ✅ **Keyboard Navigation**: Complete keyboard-first interaction model
- ✅ **Accessibility**: Full ARIA grid semantics and screen reader support
- ✅ **Undo Support**: Undo for column actions and edits (Ctrl+Z)

## Tech Stack

- React 18+
- TypeScript (strict mode)
- Tailwind CSS (utility-first, tokenized)
- Storybook + Chromatic
- Vite

## Installation

```bash
npm install
```

## Development

```bash
# Start dev server
npm run dev

# Start Storybook
npm run storybook

# Build Storybook
npm run build-storybook
```

## Usage

```tsx
import { DataGrid } from './components/DataGrid';
import { TextEditor, NumberEditor } from './components/editors/TextEditor';
import type { ColumnDef, DataRow } from './types';

const columns: ColumnDef[] = [
  {
    id: 'id',
    header: 'ID',
    accessorKey: 'id',
    width: 80,
    metadata: { pinned: 'left', sortable: true },
  },
  {
    id: 'name',
    header: 'Name',
    accessorKey: 'name',
    width: 150,
    metadata: { sortable: true },
    editor: TextEditor,
  },
  {
    id: 'age',
    header: 'Age',
    accessorKey: 'age',
    width: 100,
    metadata: { sortable: true },
    editor: NumberEditor,
    validator: async (value) => {
      const age = Number(value);
      if (age < 18 || age > 100) {
        return { valid: false, error: 'Age must be between 18 and 100' };
      }
      return { valid: true };
    },
  },
];

const data: DataRow[] = [
  { id: 1, name: 'John Doe', age: 30 },
  { id: 2, name: 'Jane Smith', age: 25 },
];

function App() {
  return (
    <DataGrid
      columns={columns}
      data={data}
      onCellEdit={async (rowId, columnId, value) => {
        // Save to backend
        await saveCell(rowId, columnId, value);
      }}
      aria-label="Employee data grid"
    />
  );
}
```

## API Documentation

### DataGrid Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `columns` | `ColumnDef[]` | required | Column definitions |
| `data` | `DataRow[]` | required | Row data |
| `rowHeight` | `number` | `40` | Height of each row in pixels |
| `headerHeight` | `number` | `48` | Height of header in pixels |
| `overscan` | `number` | `3` | Number of rows to render outside viewport |
| `onCellEdit` | `function` | optional | Callback when cell is edited |
| `onSortChange` | `function` | optional | Callback when sort changes |
| `onColumnResize` | `function` | optional | Callback when column is resized |
| `onColumnReorder` | `function` | optional | Callback when columns are reordered |
| `onColumnVisibilityChange` | `function` | optional | Callback when column visibility changes |
| `aria-label` | `string` | optional | ARIA label for grid |
| `aria-labelledby` | `string` | optional | ARIA labelledby for grid |
| `className` | `string` | `''` | Additional CSS classes |

### ColumnDef

```typescript
interface ColumnDef<T = unknown> {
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
```

### ColumnMetadata

```typescript
interface ColumnMetadata {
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
```

## Keyboard Navigation

- **Arrow Keys**: Navigate between cells
- **Enter**: Start editing or save current edit
- **Escape**: Cancel editing
- **Tab**: Navigate to next focusable element
- **Ctrl+Z / Cmd+Z**: Undo last column action
- **Home**: Go to first column of current row
- **End**: Go to last column of current row
- **Ctrl+Home**: Go to first cell
- **Ctrl+End**: Go to last cell
- **Page Up/Down**: Scroll one page

## Performance

The grid is optimized for performance:

- **Virtualization**: Only renders visible rows and columns
- **Memoization**: Strategic use of React.memo and useMemo
- **60 FPS**: Maintains smooth scrolling with 50k+ rows
- **Zero Layout Shift**: Proper sizing prevents layout shifts

## Accessibility

- Full ARIA grid semantics
- Keyboard-first navigation
- Screen reader announcements
- Focus management
- High contrast mode support

## Storybook

Comprehensive stories covering:
- Basic usage
- Large datasets (50k rows)
- Validation
- Async save with failure handling
- Empty states
- Keyboard-only interaction
- Performance monitoring
- Custom renderers

View stories: `npm run storybook`

## Performance Report

See `PERFORMANCE.md` for detailed performance metrics and benchmarks.

## Accessibility Report

See `ACCESSIBILITY.md` for accessibility testing results and compliance.

## License

MIT
