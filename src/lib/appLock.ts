/**
 * Local application lock for Murshid.
 * Stores a salted SHA-256 hash (never the passcode itself).
 */

const LOCK_KEY = 'murshid_app_lock_v1';

interface LockRecord {
  salt: string;
  hash: string;
  createdAt: string;
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function deriveHash(passcode: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${passcode}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return toHex(digest);
}

function readRecord(): LockRecord | null {
  try {
    const raw = localStorage.getItem(LOCK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LockRecord;
    return parsed?.salt && parsed?.hash ? parsed : null;
  } catch {
    return null;
  }
}

export function isAppLockEnabled(): boolean {
  return readRecord() !== null;
}

export function validatePasscode(passcode: string): string | null {
  if (!passcode || passcode.length < 8) return 'يجب أن تكون كلمة القفل 8 أحرف على الأقل.';
  if (passcode.length > 64) return 'كلمة القفل طويلة جداً.';
  return null;
}

export async function enableAppLock(passcode: string): Promise<void> {
  const error = validatePasscode(passcode);
  if (error) throw new Error(error);
  const salt = crypto.randomUUID();
  const record: LockRecord = {
    salt,
    hash: await deriveHash(passcode, salt),
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(LOCK_KEY, JSON.stringify(record));
}

export async function verifyAppLock(passcode: string): Promise<boolean> {
  const record = readRecord();
  if (!record) return true;
  return (await deriveHash(passcode, record.salt)) === record.hash;
}

export async function disableAppLock(passcode: string): Promise<boolean> {
  if (!(await verifyAppLock(passcode))) return false;
  localStorage.removeItem(LOCK_KEY);
  return true;
}

export async function changeAppLock(currentPasscode: string, nextPasscode: string): Promise<boolean> {
  if (!(await verifyAppLock(currentPasscode))) return false;
  await enableAppLock(nextPasscode);
  return true;
}

// ── Security question (PIN reset) ─────────────────────────────────────────

const QUESTION_KEY = 'murshid_security_question_v1';

interface QuestionRecord {
  question: string;
  salt: string;
  hash: string;
}

function readQuestion(): QuestionRecord | null {
  try {
    const raw = localStorage.getItem(QUESTION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as QuestionRecord;
    return parsed?.question && parsed?.hash ? parsed : null;
  } catch {
    return null;
  }
}

export function getSecurityQuestion(): string | null {
  return readQuestion()?.question ?? null;
}

export async function setSecurityQuestion(question: string, answer: string): Promise<void> {
  const q = question.trim();
  const a = answer.trim();
  if (!q) throw new Error('اختر سؤال الأمان.');
  if (a.length < 2) throw new Error('الإجابة قصيرة جداً.');
  const salt = crypto.randomUUID();
  localStorage.setItem(
    QUESTION_KEY,
    JSON.stringify({ question: q, salt, hash: await deriveHash(a.toLowerCase(), salt) })
  );
}

export async function verifySecurityAnswer(answer: string): Promise<boolean> {
  const record = readQuestion();
  if (!record) return false;
  return (await deriveHash(answer.trim().toLowerCase(), record.salt)) === record.hash;
}

export async function resetAppLock(newPasscode: string): Promise<void> {
  await enableAppLock(newPasscode);
}

export function clearSecurityQuestion(): void {
  localStorage.removeItem(QUESTION_KEY);
}
