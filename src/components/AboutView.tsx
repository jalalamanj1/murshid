/**
 * About — product story, version, legal links and contact.
 */
import {
  Award,
  BookOpen,
  CheckCircle2,
  Crown,
  Globe,
  Mail,
  Phone,
  School,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import type { ActiveModule, CounselorProfile } from '../types';

interface AboutViewProps {
  onNavigate: (module: ActiveModule) => void;
  profile?: CounselorProfile | null;
  tier?: 'free' | 'temporary' | 'lifetime';
  appVersion?: string;
}

const FEATURES = [
  { title: 'الطلبة', desc: 'سجل متكامل مع بيانات ولي الأمر والحالة الصحية', icon: Users },
  { title: 'السجلات الإرشادية', desc: 'نماذج الوزارة جاهزة للطباعة والتصدير', icon: BookOpen },
  { title: 'المكتبة', desc: 'مخاطبات التربية والملفات والدلائل', icon: School },
  { title: 'الأغلفة والشهادات', desc: 'تصاميم جاهزة مع تعبئة تلقائية', icon: Award },
];

export default function AboutView({ onNavigate, profile, tier = 'free', appVersion = '2.2.0' }: AboutViewProps) {
  const planLabel =
    tier === 'lifetime' ? 'مدى الحياة' : tier === 'temporary' ? 'النسخة الكاملة' : 'الخطة المجانية';

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F5C46] to-[#0B4A38] text-white p-8 shadow-lg">
        <div className="absolute -left-10 -bottom-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex flex-wrap items-center gap-6">
          <img
            src="./logo-128.png"
            alt="مرشد"
            className="h-24 w-24 rounded-3xl object-cover ring-1 ring-white/20 shadow-xl"
          />
          <div className="flex-1 min-w-[240px]">
            <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest">Murshid Desktop</p>
            <h1 className="text-[32px] font-black leading-tight mt-1">مُرشد</h1>
            <div className="flex flex-wrap items-center gap-2 mt-4">
              <span className="px-3 py-1 rounded-full bg-white/15 text-[10px] font-bold">الإصدار {appVersion}</span>
              <span className="px-3 py-1 rounded-full bg-white/15 text-[10px] font-bold">{planLabel}</span>
              {profile?.schoolName && (
                <span className="px-3 py-1 rounded-full bg-white/15 text-[10px] font-bold">{profile.schoolName}</span>
              )}
            </div>
          </div>
          <button
            onClick={() => onNavigate('SUBSCRIPTION')}
            className="flex items-center gap-2 rounded-xl bg-[#FFD54F] px-5 py-3 text-[12px] font-black text-[#3b2a00] hover:bg-[#ffdf7a] transition"
          >
            <Crown className="h-4 w-4" />
            {tier === 'free' ? 'ترقية الحساب' : 'إدارة الاشتراك'}
          </button>
        </div>
      </section>

      {/* Story + features */}
      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-5">
        <section className="bg-card border border-border-color rounded-2xl p-6 shadow-card">
          <h2 className="text-sm font-black text-text-main flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" /> عن التطبيق
          </h2>
          <p className="text-[12px] text-text-sec leading-7 mt-3">
            صُمّم مُرشد ليكون مكتب المرشد التربوي كاملاً على الحاسوب: تنظيم الطلبة والسجلات، طباعة نماذج
            الوزارة، المكتبة الرسمية، الأغلفة والشهادات، ونسخ احتياطي محلي — كل ذلك دون إنترنت.
          </p>
          <div className="grid grid-cols-2 gap-2.5 mt-4">
            {FEATURES.map(({ title, desc, icon: Icon }) => (
              <div key={title} className="rounded-xl border border-border-color bg-main-bg/50 p-3">
                <Icon className="h-4 w-4 text-primary" />
                <p className="text-[11px] font-bold text-text-main mt-2">{title}</p>
                <p className="text-[9.5px] text-muted mt-0.5 leading-5">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <div className="bg-card border border-border-color rounded-2xl p-5 shadow-card">
            <h2 className="text-sm font-black text-text-main">تواصل مع المطوّر</h2>
            <div className="mt-3 space-y-1">
              <a
                href="https://jalalamanj.online"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-hover transition"
              >
                <Globe className="h-4 w-4 text-primary" />
                <span className="flex-1 text-[11px] font-bold text-text-main">jalalamanj.online</span>
              </a>
              <a
                href="mailto:jalalamanj.info@gmail.com"
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-hover transition"
              >
                <Mail className="h-4 w-4 text-primary" />
                <span className="flex-1 text-[11px] font-bold text-text-main">jalalamanj.info@gmail.com</span>
              </a>
              <a href="tel:07700758915" className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-hover transition">
                <Phone className="h-4 w-4 text-primary" />
                <span dir="ltr" className="flex-1 text-[11px] font-bold text-text-main text-right">
                  0770 075 8915
                </span>
              </a>
            </div>
          </div>

          <div className="bg-card border border-border-color rounded-2xl p-5 shadow-card">
            <h2 className="text-sm font-black text-text-main flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" /> الوثائق القانونية
            </h2>
            <div className="mt-2 space-y-1">
              {[
                { label: 'سياسة الخصوصية', path: 'privacy_policy' },
                { label: 'شروط الاستخدام', path: 'terms_of_service' },
                { label: 'اتفاقية الترخيص (EULA)', path: 'eula' },
              ].map(({ label, path }) => (
                <a
                  key={path}
                  href={`https://jalalamanj.online/ar/murshidmobile/${path}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[11px] font-bold text-text-sec hover:bg-hover hover:text-primary transition"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                  {label}
                </a>
              ))}
            </div>
          </div>
        </section>
      </div>

      <p className="text-center text-[10px] text-muted">
        © 2026 Jalal Amanj — جميع الحقوق محفوظة.
      </p>
    </div>
  );
}
