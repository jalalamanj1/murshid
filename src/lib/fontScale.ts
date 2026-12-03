/** Desktop font size preference: normal, large, or larger. */

export type FontScale = 'normal' | 'large' | 'larger';

const KEY = 'murshid_font_scale';
const VALUE: Record<FontScale, string> = {
  normal: 'normal',
  large: 'large',
  larger: 'larger',
};

export function getFontScale(): FontScale {
  try {
    const value = localStorage.getItem(KEY);
    if (value === 'large' || value === 'larger') return value;
  } catch {
    /* ignore */
  }
  return 'normal';
}

export function applyFontScale(scale: FontScale = getFontScale()): void {
  try {
    document.documentElement.dataset.fontScale = VALUE[scale];
  } catch {
    /* ignore */
  }
}

export function setFontScale(scale: FontScale): void {
  try {
    localStorage.setItem(KEY, scale);
  } catch {
    /* ignore */
  }
  applyFontScale(scale);
}
