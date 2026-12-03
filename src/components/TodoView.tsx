/**
 * To-do list and reminders — desktop, matching the phone app's tasks.
 */
import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  BellRing,
  Check,
  Clock,
  ListChecks,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  formatTodoDue,
  fromLocalInput,
  isTodoOverdue,
  newTodoId,
  toLocalInput,
  type TodoTask,
} from '../lib/todoStorage';

interface TodoViewProps {
  tasks: TodoTask[];
  initialAction?: 'new' | null;
  onChange: (tasks: TodoTask[]) => void;
  onClearInitialAction?: () => void;
}

const inputCls =
  'w-full h-[42px] px-3 rounded-xl border border-border-color bg-input-bg text-text-main text-xs focus:outline-none focus:border-primary';

export default function TodoView({
  tasks,
  initialAction,
  onChange,
  onClearInitialAction,
}: TodoViewProps) {
  const [mode, setMode] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [reminder, setReminder] = useState(true);
  const [due, setDue] = useState('');

  const pending = useMemo(
    () =>
      tasks
        .filter((task) => !task.completed)
        .sort((a, b) => {
          if (!a.dueAt && !b.dueAt) return b.createdAt.localeCompare(a.createdAt);
          if (!a.dueAt) return 1;
          if (!b.dueAt) return -1;
          return a.dueAt.localeCompare(b.dueAt);
        }),
    [tasks]
  );
  const done = useMemo(
    () =>
      tasks
        .filter((task) => task.completed)
        .sort((a, b) => (b.completedAt || '').localeCompare(a.completedAt || '')),
    [tasks]
  );
  const overdue = pending.filter(isTodoOverdue).length;

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setNotes('');
    setReminder(true);
    setDue('');
  };

  const openNew = () => {
    resetForm();
    setMode('form');
  };

  useEffect(() => {
    if (initialAction !== 'new') return;
    openNew();
    onClearInitialAction?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialAction]);

  const openEdit = (task: TodoTask) => {
    setEditingId(task.id);
    setTitle(task.title);
    setNotes(task.notes || '');
    setReminder(task.reminder);
    setDue(toLocalInput(task.dueAt));
    setMode('form');
  };

  const save = () => {
    if (!title.trim()) return;
    const now = new Date().toISOString();
    const nextDue = reminder ? fromLocalInput(due) : undefined;
    if (reminder && !nextDue) return;

    if (editingId) {
      onChange(
        tasks.map((task) =>
          task.id === editingId
            ? {
                ...task,
                title: title.trim(),
                notes: notes.trim() || undefined,
                dueAt: nextDue,
                reminder,
                updatedAt: now,
              }
            : task
        )
      );
    } else {
      onChange([
        ...tasks,
        {
          id: newTodoId(),
          title: title.trim(),
          notes: notes.trim() || undefined,
          dueAt: nextDue,
          reminder,
          completed: false,
          createdAt: now,
          updatedAt: now,
        },
      ]);
    }
    resetForm();
    setMode('list');
  };

  const toggle = (task: TodoTask) => {
    onChange(
      tasks.map((item) =>
        item.id === task.id
          ? {
              ...item,
              completed: !item.completed,
              completedAt: !item.completed ? new Date().toISOString() : undefined,
              updatedAt: new Date().toISOString(),
            }
          : item
      )
    );
  };

  const remove = (task: TodoTask) => {
    if (!window.confirm(`حذف المهمة «${task.title}»؟`)) return;
    onChange(tasks.filter((item) => item.id !== task.id));
  };

  const renderTask = (task: TodoTask) => {
    const isOverdue = isTodoOverdue(task);
    return (
      <div
        key={task.id}
        className={`flex items-start gap-3 rounded-2xl border bg-card p-4 shadow-card ${
          isOverdue ? 'border-danger/30' : 'border-border-color'
        }`}
      >
        <button
          type="button"
          onClick={() => toggle(task)}
          aria-label={task.completed ? 'إعادة فتح المهمة' : 'إنجاز المهمة'}
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${
            task.completed
              ? 'border-primary bg-primary text-white'
              : 'border-border-color bg-card text-transparent hover:border-primary'
          }`}
        >
          <Check className="h-3.5 w-3.5" />
        </button>

        <div className="min-w-0 flex-1">
          <p className={`text-[12.5px] font-bold leading-6 ${task.completed ? 'text-muted line-through' : 'text-text-main'}`}>
            {task.title}
          </p>
          {task.notes && (
            <p className="mt-0.5 whitespace-pre-wrap text-[10.5px] leading-5 text-muted">{task.notes}</p>
          )}
          {task.dueAt && (
            <span
              className={`mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                isOverdue
                  ? 'bg-danger-bg text-danger'
                  : task.completed
                    ? 'bg-hover text-muted'
                    : 'bg-primary-bg text-primary'
              }`}
            >
              {task.reminder && !task.completed ? <BellRing className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
              {formatTodoDue(task.dueAt)}
              {isOverdue && ' — متأخرة'}
            </span>
          )}
        </div>

        <div className="flex shrink-0 flex-col gap-1">
          <button
            type="button"
            onClick={() => openEdit(task)}
            className="rounded-lg p-1.5 text-muted hover:bg-hover hover:text-main"
            aria-label="تعديل المهمة"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => remove(task)}
            className="rounded-lg p-1.5 text-danger hover:bg-danger-bg"
            aria-label="حذف المهمة"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5" dir="rtl">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-black text-main">المهام والتذكيرات</h1>
          <p className="mt-1 text-[11px] text-muted">نظّم مهامك اليومية وسنُنبّهك في الوقت المحدد.</p>
        </div>
        {mode === 'list' && (
          <button type="button" onClick={openNew} className="btn-primary flex items-center gap-2">
            <Plus className="h-4 w-4" /> مهمة جديدة
          </button>
        )}
      </header>

      {mode === 'list' ? (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-border-color bg-card p-4 shadow-card">
              <p className="text-[10px] font-bold text-muted">غير منجزة</p>
              <p className="mt-1 text-2xl font-black text-main">{pending.length}</p>
            </div>
            <div className="rounded-2xl border border-border-color bg-card p-4 shadow-card">
              <p className="text-[10px] font-bold text-muted">متأخرة</p>
              <p className="mt-1 text-2xl font-black text-danger">{overdue}</p>
            </div>
            <div className="rounded-2xl border border-border-color bg-card p-4 shadow-card">
              <p className="text-[10px] font-bold text-muted">منجزة</p>
              <p className="mt-1 text-2xl font-black text-primary">{done.length}</p>
            </div>
          </div>

          {pending.length === 0 && done.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border-color bg-card p-10 text-center">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-primary-bg text-primary">
                <ListChecks className="h-7 w-7" />
              </div>
              <p className="text-sm font-bold text-main">لا توجد مهام بعد</p>
              <p className="mt-1 text-[11px] text-muted">أضف مهمة وحدد تاريخاً ووقتاً لتذكيرك.</p>
            </div>
          )}

          {pending.length > 0 && (
            <section className="space-y-2">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-primary" />
                <h2 className="text-xs font-black text-main">قيد الإنجاز</h2>
              </div>
              {pending.map(renderTask)}
            </section>
          )}

          {done.length > 0 && (
            <section className="space-y-2 pt-2">
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-muted" />
                <h2 className="text-xs font-black text-muted">منجزة ({done.length})</h2>
              </div>
              {done.map(renderTask)}
            </section>
          )}
        </>
      ) : (
        <section className="rounded-2xl border border-border-color bg-card p-5 shadow-card space-y-4">
          <h2 className="text-sm font-black text-main">{editingId ? 'تعديل المهمة' : 'مهمة جديدة'}</h2>

          <div>
            <label className="mb-1.5 block text-[10px] font-bold text-muted">عنوان المهمة</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: الاتصال بولي أمر الطالب"
              className={inputCls}
              autoFocus
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[10px] font-bold text-muted">تفاصيل (اختياري)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className={`${inputCls} !h-auto py-2.5 resize-none`}
            />
          </div>

          <div className="rounded-xl border border-border-color bg-main-bg/60 p-4 space-y-3">
            <label className="flex items-center justify-between gap-3">
              <span className="text-xs font-bold text-text-main">تذكير في وقت محدد</span>
              <input
                type="checkbox"
                checked={reminder}
                onChange={(e) => setReminder(e.target.checked)}
                className="h-4 w-4 accent-[var(--color-primary)]"
              />
            </label>
            {reminder && (
              <div>
                <label className="mb-1.5 block text-[10px] font-bold text-muted">التاريخ والوقت</label>
                <input
                  type="datetime-local"
                  value={due}
                  onChange={(e) => setDue(e.target.value)}
                  className={inputCls}
                />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                resetForm();
                setMode('list');
              }}
              className="rounded-xl border border-border-color px-4 py-2.5 text-xs font-bold text-text-sec hover:bg-hover"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={save}
              disabled={!title.trim() || (reminder && !due)}
              className="rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-white hover:bg-primary-hover disabled:opacity-50"
            >
              {editingId ? 'حفظ التعديلات' : 'حفظ المهمة'}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
