/**
 * Custom row and column virtualization logic
 * Handles viewport calculations, overscan, and scroll position
 */

import { useState, useEffect, useCallback, useMemo } from 'react';

export interface VirtualizationConfig {
  itemCount: number;
  itemSize: number;
  containerSize: number;
  overscan?: number;
  scrollOffset: number;
}

export interface VirtualizationResult {
  startIndex: number;
  endIndex: number;
  totalSize: number;
  offsetY: number;
  visibleItems: number[];
}

export function useVirtualization(config: VirtualizationConfig): VirtualizationResult {
  const {
    itemCount,
    itemSize,
    containerSize,
    overscan = 3,
    scrollOffset,
  } = config;

  return useMemo(() => {
    const totalSize = itemCount * itemSize;
    const visibleCount = Math.ceil(containerSize / itemSize);
    
    // Calculate visible range
    const startIndex = Math.max(
      0,
      Math.floor(scrollOffset / itemSize) - overscan
    );
    const endIndex = Math.min(
      itemCount - 1,
      startIndex + visibleCount + overscan * 2
    );

    // Calculate offset for positioning
    const offsetY = startIndex * itemSize;

    // Generate array of visible item indices
    const visibleItems: number[] = [];
    for (let i = startIndex; i <= endIndex; i++) {
      visibleItems.push(i);
    }

    return {
      startIndex,
      endIndex,
      totalSize,
      offsetY,
      visibleItems,
    };
  }, [itemCount, itemSize, containerSize, overscan, scrollOffset]);
}

export interface ColumnVirtualizationConfig {
  columnCount: number;
  columnWidths: number[];
  containerWidth: number;
  scrollLeft: number;
  overscan?: number;
  pinnedLeftCount?: number;
  pinnedRightCount?: number;
}

export interface ColumnVirtualizationResult {
  startIndex: number;
  endIndex: number;
  totalWidth: number;
  offsetX: number;
  visibleColumns: number[];
  pinnedLeftWidth: number;
  pinnedRightWidth: number;
}

export function useColumnVirtualization(
  config: ColumnVirtualizationConfig
): ColumnVirtualizationResult {
  const {
    columnCount,
    columnWidths,
    containerWidth,
    scrollLeft,
    overscan = 2,
    pinnedLeftCount = 0,
    pinnedRightCount = 0,
  } = config;

  return useMemo(() => {
    // Calculate cumulative widths
    const cumulativeWidths: number[] = [];
    let total = 0;
    for (let i = 0; i < columnCount; i++) {
      cumulativeWidths[i] = total;
      total += columnWidths[i] || 100;
    }
    const totalWidth = total;

    // Calculate pinned widths
    const pinnedLeftWidth = cumulativeWidths[pinnedLeftCount] || 0;
    const pinnedRightStart = columnCount - pinnedRightCount;
    const pinnedRightWidth =
      pinnedRightStart > 0
        ? totalWidth - cumulativeWidths[pinnedRightStart]
        : 0;

    // Available width for scrollable area
    const scrollableWidth = containerWidth - pinnedLeftWidth - pinnedRightWidth;

    // Find start and end indices for scrollable columns
    const scrollableStart = pinnedLeftCount;
    const scrollableEnd = columnCount - pinnedRightCount;

    let startIndex = scrollableStart;
    let currentOffset = pinnedLeftWidth;

    // Find start index based on scroll position
    for (let i = scrollableStart; i < scrollableEnd; i++) {
      const colWidth = columnWidths[i] || 100;
      if (currentOffset + colWidth > scrollLeft) {
        startIndex = i;
        break;
      }
      currentOffset += colWidth;
    }

    // Apply overscan
    startIndex = Math.max(scrollableStart, startIndex - overscan);

    // Find end index
    let endIndex = startIndex;
    currentOffset = pinnedLeftWidth;
    for (let i = scrollableStart; i < scrollableEnd; i++) {
      const colWidth = columnWidths[i] || 100;
      if (i < startIndex) {
        currentOffset += colWidth;
        continue;
      }
      if (currentOffset - scrollLeft > scrollableWidth) {
        endIndex = i - 1;
        break;
      }
      currentOffset += colWidth;
      endIndex = i;
    }

    endIndex = Math.min(scrollableEnd - 1, endIndex + overscan);

    // Calculate offset for positioning
    const offsetX = cumulativeWidths[startIndex] || 0;

    // Generate array of visible column indices
    const visibleColumns: number[] = [];
    for (let i = 0; i < pinnedLeftCount; i++) {
      visibleColumns.push(i);
    }
    for (let i = startIndex; i <= endIndex; i++) {
      if (!visibleColumns.includes(i)) {
        visibleColumns.push(i);
      }
    }
    for (let i = scrollableEnd; i < columnCount; i++) {
      visibleColumns.push(i);
    }

    return {
      startIndex,
      endIndex,
      totalWidth,
      offsetX,
      visibleColumns,
      pinnedLeftWidth,
      pinnedRightWidth,
    };
  }, [
    columnCount,
    columnWidths,
    containerWidth,
    scrollLeft,
    overscan,
    pinnedLeftCount,
    pinnedRightCount,
  ]);
}
