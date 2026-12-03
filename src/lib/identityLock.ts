/**
 * School-identity edit rules for the desktop plan.
 *
 * Free: locked. Lifetime: unlimited. 6/12 months: once every seven months.
 */

const KEY = 'murshid_desktop_identity_lock_at';
const MONTHS = 7;

export type PlanTier = 'free' | 'temporary' | 'lifetime';

export interface IdentityState {
  allowed: boolean;
  reason: 'free' | 'cooldown' | 'ok';
  availableAt?: Date;
  daysLeft?: number;
}

function addMonths(date: Date, months: number): Date {
  const copy = new Date(date.getTime());
  const day = copy.getDate();
  copy.setMonth(copy.getMonth() + months);
  if (copy.getDate() < day) copy.setDate(0);
  return copy;
}

export function markIdentityChanged(at: Date = new Date()) {
  try {
    localStorage.setItem(KEY, at.toISOString());
  } catch {
    /* ignore */
  }
}

export function getIdentityState(tier: PlanTier, now: Date = new Date()): IdentityState {
  if (tier === 'free') return { allowed: false, reason: 'free' };
  if (tier === 'lifetime') return { allowed: true, reason: 'ok' };

  let raw = '';
  try {
    raw = localStorage.getItem(KEY) || '';
  } catch {
    /* ignore */
  }
  if (!raw) return { allowed: true, reason: 'ok' };

  const last = new Date(raw);
  if (Number.isNaN(last.getTime())) return { allowed: true, reason: 'ok' };

  const availableAt = addMonths(last, MONTHS);
  if (now.getTime() >= availableAt.getTime()) return { allowed: true, reason: 'ok' };

  return {
    allowed: false,
    reason: 'cooldown',
    availableAt,
    daysLeft: Math.max(1, Math.ceil((availableAt.getTime() - now.getTime()) / 86_400_000)),
  };
}
