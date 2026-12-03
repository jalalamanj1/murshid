export type Theme = 'auto' | 'light' | 'dark';

const STORAGE_KEY = 'murshid_theme';

function isAutoDarkNow(): boolean {
  // Automatic theme: dark from 5:00 PM until 6:00 AM, light during the day.
  const hour = new Date().getHours();
  return hour >= 17 || hour < 6;
}

export function getStoredTheme(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'dark' || stored === 'auto') return stored;
    return 'light';
  } catch {
    return 'light';
  }
}

export function resolveTheme(theme: Theme): 'light' | 'dark' {
  if (theme === 'auto') return isAutoDarkNow() ? 'dark' : 'light';
  return theme;
}

export function applyTheme(theme: Theme): void {
  document.documentElement.classList.toggle('dark', resolveTheme(theme) === 'dark');
}

let listening = false;

export function initTheme(): void {
  const stored = getStoredTheme();
  applyTheme(stored);

  if (!listening) {
    listening = true;
    // Automatic mode follows the 5:00 PM → 6:00 AM schedule, not the OS.
    window.setInterval(() => {
      if (getStoredTheme() === 'auto') applyTheme('auto');
    }, 60_000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && getStoredTheme() === 'auto') applyTheme('auto');
    });
  }
}

export function setTheme(theme: Theme): void {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* ignore */
  }
  applyTheme(theme);
}
