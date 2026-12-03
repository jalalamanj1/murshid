/**
 * Home — desktop bento: greeting, quick actions, figures, Telegram channels and
 * the latest students. The subscription and recent-records cards were removed.
 */
import {
  Award,
  BookOpen,
  ChevronLeft,
  ExternalLink,
  FilePlus2,
  GraduationCap,
  ListChecks,
  Plus,
  Send,
  UserPlus,
  Users,
} from 'lucide-react';
import type { ActiveModule, CounselorProfile, CounselingRecord, Student } from '../types';
import { academicYear, toLatinDigits } from '../lib/format';
import { TELEGRAM_CHANNELS } from '../lib/telegramChannels';

interface DashboardViewBentoProps {
  profile: CounselorProfile;
  students: Student[];
  records: CounselingRecord[];
  extraRecords?: number;
  tier: 'free' | 'temporary' | 'lifetime';
  todosCount?: number;
  onNavigate: (module: ActiveModule) => void;
  onQuickAddTodo?: () => void;
  onQuickAddStudent?: () => void;
}

export default function DashboardViewBento({
  profile,
  students,
  records,
  extraRecords = 0,
  todosCount = 0,
  onNavigate,
  onQuickAddTodo,
  onQuickAddStudent,
}: DashboardViewBentoProps) {
  const classes = new Set(students.map((s) => `${s.classGrade || ''}||${s.section || ''}`)).size;
  const totalRecords = records.length + extraRecords;
  const recentStudents = [...students].slice(-5).reverse();
  const today = new Date().toLocaleDateString('ar-IQ', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const actions = [
    {
      label: 'طالب جديد',
      icon: UserPlus,
      onClick: () => (onQuickAddStudent ? onQuickAddStudent() : onNavigate('STUDENTS')),
    },
    { label: 'سجل جديد', icon: FilePlus2, onClick: () => onNavigate('RECORDS') },
    {
      label: 'مهمة جديدة',
      icon: ListChecks,
      onClick: () => (onQuickAddTodo ? onQuickAddTodo() : onNavigate('TODO')),
    },
    { label: 'شهادة جديدة', icon: Award, onClick: () => onNavigate('CERTIFICATES') },
  ];

  return (
    <div className="grid grid-cols-12 gap-4">
      {/* Greeting */}
      <section className="col-span-12 xl:col-span-8 relative overflow-hidden rounded-3xl p-7 bg-gradient-to-br from-[#0F5C46] to-[#0B4A38] text-white shadow-lg">
        <div className="absolute -left-10 -bottom-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="relative z-10 flex h-full flex-col justify-between gap-6">
          <div>
            <p className="text-[11px] font-bold text-white/70">{today}</p>
            <h1 className="text-[28px] font-black mt-1.5 leading-tight">
              أهلاً بك، {profile.fullName || 'المرشد التربوي'}
            </h1>
            <p className="text-xs text-white/80 mt-1">{profile.schoolName || 'مُرشد'}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-white/15 text-[10px] font-bold">
              العام الدراسي {academicYear(profile.academicYear) || '—'}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/15 text-[10px] font-bold">
              {toLatinDigits(students.length)} طالب · {toLatinDigits(totalRecords)} سجل
            </span>
          </div>
        </div>
      </section>

      {/* Quick actions */}
      <section className="col-span-12 xl:col-span-4 bg-card border border-border-color rounded-3xl p-5 shadow-card">
        <h2 className="text-xs font-black text-text-main mb-3">إجراءات سريعة</h2>
        <div className="grid grid-cols-2 gap-2.5">
          {actions.map(({ label, icon: Icon, onClick }) => (
            <button
              key={label}
              type="button"
              onClick={onClick}
              className="flex flex-col items-start gap-2 rounded-2xl border border-border-color bg-main-bg/60 p-3 text-right hover:border-primary hover:bg-primary-bg transition"
            >
              <Icon className="h-4 w-4 text-primary" />
              <span className="text-[11px] font-bold text-text-main">{label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Figures */}
      <Figure label="إجمالي الطلبة" value={students.length} icon={Users} onClick={() => onNavigate('STUDENTS')} />
      <Figure label="السجلات الإرشادية" value={totalRecords} icon={BookOpen} onClick={() => onNavigate('RECORDS')} />
      <Figure label="الصفوف والشعب" value={classes} icon={GraduationCap} onClick={() => onNavigate('STUDENTS')} />
      <Figure label="المهام والتذكيرات" value={todosCount} icon={ListChecks} onClick={() => onNavigate('TODO')} />

      {/* Telegram channels */}
      <section className="col-span-12 xl:col-span-7 bg-card border border-border-color rounded-3xl shadow-card overflow-hidden">
        <header className="flex items-center justify-between px-5 py-4 border-b border-divider-color">
          <div className="flex items-center gap-2">
            <Send className="h-4 w-4 text-primary" />
            <h2 className="text-xs font-black text-text-main">قنوات تيليغرام</h2>
          </div>
          <span className="text-[9.5px] font-semibold text-muted">
            {toLatinDigits(TELEGRAM_CHANNELS.length)} قنوات
          </span>
        </header>
        <ul className="divide-y divide-divider-color">
          {TELEGRAM_CHANNELS.map((channel) => (
            <li key={channel.id}>
              <a
                href={channel.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-hover"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border-color bg-hover text-[10px] font-black text-sec">
                  {channel.letter}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[11.5px] font-bold text-text-main">{channel.title}</span>
                  <span className="block truncate text-[9.5px] text-muted" dir="ltr">
                    {channel.username}
                  </span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted transition-colors group-hover:text-primary" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* Recent students */}
      <section className="col-span-12 xl:col-span-5 bg-card border border-border-color rounded-3xl shadow-card overflow-hidden">
        <header className="flex items-center justify-between px-5 py-4 border-b border-divider-color">
          <h2 className="text-xs font-black text-text-main">أحدث الطلبة</h2>
          <button onClick={() => onNavigate('STUDENTS')} className="text-[10px] font-bold text-primary flex items-center gap-1">
            الكل <ChevronLeft className="h-3 w-3" />
          </button>
        </header>
        {recentStudents.length === 0 ? (
          <p className="text-center text-[11px] text-muted py-10">لم يُضف طلبة بعد.</p>
        ) : (
          <ul className="divide-y divide-divider-color">
            {recentStudents.map((student) => (
              <li key={student.id} className="flex items-center gap-3 px-5 py-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-bg text-[10px] font-black text-primary shrink-0">
                  {(student.fullName || 'ط').trim().charAt(0)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11.5px] font-bold text-text-main truncate">{student.fullName}</p>
                  <p className="text-[9.5px] text-muted mt-0.5">
                    {student.classGrade || '—'} {student.section ? `· ${student.section}` : ''}
                  </p>
                </div>
                <button
                  onClick={() => onNavigate('STUDENTS')}
                  className="text-[10px] font-bold text-primary flex items-center gap-1"
                >
                  <Plus className="h-3 w-3" /> فتح
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Figure({
  label,
  value,
  icon: Icon,
  onClick,
}: {
  label: string;
  value: number;
  icon: typeof Users;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="col-span-6 md:col-span-3 text-right rounded-2xl border border-border-color bg-card p-5 shadow-card hover:border-primary transition group"
    >
      <div className="flex items-center justify-between">
        <span className="p-2 rounded-xl bg-primary-bg text-primary group-hover:bg-primary group-hover:text-white transition">
          <Icon className="h-5 w-5" />
        </span>
        <ChevronLeft className="h-4 w-4 text-muted group-hover:text-primary" />
      </div>
      <p className="text-2xl font-black text-text-main mt-3">{toLatinDigits(value)}</p>
      <p className="text-[10px] font-semibold text-muted mt-0.5">{label}</p>
    </button>
  );
}
