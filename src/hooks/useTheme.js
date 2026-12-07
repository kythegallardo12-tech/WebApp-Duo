import { useSyncExternalStore } from 'react';

// public/theme.js owns the choice: it runs before React so the first paint is right.
const theme = window.stockflowTheme;

/** choice: 'light' | 'dark' | 'system'; resolved: the theme on screen. */
export default function useTheme() {
  const choice = useSyncExternalStore(theme.subscribe, theme.choice);
  const resolved = useSyncExternalStore(theme.subscribe, theme.resolved);
  return { choice, resolved, setTheme: theme.set };
}
