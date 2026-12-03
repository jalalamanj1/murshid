/**
 * Desktop to-do list storage. Local only, mirroring the phone app's tasks.
 */

export interface TodoTask {
  id: string;
  title: string;
  notes?: string;
  dueAt?: string;
  reminder: boolean;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

const KEY = 'murshid_desktop_todos_v1';

export function loadTodos(): TodoTask[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as TodoTask[]) : [];
  } catch {
    return [];
  }
}

export function saveTodos(tasks: TodoTask[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(tasks));
  } catch {
    /* ignore */
  }
}

export function newTodoId(): string {
  return `todo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function formatTodoTime(date: Date): string {
  let hours = date.getHours();
  const suffix = hours < 12 ? 'ص' : 'م';
  hours = hours % 12 || 12;
  return `${hours}:${String(date.getMinutes()).padStart(2, '0')} ${suffix}`;
}

const MONTHS = [
  'كانون الثاني',
  'شباط',
  'آذار',
  'نيسان',
  'أيار',
  'حزيران',
  'تموز',
  'آب',
  'أيلول',
  'تشرين الأول',
  'تشرين الثاني',
  'كانون الأول',
];

export function formatTodoDue(iso?: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const time = formatTodoTime(date);
  const today = new Date();
  const start = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diff = Math.round((start(date) - start(today)) / 86_400_000);
  if (diff === 0) return `اليوم ${time}`;
  if (diff === 1) return `غداً ${time}`;
  if (diff === -1) return `أمس ${time}`;
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()} — ${time}`;
}

export function isTodoOverdue(task: TodoTask): boolean {
  if (task.completed || !task.dueAt) return false;
  const due = new Date(task.dueAt).getTime();
  return !Number.isNaN(due) && due < Date.now();
}

/** Local `YYYY-MM-DDTHH:mm` value for datetime-local inputs. */
export function toLocalInput(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function fromLocalInput(value: string): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}
