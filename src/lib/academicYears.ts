/** Academic years offered in the desktop app, stored as "start-end". */
export const ACADEMIC_YEARS: string[] = (() => {
  const years: string[] = [];
  for (let start = 2020; start <= 2040; start += 1) years.push(`${start}-${start + 1}`);
  return years;
})();

/**
 * Arabic reads right-to-left, so the first year should sit on the right.
 * The stored value stays "2025-2026"; the label is mirrored for display.
 */
export function yearLabel(year: string): string {
  const parts = String(year || '').split('-');
  return parts.length === 2 ? `${parts[1]}-${parts[0]}` : year;
}
