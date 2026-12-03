/**
 * More — secondary sections that are not part of the main navigation.
 */
import { Award, BookImage, ChevronLeft, ListChecks } from 'lucide-react';
import type { ActiveModule, CounselorProfile } from '../types';

interface MoreViewProps {
  profile: CounselorProfile;
  tier: 'free' | 'temporary' | 'lifetime';
  onNavigate: (module: ActiveModule) => void;
}

const TILES: { id: ActiveModule; title: string; subtitle: string; icon: typeof BookImage; premium?: boolean }[] = [
  { id: 'TODO', title: 'المهام والتذكيرات', subtitle: 'مهامك وتنبيهاتك اليومية', icon: ListChecks },
  { id: 'TEMPLATES', title: 'أغلفة السجلات', subtitle: 'عرض وتنزيل الأغلفة', icon: BookImage, premium: true },
  { id: 'CERTIFICATES', title: 'الشهادات', subtitle: 'شهادات التقدير للطلبة', icon: Award, premium: true },
];

export default function MoreView({ tier, onNavigate }: MoreViewProps) {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header>
        <h1 className="text-[26px] font-black text-text-main">المزيد</h1>
        <p className="text-xs text-muted mt-1">خدمات إضافية داخل التطبيق</p>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {TILES.map(({ id, title, subtitle, icon: Icon, premium }) => (
          <button
            key={id}
            type="button"
            onClick={() => onNavigate(id)}
            className="text-right p-4 rounded-2xl border border-border-color bg-card hover:bg-hover transition flex flex-col items-start gap-3 shadow-card"
          >
            <div className="p-2.5 rounded-xl bg-primary-bg text-primary">
              <Icon className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-sm text-text-main flex items-center gap-1.5">
                {title}
                {premium && tier === 'free' && <LockIcon />}
              </h3>
              <p className="text-[11px] text-muted mt-0.5">{subtitle}</p>
            </div>
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-border-color bg-card p-4 flex items-center gap-3">
        <ChevronLeft className="w-4 h-4 text-muted shrink-0" />
        <p className="text-[11px] text-text-sec leading-6">
          الإعدادات والاشتراك والنسخ الاحتياطي وحول التطبيق أصبحت داخل تبويب الإعدادات.
        </p>
      </div>
    </div>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-3 h-3 text-[#B08A00]" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}
