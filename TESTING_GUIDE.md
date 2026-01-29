# DataGrid Testing Guide

This guide helps you test all features of the DataGrid component.

## Quick Start

1. **Start Storybook**:
   ```bash
   npm run storybook
   ```

2. **Open in browser**: http://localhost:6006

3. **Navigate to DataGrid stories** in the sidebar

---

## Feature Testing Checklist

### ✅ 1. Basic Rendering
**Story**: Basic
- [ ] Grid displays with data
- [ ] Headers are visible
- [ ] Rows are rendered correctly
- [ ] Cells show correct values
- [ ] Grid is scrollable

### ✅ 2. Large Dataset (50k rows)
**Story**: LargeDataset
- [ ] Grid loads without freezing
- [ ] Scrolling is smooth (60 FPS)
- [ ] Only visible rows are rendered (check DevTools)
- [ ] Memory usage is reasonable
- [ ] No performance degradation

**Performance Check**:
- Open DevTools → Performance tab
- Record while scrolling
- Should maintain ~60 FPS

### ✅ 3. Virtualization
**Story**: LargeDataset
- [ ] Scroll to bottom - should be fast
- [ ] Scroll to top - should be fast
- [ ] Only ~20-30 rows rendered at a time (check React DevTools)
- [ ] No blank spaces during scroll
- [ ] Smooth scrolling experience

### ✅ 4. Sticky Headers
**Story**: Any story
- [ ] Headers stay visible when scrolling down
- [ ] Headers don't scroll with content
- [ ] Headers remain aligned with columns

### ✅ 5. Pinned Columns
**Story**: Basic (ID column pinned left, Join Date pinned right)
- [ ] Left pinned column (ID) stays visible when scrolling horizontally
- [ ] Right pinned column (Join Date) stays visible when scrolling horizontally
- [ ] Pinned columns align with rows during scroll
- [ ] Pinned columns don't scroll with content

### ✅ 6. Multi-Column Sorting
**Story**: Basic
- [ ] Click sort button on a column → sorts ascending (↑)
- [ ] Click again → sorts descending (↓)
- [ ] Click again → removes sort
- [ ] Sort multiple columns:
  - Sort by Name (asc)
  - Sort by Age (asc) → Should show (2) indicator
  - Verify: First sorts by Name, then by Age
- [ ] Sort priority numbers show correctly (1), (2), etc.
- [ ] Sort indicators (↑↓) display correctly

### ✅ 7. Column Resizing
**Story**: Basic
- [ ] Hover over column border → cursor changes to resize cursor
- [ ] Drag column border → column width changes
- [ ] Release → column stays resized
- [ ] Resize multiple columns independently
- [ ] Minimum width enforced (~50px)
- [ ] Maximum width enforced (~500px)

### ✅ 8. Column Reordering (Drag & Drop)
**Story**: Basic
- [ ] Drag a column header → column moves
- [ ] Drop on another column → columns reorder
- [ ] Pinned columns can't be dragged out of pinned area
- [ ] Column order persists during scroll

### ✅ 9. Column Visibility Toggle
**Story**: Basic
- [ ] Click "☰ Columns" button → menu opens
- [ ] Uncheck a column → column hides
- [ ] Check again → column shows
- [ ] Can't hide all columns (at least one must be visible)
- [ ] Menu closes on outside click

### ✅ 10. In-Cell Editing
**Story**: Basic (Name, Email, Age columns are editable)
- [ ] Click on editable cell → cell enters edit mode
- [ ] Type new value → value updates
- [ ] Press Enter → saves and exits edit mode
- [ ] Press Escape → cancels and reverts value
- [ ] Click outside → saves and exits edit mode
- [ ] Editor component renders correctly (input field)

### ✅ 11. Async Validation
**Story**: WithValidation
- [ ] Edit Email column → type invalid email (e.g., "test")
- [ ] Press Enter or blur → validation runs
- [ ] Error message appears: "Invalid email format"
- [ ] Edit Age column → type invalid age (e.g., 5 or 150)
- [ ] Error message appears: "Age must be between 18 and 100"
- [ ] Type valid value → saves successfully
- [ ] Validation is async (takes ~200-300ms)

### ✅ 12. Optimistic UI & Rollback
**Story**: WithAsyncSave
- [ ] Edit a cell → value changes immediately (optimistic)
- [ ] Press Enter → save starts
- [ ] 20% chance of failure → error message appears
- [ ] Value reverts to original (rollback)
- [ ] Error message: "Failed to save. Please try again."
- [ ] Try again → eventually succeeds

### ✅ 13. Keyboard Navigation
**Story**: KeyboardOnly (or any story)
- [ ] Tab into grid → first cell focused
- [ ] Arrow Up → moves up one row
- [ ] Arrow Down → moves down one row
- [ ] Arrow Left → moves left one column
- [ ] Arrow Right → moves right one column
- [ ] Home → goes to first column of current row
- [ ] End → goes to last column of current row
- [ ] Ctrl+Home → goes to first cell
- [ ] Ctrl+End → goes to last cell
- [ ] Enter on cell → starts editing
- [ ] Enter while editing → saves
- [ ] Escape while editing → cancels
- [ ] Focus indicator is visible (blue outline)

### ✅ 14. Undo Support
**Story**: Basic
- [ ] Resize a column → click "Undo" → column width reverts
- [ ] Reorder columns → click "Undo" → order reverts
- [ ] Hide/show column → click "Undo" → visibility reverts
- [ ] Press Ctrl+Z → same as clicking Undo button
- [ ] Undo button only appears when there's something to undo

### ✅ 15. Accessibility (Screen Reader)
**Story**: Any story
- [ ] Open screen reader (NVDA/JAWS/VoiceOver)
- [ ] Navigate grid → announces "grid" role
- [ ] Navigate rows → announces row numbers
- [ ] Navigate cells → announces cell values
- [ ] Navigate headers → announces column names and sort state
- [ ] Edit cell → announces "editing" state
- [ ] Error appears → announces error message
- [ ] All interactive elements have labels

### ✅ 16. ARIA Attributes
**Story**: Any story
- [ ] Open DevTools → Inspect grid element
- [ ] Check for: `role="grid"`
- [ ] Check for: `aria-rowcount` and `aria-colcount`
- [ ] Check headers: `role="columnheader"`, `aria-sort`
- [ ] Check cells: `role="gridcell"`, `aria-selected`
- [ ] Check error messages: `role="alert"`, `aria-live="polite"`

### ✅ 17. Edge Cases
**Story**: Empty
- [ ] Empty grid displays correctly
- [ ] No errors in console
- [ ] Headers still visible

**Story**: SingleRow
- [ ] Single row displays correctly
- [ ] All features work with one row

**Story**: ManyColumns
- [ ] Many columns scroll horizontally
- [ ] Virtualization works for columns
- [ ] No performance issues

### ✅ 18. Custom Renderers
**Story**: CustomRenderers
- [ ] Name column has custom blue styling
- [ ] Salary column has color coding (green > 70k)
- [ ] Active column shows badges (Active/Inactive)
- [ ] Custom renderers work correctly

### ✅ 19. Performance Monitoring
**Story**: PerformanceMonitoring
- [ ] FPS counter appears in top-right
- [ ] Scroll grid → FPS stays around 60
- [ ] Frame time stays under 16.67ms
- [ ] Memory usage displayed
- [ ] No performance degradation

### ✅ 20. High Contrast Mode
**Story**: HighContrast
- [ ] Grid is readable in dark mode
- [ ] Contrast ratios meet WCAG standards
- [ ] Focus indicators are visible
- [ ] Text is readable

---

## Automated Testing (Optional)

### Run Accessibility Tests
```bash
# If you have Playwright installed
npm run test:a11y
```

### Manual Accessibility Audit
1. Open Storybook
2. Click on "Accessibility" tab in addon panel
3. Run axe-core audit
4. Should show 0 violations

---

## Performance Testing

### Measure FPS
1. Open Chrome DevTools
2. Go to Performance tab
3. Click Record
4. Scroll the grid rapidly
5. Stop recording
6. Check FPS in timeline → should be ~60 FPS

### Measure Memory
1. Open Chrome DevTools
2. Go to Memory tab
3. Take heap snapshot before loading grid
4. Load 50k row grid
5. Take heap snapshot after
6. Compare → should be reasonable (~25-30 MB)

---

## Common Issues & Solutions

### Grid not rendering?
- Check browser console for errors
- Verify Storybook is running
- Check that data is provided

### Scrolling not smooth?
- Check if virtualization is working (React DevTools)
- Verify overscan is set correctly
- Check browser performance settings

### Keyboard navigation not working?
- Ensure grid has focus (click on it first)
- Check that tabIndex is set
- Verify keyboard handlers are attached

### Editing not working?
- Check that column has `editor` prop
- Verify `onCellEdit` callback is provided
- Check browser console for errors

---

## Test Report Template

After testing, document your results:

```
✅ Basic Rendering: PASS
✅ Large Dataset: PASS (60 FPS maintained)
✅ Virtualization: PASS
✅ Sticky Headers: PASS
✅ Pinned Columns: PASS
✅ Multi-Column Sorting: PASS
✅ Column Resizing: PASS
✅ Column Reordering: PASS
✅ Column Visibility: PASS
✅ In-Cell Editing: PASS
✅ Async Validation: PASS
✅ Optimistic UI: PASS
✅ Keyboard Navigation: PASS
✅ Undo Support: PASS
✅ Accessibility: PASS (0 axe violations)
✅ Performance: PASS (60 FPS, <30 MB memory)
```

---

## Quick Test Script

Run through this checklist quickly:

1. ✅ Open Storybook → Basic story loads
2. ✅ Scroll → Smooth, headers sticky
3. ✅ Sort → Click sort buttons, verify multi-sort
4. ✅ Resize → Drag column borders
5. ✅ Reorder → Drag column headers
6. ✅ Edit → Click cell, type, press Enter
7. ✅ Keyboard → Use arrow keys, Enter, Escape
8. ✅ Undo → Make change, click Undo
9. ✅ Large dataset → Open LargeDataset story, scroll
10. ✅ Validation → Open WithValidation story, test errors

If all these work, the component is functioning correctly! 🎉
