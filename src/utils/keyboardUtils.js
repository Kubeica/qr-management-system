/**
 * Keyboard shortcuts utilities
 */

export const KeyboardShortcuts = {
  GLOBAL_SEARCH: 'ctrl+k',
  NEW_ITEM: 'ctrl+n',
  SAVE: 'ctrl+s',
  CLOSE_MODAL: 'escape',
  EXPORT_DATA: 'ctrl+e',
  TOGGLE_DARK_MODE: 'ctrl+d',
  HELP: 'ctrl+h',
  REFRESH: 'ctrl+r'
};

/**
 * Check if keyboard event matches shortcut
 */
export const matchesShortcut = (event, shortcut) => {
  const keys = shortcut.toLowerCase().split('+');
  const hasCtrl = keys.includes('ctrl') || keys.includes('control');
  const hasAlt = keys.includes('alt');
  const hasShift = keys.includes('shift');
  const key = keys[keys.length - 1];

  if (hasCtrl && !event.ctrlKey && !event.metaKey) return false;
  if (hasAlt && !event.altKey) return false;
  if (hasShift && !event.shiftKey) return false;

  return event.key.toLowerCase() === key;
};

/**
 * Setup keyboard shortcuts listener
 */
export const setupKeyboardShortcuts = (shortcuts) => {
  const handleKeyDown = (event) => {
    // Don't trigger shortcuts when typing in input fields
    const activeElement = document.activeElement;
    const isInputField = activeElement.tagName === 'INPUT' ||
                        activeElement.tagName === 'TEXTAREA' ||
                        activeElement.isContentEditable;

    // Allow Escape even in input fields
    if (event.key !== 'Escape' && isInputField) return;

    for (const [shortcut, handler] of Object.entries(shortcuts)) {
      if (matchesShortcut(event, shortcut)) {
        event.preventDefault();
        handler(event);
        break;
      }
    }
  };

  document.addEventListener('keydown', handleKeyDown);

  // Return cleanup function
  return () => document.removeEventListener('keydown', handleKeyDown);
};

/**
 * Get shortcut display text
 */
export const getShortcutDisplay = (shortcut) => {
  const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;

  return shortcut
    .split('+')
    .map(key => {
      if (key.toLowerCase() === 'ctrl' || key.toLowerCase() === 'control') {
        return isMac ? '⌘' : 'Ctrl';
      }
      if (key.toLowerCase() === 'alt') {
        return isMac ? '⌥' : 'Alt';
      }
      if (key.toLowerCase() === 'shift') {
        return isMac ? '⇧' : 'Shift';
      }
      return key.toUpperCase();
    })
    .join(isMac ? '' : '+');
};

/**
 * Get all available shortcuts with descriptions
 */
export const getAvailableShortcuts = (t) => {
  return [
    { shortcut: 'Ctrl+K', description: 'Open global search' },
    { shortcut: 'Ctrl+N', description: 'Create new item' },
    { shortcut: 'Ctrl+S', description: 'Save current form' },
    { shortcut: 'Escape', description: 'Close modal or cancel' },
    { shortcut: 'Ctrl+E', description: 'Export current data' },
    { shortcut: 'Ctrl+D', description: 'Toggle dark mode' },
    { shortcut: 'Ctrl+H', description: 'Show keyboard shortcuts help' },
    { shortcut: 'Tab', description: 'Navigate between fields' },
    { shortcut: 'Enter', description: 'Submit form or confirm action' }
  ];
};
