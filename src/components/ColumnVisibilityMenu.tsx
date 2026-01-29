/**
 * Column visibility toggle menu
 */

import React from 'react';

export interface ColumnVisibilityMenuProps {
  columns: Array<{ id: string; header: string | React.ReactNode }>;
  visibleColumns: string[];
  onVisibilityChange: (visibleColumns: string[]) => void;
  onClose: () => void;
}

export function ColumnVisibilityMenu({
  columns,
  visibleColumns,
  onVisibilityChange,
  onClose,
}: ColumnVisibilityMenuProps) {
  const handleToggle = (columnId: string) => {
    if (visibleColumns.includes(columnId)) {
      if (visibleColumns.length > 1) {
        onVisibilityChange(visibleColumns.filter((id) => id !== columnId));
      }
    } else {
      onVisibilityChange([...visibleColumns, columnId]);
    }
  };

  return (
    <div
      className="absolute right-0 top-full mt-1 bg-white border border-grid-border rounded shadow-lg z-50 p-2 min-w-[200px]"
      role="menu"
      aria-label="Column visibility"
    >
      <div className="font-semibold text-sm mb-2 px-2">Columns</div>
      {columns.map((column) => {
        const isVisible = visibleColumns.includes(column.id);
        const headerText =
          typeof column.header === 'string'
            ? column.header
            : column.id;

        return (
          <label
            key={column.id}
            className="flex items-center gap-2 px-2 py-1 hover:bg-grid-cell-hover cursor-pointer"
            role="menuitemcheckbox"
            aria-checked={isVisible}
          >
            <input
              type="checkbox"
              checked={isVisible}
              onChange={() => handleToggle(column.id)}
              disabled={isVisible && visibleColumns.length === 1}
              className="w-4 h-4"
            />
            <span className="text-sm">{headerText}</span>
          </label>
        );
      })}
      <button
        onClick={onClose}
        className="mt-2 w-full text-sm px-2 py-1 hover:bg-grid-cell-hover rounded"
        aria-label="Close menu"
      >
        Close
      </button>
    </div>
  );
}
