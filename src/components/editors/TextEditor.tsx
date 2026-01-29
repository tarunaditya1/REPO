/**
 * Default text editor for cells (FIXED)
 */

import React, { useRef, useEffect } from 'react';
import type { ColumnEditorProps } from '../../types';

export function TextEditor<T = unknown>({
  value,
  onChange,
  onBlur,
  onKeyDown,
}: ColumnEditorProps<T>) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // IMPORTANT: stop grid from stealing keys
    e.stopPropagation();

    if (e.key === 'Enter') {
      e.preventDefault();
      onBlur();
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      onKeyDown(e); // let grid cancel
      return;
    }

    // All other keys → let input work normally
  };

  return (
    <input
      ref={inputRef}
      type="text"
      value={value != null ? String(value) : ''}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      onKeyDown={handleKeyDown}
      autoFocus
      className="w-full h-full px-2 py-1 border border-grid-focus rounded focus:outline-none focus:ring-2 focus:ring-grid-focus-ring"
      aria-label="Edit cell value"
    />
  );
}
