/**
 * Production-grade DataGrid component
 * Handles 50k+ rows with virtualization, editing, sorting, and full accessibility
 */

import React, {
  useState,
  useCallback,
  useMemo,
  useRef,
  useEffect,
} from 'react';
import { useVirtualization, useColumnVirtualization } from '../hooks/useVirtualization';
import { useSorting } from '../hooks/useSorting';
import { useCellEditing } from '../hooks/useCellEditing';
import { useKeyboardNavigation } from '../hooks/useKeyboardNavigation';
import { ColumnVisibilityMenu } from './ColumnVisibilityMenu';
import type {
  DataGridProps,
  ColumnDef,
  DataRow,
  SortState,
} from '../types';

export function DataGrid<T extends Record<string, unknown> = Record<string, unknown>>(
  props: DataGridProps<T>
) {
  const {
    columns,
    data,
    rowHeight = 40,
    headerHeight = 48,
    overscan = 3,
    onCellEdit,
    onSortChange,
    onColumnResize,
    onColumnReorder,
    onColumnVisibilityChange,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    className = '',
  } = props;

  // State management
  const [columnOrder, setColumnOrder] = useState<string[]>(() =>
    columns.map((col) => col.id)
  );
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>(() => {
    const widths: Record<string, number> = {};
    columns.forEach((col) => {
      widths[col.id] = col.width || col.metadata?.defaultWidth || 150;
    });
    return widths;
  });
  const [visibleColumns, setVisibleColumns] = useState<string[]>(() =>
    columns.map((col) => col.id)
  );
  const [sortState, setSortState] = useState<SortState[]>([]);
  const [scrollTop, setScrollTop] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [focusedCell, setFocusedCell] = useState<{
    rowId: string | number;
    columnId: string;
  } | null>(null);
  const [resizingColumn, setResizingColumn] = useState<string | null>(null);
  const [resizeStartX, setResizeStartX] = useState(0);
  const [resizeStartWidth, setResizeStartWidth] = useState(0);
  const [draggingColumn, setDraggingColumn] = useState<string | null>(null);
  const [showVisibilityMenu, setShowVisibilityMenu] = useState(false);
  const [undoStack, setUndoStack] = useState<Array<{
    type: 'columnOrder' | 'columnVisibility' | 'columnWidth';
    previous: unknown;
    current: unknown;
  }>>([]);

  // Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const visibilityMenuRef = useRef<HTMLDivElement>(null);

  // Get ordered and visible columns
  const orderedColumns = useMemo(() => {
    return columnOrder
      .map((id) => columns.find((col) => col.id === id))
      .filter(
        (col): col is ColumnDef<T> =>
          col !== undefined && visibleColumns.includes(col.id)
      );
  }, [columns, columnOrder, visibleColumns]);

  // Separate pinned columns
  const { pinnedLeft, pinnedRight, scrollableColumns } = useMemo(() => {
    const left: ColumnDef<T>[] = [];
    const right: ColumnDef<T>[] = [];
    const scrollable: ColumnDef<T>[] = [];

    orderedColumns.forEach((col) => {
      if (col.metadata?.pinned === 'left') {
        left.push(col);
      } else if (col.metadata?.pinned === 'right') {
        right.push(col);
      } else {
        scrollable.push(col);
      }
    });

    return {
      pinnedLeft: left,
      pinnedRight: right,
      scrollableColumns: scrollable,
    };
  }, [orderedColumns]);

  // Sorting
  const { sortedData, toggleSort } = useSorting(data, sortState, orderedColumns);

  // Cell editing
  const {
    editingState,
    startEditing,
    updateEditingValue,
    validateAndSave,
    cancelEditing,
  } = useCellEditing(onCellEdit);

  // Measure container size
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerSize({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });

    resizeObserver.observe(container);
    return () => resizeObserver.disconnect();
  }, []);

  // Row virtualization
  const rowVirtualization = useVirtualization({
    itemCount: sortedData.length,
    itemSize: rowHeight,
    containerSize: containerSize.height - headerHeight,
    overscan,
    scrollOffset: scrollTop,
  });

  // Column widths array for virtualization
  const columnWidthsArray = useMemo(() => {
    return orderedColumns.map((col) => columnWidths[col.id] || 150);
  }, [orderedColumns, columnWidths]);

  // Column virtualization
  const columnVirtualization = useColumnVirtualization({
    columnCount: orderedColumns.length,
    columnWidths: columnWidthsArray,
    containerWidth: containerSize.width,
    scrollLeft,
    overscan: 2,
    pinnedLeftCount: pinnedLeft.length,
    pinnedRightCount: pinnedRight.length,
  });

  // Calculate total dimensions (needed for rendering)
  const totalWidth = columnVirtualization.totalWidth;
  const totalHeight = rowVirtualization.totalSize;

  // Handle scroll
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
    setScrollLeft(e.currentTarget.scrollLeft);
  }, []);

  // Handle sort toggle
  const handleSortToggle = useCallback(
    (columnId: string) => {
      const newSortState = toggleSort(columnId);
      setSortState(newSortState);
      onSortChange?.(newSortState);
    },
    [toggleSort, onSortChange]
  );

  // Handle column resize start
  const handleResizeStart = useCallback(
    (columnId: string, e: React.MouseEvent) => {
      e.preventDefault();
      setResizingColumn(columnId);
      setResizeStartX(e.clientX);
      setResizeStartWidth(columnWidths[columnId] || 150);
    },
    [columnWidths]
  );

  // Handle column resize
  useEffect(() => {
    if (!resizingColumn) return;

    const handleMouseMove = (e: MouseEvent) => {
      const delta = e.clientX - resizeStartX;
      const newWidth = Math.max(
        50,
        Math.min(500, resizeStartWidth + delta)
      );
      setColumnWidths((prev) => ({ ...prev, [resizingColumn]: newWidth }));
    };

    const handleMouseUp = () => {
      if (resizingColumn) {
        const previousWidth = resizeStartWidth;
        const currentWidth = columnWidths[resizingColumn] || 150;
        
        // Add to undo stack
        setUndoStack((prev) => [
          ...prev,
          {
            type: 'columnWidth',
            previous: { [resizingColumn]: previousWidth },
            current: { [resizingColumn]: currentWidth },
          },
        ]);
        
        onColumnResize?.(resizingColumn, currentWidth);
      }
      setResizingColumn(null);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [resizingColumn, resizeStartX, resizeStartWidth, columnWidths, onColumnResize]);

  // Handle column reordering
  const handleColumnDragStart = useCallback((columnId: string) => {
    setDraggingColumn(columnId);
  }, []);

  const handleColumnDrop = useCallback(
    (targetColumnId: string) => {
      if (!draggingColumn || draggingColumn === targetColumnId) {
        setDraggingColumn(null);
        return;
      }

      const previousOrder = [...columnOrder];
      const sourceIndex = columnOrder.indexOf(draggingColumn);
      const targetIndex = columnOrder.indexOf(targetColumnId);
      
      const newOrder = [...columnOrder];
      newOrder.splice(sourceIndex, 1);
      newOrder.splice(targetIndex, 0, draggingColumn);

      // Add to undo stack
      setUndoStack((prev) => [
        ...prev,
        {
          type: 'columnOrder',
          previous: previousOrder,
          current: newOrder,
        },
      ]);

      setColumnOrder(newOrder);
      onColumnReorder?.(newOrder);
      setDraggingColumn(null);
    },
    [draggingColumn, columnOrder, onColumnReorder]
  );

  // Handle visibility change
  const handleVisibilityChange = useCallback(
    (newVisibleColumns: string[]) => {
      const previous = [...visibleColumns];
      setUndoStack((prev) => [
        ...prev,
        {
          type: 'columnVisibility',
          previous,
          current: newVisibleColumns,
        },
      ]);
      setVisibleColumns(newVisibleColumns);
      onColumnVisibilityChange?.(newVisibleColumns);
    },
    [visibleColumns, onColumnVisibilityChange]
  );

  // Undo support
  const handleUndo = useCallback(() => {
    const lastAction = undoStack[undoStack.length - 1];
    if (!lastAction) return;

    if (lastAction.type === 'columnOrder') {
      setColumnOrder(lastAction.previous as string[]);
      onColumnReorder?.(lastAction.previous as string[]);
    } else if (lastAction.type === 'columnVisibility') {
      setVisibleColumns(lastAction.previous as string[]);
      onColumnVisibilityChange?.(lastAction.previous as string[]);
    } else if (lastAction.type === 'columnWidth') {
      const prev = lastAction.previous as Record<string, number>;
      setColumnWidths((current) => ({ ...current, ...prev }));
      const colId = Object.keys(prev)[0];
      onColumnResize?.(colId, prev[colId]);
    }

    setUndoStack((prev) => prev.slice(0, -1));
  }, [undoStack, onColumnReorder, onColumnVisibilityChange, onColumnResize]);

  // Close visibility menu on outside click
  useEffect(() => {
    if (!showVisibilityMenu) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        visibilityMenuRef.current &&
        !visibilityMenuRef.current.contains(e.target as Node) &&
        !containerRef.current?.contains(e.target as Node)
      ) {
        setShowVisibilityMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showVisibilityMenu]);

  // Get cell value
  const getCellValue = useCallback(
    (row: DataRow<T>, column: ColumnDef<T>): unknown => {
      if (column.accessor) {
        return column.accessor(row);
      }
      if (column.accessorKey) {
        return row[column.accessorKey];
      }
      return null;
    },
    []
  );

  // Keyboard navigation
  const keyboardHandlers = useMemo(() => {
    const focusedRowIndex = focusedCell
      ? sortedData.findIndex((row) => row.id === focusedCell.rowId)
      : -1;
    const focusedColIndex = focusedCell
      ? orderedColumns.findIndex((col) => col.id === focusedCell.columnId)
      : -1;

    return {
      onArrowUp: () => {
        if (focusedRowIndex > 0) {
          const newRow = sortedData[focusedRowIndex - 1];
          setFocusedCell({
            rowId: newRow.id,
            columnId: focusedCell?.columnId || orderedColumns[0]?.id || '',
          });
        }
      },
      onArrowDown: () => {
        if (focusedRowIndex < sortedData.length - 1) {
          const newRow = sortedData[focusedRowIndex + 1];
          setFocusedCell({
            rowId: newRow.id,
            columnId: focusedCell?.columnId || orderedColumns[0]?.id || '',
          });
        }
      },
      onArrowLeft: () => {
        if (focusedColIndex > 0) {
          setFocusedCell({
            rowId: focusedCell?.rowId || sortedData[0]?.id || '',
            columnId: orderedColumns[focusedColIndex - 1]?.id || '',
          });
        }
      },
      onArrowRight: () => {
        if (focusedColIndex < orderedColumns.length - 1) {
          setFocusedCell({
            rowId: focusedCell?.rowId || sortedData[0]?.id || '',
            columnId: orderedColumns[focusedColIndex + 1]?.id || '',
          });
        }
      },
      onEnter: () => {
        if (focusedCell && !editingState) {
          const row = sortedData.find((r) => r.id === focusedCell.rowId);
          const column = orderedColumns.find((c) => c.id === focusedCell.columnId);
          if (row && column) {
            startEditing(focusedCell.rowId, focusedCell.columnId, getCellValue(row, column), row);
          }
        } else if (editingState) {
          const row = sortedData.find((r) => r.id === editingState.rowId);
          if (row) {
            validateAndSave(row);
          }
        }
      },
      onEscape: () => {
        if (editingState) {
          cancelEditing();
        }
      },
      onTab: () => {
        // Allow default Tab behavior for accessibility
      },
    };
  }, [
    focusedCell,
    sortedData,
    orderedColumns,
    editingState,
    startEditing,
    validateAndSave,
    cancelEditing,
    getCellValue,
  ]);

  const { containerRef: keyboardRef, handleKeyDown } = useKeyboardNavigation(
    {
      focusedRow: focusedCell
        ? sortedData.findIndex((r) => r.id === focusedCell.rowId)
        : 0,
      focusedCol: focusedCell
        ? orderedColumns.findIndex((c) => c.id === focusedCell.columnId)
        : 0,
      totalRows: sortedData.length,
      totalCols: orderedColumns.length,
    },
    keyboardHandlers
  );

  // Render header
  const renderHeader = useCallback(
    (cols: ColumnDef<T>[], isPinned: boolean, pinnedSide?: 'left' | 'right') => {
      return (
        <div
          className={`flex ${isPinned ? 'sticky z-10' : ''} ${
            pinnedSide === 'left' ? 'left-0' : pinnedSide === 'right' ? 'right-0' : ''
          } bg-grid-header`}
          style={{
            height: headerHeight,
            width: isPinned
              ? cols.reduce((sum, col) => sum + (columnWidths[col.id] || 150), 0)
              : '100%',
          }}
        >
          {cols.map((column, colIndex) => {
            const sort = sortState.find((s) => s.columnId === column.id);
            const isSortable = column.metadata?.sortable !== false;
            const isReorderable = column.metadata?.reorderable !== false;
            const width = columnWidths[column.id] || 150;
            const isDragging = draggingColumn === column.id;

            return (
              <div
                key={column.id}
                className={`flex items-center border-r border-grid-border bg-grid-header px-grid-header ${
                  isDragging ? 'opacity-50' : ''
                } ${isReorderable ? 'cursor-move' : ''}`}
                style={{ width, minWidth: width, maxWidth: width }}
                role="columnheader"
                aria-sort={
                  sort
                    ? sort.direction === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : 'none'
                }
                aria-colindex={
                  orderedColumns.findIndex((c) => c.id === column.id) + 1
                }
                draggable={isReorderable}
                onDragStart={() => isReorderable && handleColumnDragStart(column.id)}
                onDragOver={(e) => {
                  if (isReorderable && draggingColumn) {
                    e.preventDefault();
                  }
                }}
                onDrop={() => isReorderable && handleColumnDrop(column.id)}
              >
                <div className="flex-1 flex items-center gap-2">
                  {typeof column.header === 'function'
                    ? column.header({ column })
                    : column.header}
                  {sort && (
                    <span className="text-xs text-gray-500" aria-hidden="true">
                      {sort.priority > 1 && `(${sort.priority})`}
                      {sort.direction === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </div>
                {isSortable && (
                  <button
                    onClick={() => handleSortToggle(column.id)}
                    className="px-2 py-1 hover:bg-grid-header-hover rounded"
                    aria-label={`Sort by ${typeof column.header === 'string' ? column.header : column.id}`}
                  >
                    ↕
                  </button>
                )}
                {column.metadata?.resizable !== false && (
                  <div
                    className="w-1 cursor-col-resize hover:bg-grid-focus"
                    onMouseDown={(e) => handleResizeStart(column.id, e)}
                    aria-label={`Resize column ${typeof column.header === 'string' ? column.header : column.id}`}
                  />
                )}
              </div>
            );
          })}
        </div>
      );
    },
    [
      sortState,
      columnWidths,
      headerHeight,
      orderedColumns,
      handleSortToggle,
      handleResizeStart,
      draggingColumn,
      handleColumnDragStart,
      handleColumnDrop,
    ]
  );

  // Render cell
  const renderCell = useCallback(
    (
      row: DataRow<T>,
      column: ColumnDef<T>,
      rowIndex: number,
      isEditing: boolean
    ) => {
      const value = getCellValue(row, column);
      const isFocused =
        focusedCell?.rowId === row.id && focusedCell?.columnId === column.id;
      const width = columnWidths[column.id] || 150;

      if (isEditing && column.editor) {
        const Editor = column.editor;
        return (
          <div
            className="border-r border-grid-border px-grid-cell py-1"
            style={{ width, minWidth: width, maxWidth: width }}
            role="gridcell"
            aria-selected={isFocused}
            tabIndex={isFocused ? 0 : -1}
          >
            <Editor
              value={value}
              row={row}
              rowIndex={rowIndex}
              columnId={column.id}
              onChange={updateEditingValue}
              onBlur={() => {
                const rowData = sortedData.find((r) => r.id === row.id);
                if (rowData) {
                  validateAndSave(rowData);
                }
              }}
              onKeyDown={(e) => {
  e.stopPropagation(); // Stop grid from stealing keys

  if (e.key === 'Enter') {
    e.preventDefault();
    const rowData = sortedData.find((r) => r.id === row.id);
    if (rowData) {
      validateAndSave(rowData);
    }
  }

  if (e.key === 'Escape') {
    e.preventDefault();
    cancelEditing();
  }
}}

            />
          </div>
        );
      }

      if (column.render) {
        return (
          <div
            className={`border-r border-grid-border px-grid-cell py-1 ${
              isFocused ? 'bg-grid-cell-selected outline outline-2 outline-grid-focus' : ''
            }`}
            style={{ width, minWidth: width, maxWidth: width }}
            role="gridcell"
            aria-selected={isFocused}
            tabIndex={isFocused ? 0 : -1}
            onClick={() => setFocusedCell({ rowId: row.id, columnId: column.id })}
            onDoubleClick={() => {
              if (column.editor) {
                startEditing(row.id, column.id, value, row as T);
              }
            }}
          >
            {column.render({
              value,
              row,
              rowIndex,
              columnId: column.id,
              isEditing: false,
            })}
          </div>
        );
      }

      return (
        <div
          className={`border-r border-grid-border px-grid-cell py-1 ${
            isFocused ? 'bg-grid-cell-selected outline outline-2 outline-grid-focus' : ''
          }`}
          style={{ width, minWidth: width, maxWidth: width }}
          role="gridcell"
          aria-selected={isFocused}
          tabIndex={isFocused ? 0 : -1}
          onClick={() => setFocusedCell({ rowId: row.id, columnId: column.id })}
          onDoubleClick={() => {
            if (column.editor) {
              startEditing(row.id, column.id, value, row as T);
            }
          }}
        >
          {value != null ? String(value) : ''}
        </div>
      );
    },
    [
      getCellValue,
      columnWidths,
      focusedCell,
      editingState,
      updateEditingValue,
      validateAndSave,
      handleKeyDown,
      sortedData,
    ]
  );

  // Render row
  const renderRow = useCallback(
    (row: DataRow<T>, index: number) => {
      const isEditing =
        editingState?.rowId === row.id && editingState?.columnId !== undefined;
      const isFocused = focusedCell?.rowId === row.id;

      return (
        <div
          key={row.id}
          className="flex"
          style={{ height: rowHeight, width: totalWidth }}
          role="row"
          aria-rowindex={index + 1}
          aria-selected={isFocused}
        >
          {/* Pinned left columns */}
          {pinnedLeft.map((column) => (
            <div key={column.id} className="sticky left-0 z-10 bg-grid-cell">
              {renderCell(row, column, index, isEditing && editingState?.columnId === column.id)}
            </div>
          ))}

          {/* Scrollable columns container */}
          <div
            style={{
              width: totalWidth - columnVirtualization.pinnedLeftWidth - columnVirtualization.pinnedRightWidth,
              overflow: 'hidden',
              display: 'flex',
            }}
          >
            {scrollableColumns
              .map((column, colIndex) => {
                const actualIndex = pinnedLeft.length + colIndex;
                const isVisible = columnVirtualization.visibleColumns.includes(actualIndex);
                if (!isVisible) return null;
                
                return (
                  <div key={column.id}>
                    {renderCell(
                      row,
                      column,
                      index,
                      isEditing && editingState?.columnId === column.id
                    )}
                  </div>
                );
              })}
          </div>

          {/* Pinned right columns */}
          {pinnedRight.map((column) => (
            <div
              key={column.id}
              className="sticky right-0 z-10 bg-grid-cell"
            >
              {renderCell(row, column, index, isEditing && editingState?.columnId === column.id)}
            </div>
          ))}
        </div>
      );
    },
    [
      rowHeight,
      pinnedLeft,
      pinnedRight,
      scrollableColumns,
      columnVirtualization.visibleColumns,
      columnVirtualization.pinnedLeftWidth,
      columnVirtualization.pinnedRightWidth,
      totalWidth,
      editingState,
      focusedCell,
      renderCell,
    ]
  );

  return (
    <div
      ref={containerRef}
      className={`border border-grid-border rounded ${className}`}
      role="grid"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-rowcount={sortedData.length}
      aria-colcount={orderedColumns.length}
      tabIndex={0}
     onKeyDown={(e) => {

  // When editing, let input handle typing
  if (editingState) {
    return;
  }

  if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
    e.preventDefault();
    handleUndo();
    return;
  }

  handleKeyDown(e);
}}

    >
      {/* Header */}
      <div className="sticky top-0 z-20 bg-grid-header border-b border-grid-border relative">
        <div className="flex" style={{ width: totalWidth }}>
          {renderHeader(pinnedLeft, true, 'left')}
          <div
            className="overflow-hidden"
            style={{
              width: totalWidth - columnVirtualization.pinnedLeftWidth - columnVirtualization.pinnedRightWidth,
            }}
          >
            <div
              style={{
                transform: `translateX(-${columnVirtualization.offsetX - columnVirtualization.pinnedLeftWidth}px)`,
                display: 'flex',
              }}
            >
              {scrollableColumns
                .map((column, colIndex) => {
                  const actualIndex = pinnedLeft.length + colIndex;
                  const isVisible = columnVirtualization.visibleColumns.includes(actualIndex);
                  if (!isVisible) return null;
                  
                  const sort = sortState.find((s) => s.columnId === column.id);
                  const isSortable = column.metadata?.sortable !== false;
                  const isReorderable = column.metadata?.reorderable !== false;
                  const width = columnWidths[column.id] || 150;
                  const isDragging = draggingColumn === column.id;

                  return (
                    <div
                      key={column.id}
                      className={`flex items-center border-r border-grid-border bg-grid-header px-grid-header ${
                        isDragging ? 'opacity-50' : ''
                      } ${isReorderable ? 'cursor-move' : ''}`}
                      style={{ width, minWidth: width, maxWidth: width }}
                      role="columnheader"
                      aria-sort={
                        sort
                          ? sort.direction === 'asc'
                            ? 'ascending'
                            : 'descending'
                          : 'none'
                      }
                      aria-colindex={
                        orderedColumns.findIndex((c) => c.id === column.id) + 1
                      }
                      draggable={isReorderable}
                      onDragStart={() => isReorderable && handleColumnDragStart(column.id)}
                      onDragOver={(e) => {
                        if (isReorderable && draggingColumn) {
                          e.preventDefault();
                        }
                      }}
                      onDrop={() => isReorderable && handleColumnDrop(column.id)}
                    >
                      <div className="flex-1 flex items-center gap-2">
                        {typeof column.header === 'function'
                          ? column.header({ column })
                          : column.header}
                        {sort && (
                          <span className="text-xs text-gray-500" aria-hidden="true">
                            {sort.priority > 1 && `(${sort.priority})`}
                            {sort.direction === 'asc' ? '↑' : '↓'}
                          </span>
                        )}
                      </div>
                      {isSortable && (
                        <button
                          onClick={() => handleSortToggle(column.id)}
                          className="px-2 py-1 hover:bg-grid-header-hover rounded"
                          aria-label={`Sort by ${typeof column.header === 'string' ? column.header : column.id}`}
                        >
                          ↕
                        </button>
                      )}
                      {column.metadata?.resizable !== false && (
                        <div
                          className="w-1 cursor-col-resize hover:bg-grid-focus"
                          onMouseDown={(e) => handleResizeStart(column.id, e)}
                          aria-label={`Resize column ${typeof column.header === 'string' ? column.header : column.id}`}
                        />
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
          {renderHeader(pinnedRight, true, 'right')}
        </div>
        {/* Header controls */}
        <div className="absolute right-2 top-0 flex items-center gap-2 h-full">
          {undoStack.length > 0 && (
            <button
              onClick={handleUndo}
              className="px-2 py-1 text-sm hover:bg-grid-header-hover rounded"
              aria-label="Undo last action"
              title="Undo (Ctrl+Z)"
            >
              ↶ Undo
            </button>
          )}
          <div className="relative" ref={visibilityMenuRef}>
            <button
              onClick={() => setShowVisibilityMenu(!showVisibilityMenu)}
              className="px-2 py-1 text-sm hover:bg-grid-header-hover rounded"
              aria-label="Column visibility"
              aria-expanded={showVisibilityMenu}
            >
              ☰ Columns
            </button>
            {showVisibilityMenu && (
              <ColumnVisibilityMenu
                columns={columns.map((col) => ({
                  id: col.id,
                  header: typeof col.header === 'function' ? col.id : col.header,
                }))}
                visibleColumns={visibleColumns}
                onVisibilityChange={handleVisibilityChange}
                onClose={() => setShowVisibilityMenu(false)}
              />
            )}
          </div>
        </div>
      </div>

      {/* Scrollable body */}
      <div
        ref={scrollContainerRef}
        className="overflow-auto"
        style={{
          height: containerSize.height - headerHeight || 400,
          width: '100%',
        }}
        onScroll={handleScroll}
        role="rowgroup"
      >
        <div
          style={{
            height: totalHeight,
            width: Math.max(totalWidth, containerSize.width || 800),
            position: 'relative',
          }}
        >
          <div
            style={{
              transform: `translateY(${rowVirtualization.offsetY}px)`,
              position: 'absolute',
              width: '100%',
            }}
          >
            {rowVirtualization.visibleItems.map((index) => {
              const row = sortedData[index];
              if (!row) return null;
              return renderRow(row, index);
            })}
          </div>
        </div>
      </div>

      {/* Editing error message */}
      {editingState?.error && (
        <div
          className="absolute bottom-0 left-0 right-0 bg-red-100 text-red-800 p-2 text-sm"
          role="alert"
          aria-live="polite"
        >
          {editingState.error}
        </div>
      )}
    </div>
  );
}
