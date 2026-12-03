/**
 * Desktop shell — horizontal command bar, no sidebar, no nested hubs.
 * Sections switch in place; tools live in a dropdown panel.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Award,
  Bell,
  BookImage,
  ChevronDown,
  Crown,
  FileBox,
  FolderOpen,
  Home,
  ListChecks,
  Minus,
  MoreHorizontal,
  Settings,
  Users,
  X,
} from 'lucide-react';
import type { ActiveModule, CounselorProfile } from '../types';
import { toLatinDigits } from '../lib/format';

interface DesktopWindowProps {
  activeModule: ActiveModule;
  onNavigate: (module: ActiveModule) => void;
  profile?: CounselorProfile | null;
  badges?: Partial<Record<ActiveModule, number>>;
  tier?: 'free' | 'temporary' | 'lifetime';
  onUpgrade?: () => void;
  children: ReactNode;
}

const MAIN: { id: ActiveModule; name: string; icon: typeof Home }[] = [
  { id: 'DASHBOARD', name: 'الرئيسية', icon: Home },
  { id: 'STUDENTS', name: 'الطلبة', icon: Users },
  { id: 'RECORDS', name: 'السجلات', icon: FileBox },
  { id: 'LIBRARY', name: 'المكتبة', icon: FolderOpen },
  { id: 'SETTINGS', name: 'الإعدادات', icon: Settings },
];

const TOOLS: { id: ActiveModule; name: string; icon: typeof Home }[] = [
  { id: 'TODO', name: 'المهام والتذكيرات', icon: ListChecks },
  { id: 'TEMPLATES', name: 'أغلفة السجلات', icon: BookImage },
  { id: 'CERTIFICATES', name: 'الشهادات', icon: Award },
];

export default function DesktopWindow({
  activeModule,
  onNavigate,
  profile,
  badges,
  tier = 'free',
  onUpgrade,
  children,
}: DesktopWindowProps) {
  const [toolsOpen, setToolsOpen] = useState(false);
  const [time, setTime] = useState(new Date());
  const toolsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onDown = (event: MouseEvent) => {
      if (toolsRef.current && !toolsRef.current.contains(event.target as Node)) setToolsOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const isTool = activeModule === 'MORE' || TOOLS.some((tool) => tool.id === activeModule);
  const planLabel =
    tier === 'lifetime' ? 'مدى الحياة' : tier === 'temporary' ? 'النسخة الكاملة' : 'الخطة المجانية';
  const timeString = toLatinDigits(
    time.toLocaleTimeString('ar-IQ', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    })
  );

  return (
    <div className="w-screen h-screen flex flex-col bg-main-bg text-main font-sans antialiased overflow-hidden" dir="rtl">
      {/* Top bar */}
      <header className="h-[64px] shrink-0 bg-card border-b border-border-color flex items-center gap-3 px-5">
        <div className="flex items-center gap-2.5 shrink-0">
          <img src="./logo-128.png" alt="مرشد" className="h-9 w-9 rounded-[10px] object-cover" />
          <div className="leading-tight">
            <p className="text-[15px] font-black text-main">مرشد</p>
          </div>
        </div>

        <nav className="flex items-center gap-1 mx-4" aria-label="الأقسام">
          {MAIN.map(({ id, name, icon: Icon }) => {
            const active = activeModule === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className={`flex items-center gap-2 px-3.5 h-9 rounded-[10px] text-[12px] transition-colors ${
                  active
                    ? 'bg-primary-bg text-primary font-black'
                    : 'text-text-sec font-bold hover:bg-hover hover:text-main'
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={active ? 2.3 : 1.9} />
                {name}
              </button>
            );
          })}

          <div className="relative" ref={toolsRef}>
            <button
              type="button"
              onClick={() => setToolsOpen((open) => !open)}
              className={`flex items-center gap-2 px-3.5 h-9 rounded-[10px] text-[12px] transition-colors ${
                isTool || toolsOpen
                  ? 'bg-primary-bg text-primary font-black'
                  : 'text-text-sec font-bold hover:bg-hover hover:text-main'
              }`}
            >
              <MoreHorizontal className="h-4 w-4" strokeWidth={1.9} />
              المزيد
              <ChevronDown className={`h-3.5 w-3.5 transition ${toolsOpen ? 'rotate-180' : ''}`} />
            </button>

            {toolsOpen && (
              <div className="absolute top-11 right-0 z-50 w-[230px] rounded-2xl border border-border-color bg-card shadow-2xl p-2">
                {TOOLS.map(({ id, name, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      onNavigate(id);
                      setToolsOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[12px] text-right transition ${
                      activeModule === id ? 'bg-primary-bg text-primary font-black' : 'text-text-sec hover:bg-hover'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="flex-1">{name}</span>
                    {tier === 'free' && id === 'CERTIFICATES' && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#B08A00]" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </nav>

        <div className="ms-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => (onUpgrade ? onUpgrade() : onNavigate('SUBSCRIPTION'))}
            className={`hidden sm:flex items-center gap-1.5 px-3 h-8 rounded-full text-[10px] font-bold transition ${
              tier === 'free'
                ? 'bg-[#FBF3DD] text-[#8A6D00] hover:bg-[#F5E9C8]'
                : 'bg-primary-bg text-primary'
            }`}
          >
            <Crown className="h-3.5 w-3.5" />
            {planLabel}
            {tier === 'free' && <span className="text-[#B08A00]">· ترقية</span>}
          </button>

          <span className="hidden lg:block num text-[11px] font-bold text-muted" dir="ltr">
            {timeString}
          </span>

          <button
            type="button"
            onClick={() => onNavigate('NOTIFICATIONS')}
            className="relative flex h-9 w-9 items-center justify-center rounded-[10px] text-primary hover:bg-primary-bg transition"
            aria-label="التنبيهات"
          >
            <Bell className="h-4 w-4" />
            {(badges?.NOTIFICATIONS || 0) > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[8px] font-black text-white">
                {toLatinDigits(Math.min(99, badges?.NOTIFICATIONS || 0))}
              </span>
            )}
          </button>

          {profile?.isRegistered && (
            <div className="flex items-center gap-2 rounded-full border border-border-color pl-1 pr-2.5 h-9">
              <div className="text-right leading-none">
                <p className="text-[10px] font-black text-main max-w-[120px] truncate">{profile.fullName}</p>
                <p className="text-[8px] text-muted max-w-[120px] truncate mt-0.5">{profile.schoolName}</p>
              </div>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-bg text-[9px] font-black text-primary">
                {(profile.fullName || 'م').trim().charAt(0)}
              </span>
            </div>
          )}

          <span className="h-5 w-px bg-divider-color" />
          <button
            type="button"
            onClick={() => (window as any).electronAPI?.minimizeWindow?.()}
            className="flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-hover hover:text-main"
            aria-label="تصغير"
          >
            <Minus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => (window as any).electronAPI?.closeWindow?.()}
            className="flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-danger-bg hover:text-danger"
            aria-label="إغلاق"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[1400px] px-7 py-7">{children}</div>
      </main>
    </div>
  );
}
