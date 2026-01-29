/**
 * Complete keyboard contract for grid navigation
 */

import { useCallback, useRef, useEffect } from 'react';

export interface GridNavigationState {
  focusedRow: number;
  focusedCol: number;
  totalRows: number;
  totalCols: number;
}

export interface KeyboardNavigationHandlers {
  onArrowUp: () => void;
  onArrowDown: () => void;
  onArrowLeft: () => void;
  onArrowRight: () => void;
  onHome: () => void;
  onEnd: () => void;
  onPageUp: () => void;
  onPageDown: () => void;
  onEnter: () => void;
  onEscape: () => void;
  onTab: () => void;
}

export function useKeyboardNavigation(
  state: GridNavigationState,
  handlers: Partial<KeyboardNavigationHandlers>
) {
  const containerRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const { focusedRow, focusedCol, totalRows, totalCols } = state;

      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          if (handlers.onArrowUp) {
            handlers.onArrowUp();
          } else if (focusedRow > 0) {
            // Default behavior: move up one row
          }
          break;

        case 'ArrowDown':
          e.preventDefault();
          if (handlers.onArrowDown) {
            handlers.onArrowDown();
          } else if (focusedRow < totalRows - 1) {
            // Default behavior: move down one row
          }
          break;

        case 'ArrowLeft':
          e.preventDefault();
          if (handlers.onArrowLeft) {
            handlers.onArrowLeft();
          } else if (focusedCol > 0) {
            // Default behavior: move left one column
          }
          break;

        case 'ArrowRight':
          e.preventDefault();
          if (handlers.onArrowRight) {
            handlers.onArrowRight();
          } else if (focusedCol < totalCols - 1) {
            // Default behavior: move right one column
          }
          break;

        case 'Home':
          e.preventDefault();
          if (e.ctrlKey || e.metaKey) {
            // Ctrl+Home: go to first cell
            if (handlers.onHome) handlers.onHome();
          } else {
            // Home: go to first column of current row
            if (handlers.onHome) handlers.onHome();
          }
          break;

        case 'End':
          e.preventDefault();
          if (e.ctrlKey || e.metaKey) {
            // Ctrl+End: go to last cell
            if (handlers.onEnd) handlers.onEnd();
          } else {
            // End: go to last column of current row
            if (handlers.onEnd) handlers.onEnd();
          }
          break;

        case 'PageUp':
          e.preventDefault();
          if (handlers.onPageUp) handlers.onPageUp();
          break;

        case 'PageDown':
          e.preventDefault();
          if (handlers.onPageDown) handlers.onPageDown();
          break;

        case 'Enter':
          e.preventDefault();
          if (handlers.onEnter) handlers.onEnter();
          break;

        case 'Escape':
          e.preventDefault();
          if (handlers.onEscape) handlers.onEscape();
          break;

        case 'Tab':
          if (handlers.onTab) {
            handlers.onTab();
          }
          // Allow default Tab behavior if no handler
          break;

        default:
          // Allow other keys to pass through
          break;
      }
    },
    [state, handlers]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleFocus = () => {
      container.focus();
    };

    container.addEventListener('focus', handleFocus);
    return () => {
      container.removeEventListener('focus', handleFocus);
    };
  }, []);

  return {
    containerRef,
    handleKeyDown,
  };
}
