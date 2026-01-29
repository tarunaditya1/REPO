/**
 * Multi-column sorting with deterministic ordering
 */

import { useMemo, useCallback } from 'react';
import type { SortState, SortDirection, DataRow } from '../types';

export function useSorting<T = Record<string, unknown>>(
  data: DataRow<T>[],
  sortState: SortState[],
  columns: Array<{ id: string; accessor?: (row: DataRow<T>) => unknown; accessorKey?: keyof T }>
) {
  const sortedData = useMemo(() => {
    if (sortState.length === 0) {
      return data;
    }

    // Create a stable copy to avoid mutating original
    const sorted = [...data];

    // Sort with multiple criteria, applying in reverse order of priority
    // (highest priority last, so it takes precedence)
    const sortedByPriority = [...sortState].sort((a, b) => a.priority - b.priority);

    sorted.sort((a, b) => {
      for (const sort of sortedByPriority) {
        const column = columns.find((col) => col.id === sort.columnId);
        if (!column) continue;

        let aValue: unknown;
        let bValue: unknown;

        if (column.accessor) {
          aValue = column.accessor(a);
          bValue = column.accessor(b);
        } else if (column.accessorKey) {
          aValue = a[column.accessorKey];
          bValue = b[column.accessorKey];
        } else {
          continue;
        }

        // Handle null/undefined
        if (aValue == null && bValue == null) continue;
        if (aValue == null) return sort.direction === 'asc' ? 1 : -1;
        if (bValue == null) return sort.direction === 'asc' ? -1 : 1;

        // Compare values
        let comparison = 0;
        if (typeof aValue === 'number' && typeof bValue === 'number') {
          comparison = aValue - bValue;
        } else if (typeof aValue === 'string' && typeof bValue === 'string') {
          comparison = aValue.localeCompare(bValue);
        } else {
          comparison = String(aValue).localeCompare(String(bValue));
        }

        if (comparison !== 0) {
          return sort.direction === 'asc' ? comparison : -comparison;
        }
      }
      return 0;
    });

    return sorted;
  }, [data, sortState, columns]);

  const toggleSort = useCallback(
    (columnId: string): SortState[] => {
      const existing = sortState.find((s) => s.columnId === columnId);
      const maxPriority = Math.max(0, ...sortState.map((s) => s.priority));

      if (!existing) {
        // Add new sort (ascending first)
        return [...sortState, { columnId, direction: 'asc', priority: maxPriority + 1 }];
      }

      if (existing.direction === 'asc') {
        // Change to descending
        return sortState.map((s) =>
          s.columnId === columnId ? { ...s, direction: 'desc' } : s
        );
      }

      // Remove sort
      const removed = sortState.filter((s) => s.columnId !== columnId);
      // Reassign priorities to be sequential
      return removed.map((s, idx) => ({ ...s, priority: idx + 1 }));
    },
    [sortState]
  );

  return {
    sortedData,
    toggleSort,
  };
}
