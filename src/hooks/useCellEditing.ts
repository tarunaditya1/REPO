/**
 * In-cell editing with optimistic UI and rollback on failure
 */

import { useState, useCallback, useRef } from 'react';
import type { Validator } from '../types';

export interface EditingState {
  rowId: string | number;
  columnId: string;
  value: unknown;
  originalValue: unknown;
  isValidating: boolean;
  error: string | null;
}

export function useCellEditing<T = Record<string, unknown>>(
  onEdit?: (
    rowId: string | number,
    columnId: string,
    value: unknown
  ) => Promise<void>,
  validator?: Validator<T>
) {
  const [editingState, setEditingState] = useState<EditingState | null>(null);
  const rollbackRef = useRef<(() => void) | null>(null);

  const startEditing = useCallback(
    (
      rowId: string | number,
      columnId: string,
      currentValue: unknown,
      row: T
    ) => {
      setEditingState({
        rowId,
        columnId,
        value: currentValue,
        originalValue: currentValue,
        isValidating: false,
        error: null,
      });
    },
    []
  );

  const updateEditingValue = useCallback((value: unknown) => {
    setEditingState((prev) =>
      prev ? { ...prev, value, error: null } : null
    );
  }, []);

  const validateAndSave = useCallback(
    async (row: T): Promise<boolean> => {
      if (!editingState || !onEdit) return false;

      const { rowId, columnId, value } = editingState;

      // Validate if validator provided
      if (validator) {
        setEditingState((prev) =>
          prev ? { ...prev, isValidating: true, error: null } : null
        );

        try {
          const result = await validator(value, row, columnId);
          if (!result.valid) {
            setEditingState((prev) =>
              prev
                ? {
                    ...prev,
                    isValidating: false,
                    error: result.error || 'Validation failed',
                  }
                : null
            );
            return false;
          }
        } catch (error) {
          setEditingState((prev) =>
            prev
              ? {
                  ...prev,
                  isValidating: false,
                  error: error instanceof Error ? error.message : 'Validation error',
                }
              : null
          );
          return false;
        }
      }

      // Optimistic update - save original value for rollback
      const originalValue = editingState.originalValue;
      rollbackRef.current = () => {
        // Rollback would be handled by parent component
      };

      // Attempt save
      try {
        setEditingState((prev) =>
          prev ? { ...prev, isValidating: true } : null
        );
        await onEdit(rowId, columnId, value);
        setEditingState(null);
        rollbackRef.current = null;
        return true;
      } catch (error) {
        // Rollback on failure
        setEditingState((prev) =>
          prev
            ? {
                ...prev,
                value: originalValue,
                isValidating: false,
                error: error instanceof Error ? error.message : 'Save failed',
              }
            : null
        );
        return false;
      }
    },
    [editingState, onEdit, validator]
  );

  const cancelEditing = useCallback(() => {
    if (rollbackRef.current) {
      rollbackRef.current();
    }
    setEditingState(null);
    rollbackRef.current = null;
  }, []);

  return {
    editingState,
    startEditing,
    updateEditingValue,
    validateAndSave,
    cancelEditing,
  };
}
