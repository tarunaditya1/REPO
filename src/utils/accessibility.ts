/**
 * Accessibility testing utilities
 */

export interface AccessibilityReport {
  ariaLabels: number;
  ariaRoles: number;
  keyboardNavigable: boolean;
  focusTraps: number;
  colorContrast: 'pass' | 'fail' | 'unknown';
  screenReaderAnnouncements: string[];
}

export function checkAriaAttributes(element: HTMLElement): {
  labels: number;
  roles: number;
} {
  const allElements = element.querySelectorAll('[aria-label], [aria-labelledby]');
  const roleElements = element.querySelectorAll('[role]');

  return {
    labels: allElements.length,
    roles: roleElements.length,
  };
}

export function checkKeyboardNavigation(element: HTMLElement): {
  navigable: boolean;
  focusTraps: number;
} {
  const focusableElements = element.querySelectorAll(
    'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );

  let focusTraps = 0;
  focusableElements.forEach((el) => {
    const tabIndex = el.getAttribute('tabindex');
    if (tabIndex === '0' && !el.hasAttribute('aria-label')) {
      // Potential focus trap if no label
      focusTraps++;
    }
  });

  return {
    navigable: focusableElements.length > 0,
    focusTraps,
  };
}

export function generateAccessibilityReport(
  element: HTMLElement
): AccessibilityReport {
  const ariaCheck = checkAriaAttributes(element);
  const keyboardCheck = checkKeyboardNavigation(element);

  return {
    ariaLabels: ariaCheck.labels,
    ariaRoles: ariaCheck.roles,
    keyboardNavigable: keyboardCheck.navigable,
    focusTraps: keyboardCheck.focusTraps,
    colorContrast: 'unknown', // Would need actual color contrast calculation
    screenReaderAnnouncements: [], // Would need screen reader testing
  };
}
