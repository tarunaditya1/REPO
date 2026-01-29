/**
 * Comprehensive Storybook stories for DataGrid
 * Covers scale, failure states, accessibility, and edge cases
 */

import type { Meta, StoryObj } from '@storybook/react';
import { DataGrid } from './DataGrid';
import { TextEditor } from './editors/TextEditor';
import { NumberEditor } from './editors/NumberEditor';
import type { ColumnDef, DataRow } from '../types';
import React, { useRef, useEffect } from 'react';


// Generate large dataset
function generateData(count: number): DataRow[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `User ${i + 1}`,
    email: `user${i + 1}@example.com`,
    age: Math.floor(Math.random() * 50) + 18,
    salary: Math.floor(Math.random() * 100000) + 30000,
    department: ['Engineering', 'Sales', 'Marketing', 'Support'][
      Math.floor(Math.random() * 4)
    ],
    active: Math.random() > 0.5,
    joinDate: new Date(
      2020 + Math.floor(Math.random() * 4),
      Math.floor(Math.random() * 12),
      Math.floor(Math.random() * 28) + 1
    ).toLocaleDateString(),
  }));
}

// Basic columns
const basicColumns: ColumnDef<Record<string, unknown>>[] = [
  {
    id: 'id',
    header: 'ID',
    accessorKey: 'id' as keyof Record<string, unknown>,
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
    id: 'email',
    header: 'Email',
    accessorKey: 'email',
    width: 200,
    metadata: { sortable: true },
    editor: TextEditor,
  },
  {
    id: 'age',
    header: 'Age',
    accessorKey: 'age',
    width: 100,
    metadata: { sortable: true, align: 'right' },
    editor: NumberEditor,
  },
  {
    id: 'salary',
    header: 'Salary',
    accessorKey: 'salary',
    width: 120,
    metadata: { sortable: true, align: 'right' },
    render: ({ value }) => `$${Number(value).toLocaleString()}`,
    editor: NumberEditor,
  },
  {
    id: 'department',
    header: 'Department',
    accessorKey: 'department',
    width: 150,
    metadata: { sortable: true },
  },
  {
    id: 'active',
    header: 'Active',
    accessorKey: 'active',
    width: 100,
    metadata: { sortable: true },
    render: ({ value }) => (value ? '✓' : '✗'),
  },
  {
    id: 'joinDate',
    header: 'Join Date',
    accessorKey: 'joinDate',
    width: 120,
    metadata: { sortable: true, pinned: 'right' },
  },
];

// Validator for email
const emailValidator = async (value: unknown): Promise<{
  valid: boolean;
  error?: string;
}> => {
  await new Promise((resolve) => setTimeout(resolve, 300)); // Simulate async
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (typeof value === 'string' && emailRegex.test(value)) {
    return { valid: true };
  }
  return { valid: false, error: 'Invalid email format' };
};

// Validator for age
const ageValidator = async (value: unknown): Promise<{
  valid: boolean;
  error?: string;
}> => {
  await new Promise((resolve) => setTimeout(resolve, 200));
  const age = Number(value);
  if (isNaN(age) || age < 18 || age > 100) {
    return { valid: false, error: 'Age must be between 18 and 100' };
  }
  return { valid: true };
};

const meta: Meta<typeof DataGrid> = {
  title: 'DataGrid',
  component: DataGrid,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Production-grade data grid component with virtualization, editing, sorting, and full accessibility support.',
      },
    },
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof DataGrid>;

// Basic story
export const Basic: Story = {
  args: {
    columns: basicColumns,
    data: generateData(100),
    rowHeight: 40,
    headerHeight: 48,
    'aria-label': 'Employee data grid',
  },
};

// Large dataset (50k rows)
export const LargeDataset: Story = {
  args: {
    columns: basicColumns,
    data: generateData(50000),
    rowHeight: 40,
    headerHeight: 48,
    overscan: 5,
    'aria-label': 'Large employee data grid with 50,000 rows',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Demonstrates performance with 50,000 rows. Should maintain 60 FPS scrolling.',
      },
    },
  },
};

// With validation
export const WithValidation: Story = {
  render: (args) => {
    const [rows, setRows] = React.useState(generateData(100));

    const handleEdit = async (
      rowId: string | number,
      columnId: string,
      value: unknown
    ) => {
      // Simulate async delay
      await new Promise((r) => setTimeout(r, 300));

      setRows((prev) =>
        prev.map((row) =>
          row.id === rowId
            ? {
                ...row,
                [columnId]: value,
              }
            : row
        )
      );
    };

    return (
      <DataGrid
        {...args}
        data={rows}
        onCellEdit={handleEdit}
      />
    );
  },

  args: {
    columns: [
      ...(basicColumns.filter(
        (col) => col.id !== 'email' && col.id !== 'age'
      ) as ColumnDef<Record<string, unknown>>[]),
      {
        id: 'email',
        header: 'Email',
        accessorKey: 'email',
        width: 200,
        metadata: { sortable: true },
        editor: TextEditor,
        validator: emailValidator,
      },
      {
        id: 'age',
        header: 'Age',
        accessorKey: 'age',
        width: 100,
        metadata: { sortable: true },
        editor: NumberEditor,
        validator: ageValidator,
      },
    ],

    rowHeight: 40,
    headerHeight: 48,
    'aria-label': 'Data grid with live validation',
    className: ""
  },
};


// With async save that can fail
export const WithAsyncSave: Story = {
  args: {
    columns: basicColumns,
    data: generateData(100),
    rowHeight: 40,
    headerHeight: 48,
    onCellEdit: async (rowId, columnId, value) => {
      // Simulate network delay
      await new Promise((resolve) => setTimeout(resolve, 500));
      // Randomly fail 20% of the time
      if (Math.random() < 0.2) {
        throw new Error('Failed to save. Please try again.');
      }
      console.log('Saved:', { rowId, columnId, value });
    },
    'aria-label': 'Data grid with async save that may fail',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Demonstrates optimistic UI updates with rollback on failure. 20% of saves will fail.',
      },
    },
  },
};

// Empty state
export const Empty: Story = {
  args: {
    columns: basicColumns,
    data: [],
    rowHeight: 40,
    headerHeight: 48,
    'aria-label': 'Empty data grid',
  },
  parameters: {
    docs: {
      description: {
        story: 'Shows the grid in an empty state.',
      },
    },
  },
};

// Single row
export const SingleRow: Story = {
  args: {
    columns: basicColumns,
    data: generateData(1),
    rowHeight: 40,
    headerHeight: 48,
    'aria-label': 'Data grid with single row',
  },
};

// Many columns
export const ManyColumns: Story = {
  args: {
    columns: [
      ...basicColumns,
      ...Array.from({ length: 20 }, (_, i) => ({
        id: `col${i + 1}`,
        header: `Column ${i + 1}`,
        accessorKey: `col${i + 1}`,
        width: 120,
        metadata: { sortable: true },
      })),
    ] as ColumnDef<Record<string, unknown>>[],
    data: generateData(100).map((row) => ({
      ...row,
      ...Object.fromEntries(
        Array.from({ length: 20 }, (_, i) => [
          `col${i + 1}`,
          `Value ${i + 1}`,
        ])
      ),
    })) as DataRow[],
    rowHeight: 40,
    headerHeight: 48,
    'aria-label': 'Data grid with many columns',
  },
};

// High contrast mode (accessibility)
export const HighContrast: Story = {
  args: {
    columns: basicColumns,
    data: generateData(100),
    rowHeight: 40,
    headerHeight: 48,
    className: 'high-contrast',
    'aria-label': 'High contrast data grid',
  },
  parameters: {
    backgrounds: { default: 'dark' },
    docs: {
      description: {
        story: 'Accessibility test: High contrast mode support.',
      },
    },
  },
};

// Keyboard only interaction
export const KeyboardOnly: Story = {
  args: {
    columns: basicColumns,
    data: generateData(50),
    rowHeight: 40,
    headerHeight: 48,
    'aria-label': 'Keyboard accessible data grid',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Test keyboard navigation: Arrow keys to move, Enter to edit, Escape to cancel, Tab to navigate.',
      },
    },
  },
};

// Performance monitoring story
export const PerformanceMonitoring: Story = {
  args: {
    columns: basicColumns,
    data: generateData(50000),
    rowHeight: 40,
    headerHeight: 48,
    overscan: 5,
    'aria-label': 'Performance monitored data grid',
  },
  render: (args) => {
    const metricsRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      let lastTime = performance.now();
      let frameCount = 0;
      let fps = 0;

      let animationFrameId: number;
      const measure = () => {
        const currentTime = performance.now();
        const frameTime = currentTime - lastTime;
        frameCount++;

        if (frameCount % 10 === 0) {
          fps = Math.round(1000 / frameTime);
        }

        const memoryUsage = (performance as any).memory?.usedJSHeapSize;

        if (metricsRef.current) {
          metricsRef.current.innerHTML = `
            <div style="position: fixed; top: 10px; right: 10px; background: rgba(0,0,0,0.8); color: white; padding: 10px; border-radius: 4px; font-family: monospace; z-index: 10000;">
              <div>FPS: ${fps.toFixed(1)}</div>
              <div>Frame Time: ${frameTime.toFixed(2)}ms</div>
              <div>Memory: ${memoryUsage ? (memoryUsage / 1024 / 1024).toFixed(2) + ' MB' : 'N/A'}</div>
            </div>
          `;
        }

        lastTime = currentTime;
        animationFrameId = requestAnimationFrame(measure);
      };
      animationFrameId = requestAnimationFrame(measure);

      return () => {
        cancelAnimationFrame(animationFrameId);
      };
    }, []);

    return (
      <>
        <div ref={metricsRef} />
        <DataGrid {...args} />
      </>
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          'Shows real-time performance metrics. Should maintain 60 FPS during scrolling.',
      },
    },
  },
};

// Custom renderers
export const CustomRenderers: Story = {
  args: {
    columns: [
      {
        id: 'id',
        header: 'ID',
        accessorKey: 'id',
        width: 80,
      },
      {
        id: 'name',
        header: 'Name',
        accessorKey: 'name',
        width: 150,
        render: ({ value, row }) => (
          <div className="font-semibold text-blue-600">{String(value)}</div>
        ),
      },
      {
        id: 'salary',
        header: 'Salary',
        accessorKey: 'salary',
        width: 150,
        render: ({ value }) => {
          const num = Number(value);
          const color = num > 70000 ? 'text-green-600' : 'text-gray-600';
          return <span className={color}>${num.toLocaleString()}</span>;
        },
      },
      {
        id: 'active',
        header: 'Status',
        accessorKey: 'active',
        width: 100,
        render: ({ value }) => (
          <span
            className={`px-2 py-1 rounded text-xs ${
              value ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}
          >
            {value ? 'Active' : 'Inactive'}
          </span>
        ),
      },
    ],
    data: generateData(100),
    rowHeight: 40,
    headerHeight: 48,
    'aria-label': 'Data grid with custom renderers',
  },
};
