/**
 * Settings — desktop two-pane window: categories on the right, content on the left.
 */
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Check,
  Crown,
  FolderOpen,
  HardDrive,
  Info,
  KeyRound,
  Loader2,
  Moon,
  MonitorSmartphone,
  Palette,
  RefreshCw,
  School,
  ShieldCheck,
  ShieldOff,
  Sun,
  Type,
  Upload,
  User,
  Database,
} from 'lucide-react';
import type { ActiveModule, CounselorProfile, Student } from '../types';
import { getIdentityState, markIdentityChanged } from '../lib/identityLock';
import { PROVINCES } from '../lib/provinces';
import { ACADEMIC_YEARS, yearLabel } from '../lib/academicYears';
import { getSecurityQuestion, setSecurityQuestion } from '../lib/appLock';
import { Theme } from '../lib/theme';
import { getFontScale, setFontScale, type FontScale } from '../lib/fontScale';
import UpdateSettingsView from './UpdateSettingsView';
import RecordsImportModal from './RecordsImportModal';
import type { RecordImportResult } from '../lib/recordFileImport';
import SubscriptionView from './SubscriptionView';
import BackupSyncView from './BackupSyncView';
import AboutView from './AboutView';
import type { ActivationStatusResult } from '../lib/activationManager';
import {
  isAppLockEnabled,
  enableAppLock,
  changeAppLock,
  disableAppLock,
  validatePasscode,
} from '../lib/appLock';

interface SettingsViewProps {
  profile: CounselorProfile;
  appVersion: string;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  saveFolder: string;
  onPickSaveFolder: () => void;
  students?: Student[];
  onImportRecords?: (result: RecordImportResult) => number | void;
  onNavigate?: (module: ActiveModule) => void;
  tier?: 'free' | 'temporary' | 'lifetime';
  onSaveProfile?: (next: Partial<CounselorProfile>) => void;
  activationStatus?: ActivationStatusResult | null;
  onRetryActivation?: () => void;
  onSubmitSubscription?: (data: {
    fullName: string;
    phone: string;
    city: string;
    address: string;
    notes: string;
    plan: { requestLabel: string; price: number };
  }) => Promise<void>;
}

type Section =
  | 'profile'
  | 'security'
  | 'appearance'
  | 'subscription'
  | 'backup'
  | 'about'
  | 'updates'
  | 'data';
type LockMessage = { type: 'success' | 'error'; text: string } | null;

const SECTIONS: { id: Section; title: string; subtitle: string; icon: typeof User }[] = [
  { id: 'profile', title: 'الملف والمدرسة', subtitle: 'بيانات المرشد والمدرسة', icon: User },
  { id: 'security', title: 'الأمان والخصوصية', subtitle: 'قفل التطبيق وسؤال الأمان', icon: ShieldCheck },
  { id: 'appearance', title: 'المظهر والخط', subtitle: 'الثيم وحجم الخط ومجلد الحفظ', icon: Palette },
  { id: 'subscription', title: 'الاشتراك', subtitle: 'خطتك الحالية والترقية', icon: Crown },
  { id: 'backup', title: 'النسخ الاحتياطي', subtitle: 'تصدير واستيراد البيانات', icon: HardDrive },
  { id: 'about', title: 'حول التطبيق', subtitle: 'المطوّر والمعلومات', icon: Info },
  { id: 'updates', title: 'التحديثات', subtitle: 'إصدار التطبيق', icon: RefreshCw },
  { id: 'data', title: 'استيراد السجلات', subtitle: 'ملفات السجلات الرسمية', icon: Database },
];

const SECURITY_QUESTIONS = [
  'ما اسم مدرستك الابتدائية؟',
  'ما اسم أول طالب سجلته؟',
  'ما اسم مدينتك الأصلية؟',
  'ما لقبك في العائلة؟',
  'ما اسم حييك القديم؟',
];

const inputCls =
  'w-full h-[44px] px-4 rounded-xl border border-input-border bg-input-bg text-text-main text-sm focus:outline-none focus:border-primary';

export default function SettingsView({
  profile,
  appVersion,
  theme,
  onThemeChange,
  saveFolder,
  onPickSaveFolder,
  students = [],
  onImportRecords,
  onNavigate,
  tier = 'free',
  onSaveProfile,
  activationStatus = null,
  onRetryActivation,
  onSubmitSubscription,
}: SettingsViewProps) {
  const [section, setSection] = useState<Section>('profile');
  const [showRecordsImport, setShowRecordsImport] = useState(false);
  const [lockEnabled, setLockEnabled] = useState(() => isAppLockEnabled());
  const [lockCurrent, setLockCurrent] = useState('');
  const [lockNext, setLockNext] = useState('');
  const [lockConfirm, setLockConfirm] = useState('');
  const [lockBusy, setLockBusy] = useState(false);
  const [lockMessage, setLockMessage] = useState<LockMessage>(null);
  const [form, setForm] = useState({
    schoolName: profile.schoolName || '',
    province: profile.province || '',
    schoolType: profile.schoolType,
    academicYear: profile.academicYear || '',
  });
  const [profileSaved, setProfileSaved] = useState(false);
  const [questionDraft, setQuestionDraft] = useState(() => getSecurityQuestion() || '');
  const [answerDraft, setAnswerDraft] = useState('');
  const [questionMsg, setQuestionMsg] = useState('');
  const [fontScale, setFontScaleState] = useState<FontScale>(() => getFontScale());

  useEffect(() => {
    setForm({
      schoolName: profile.schoolName || '',
      province: profile.province || '',
      schoolType: profile.schoolType,
      academicYear: profile.academicYear || '',
    });
  }, [profile]);

  const identity = getIdentityState(tier);
  const identityLocked = !identity.allowed;

  const saveSecurityQuestion = async () => {
    try {
      await setSecurityQuestion(questionDraft, answerDraft);
      setQuestionMsg('تم حفظ سؤال الأمان.');
      setAnswerDraft('');
    } catch (err: any) {
      setQuestionMsg(err?.message || 'تعذر حفظ سؤال الأمان.');
    }
  };

  const saveProfileChanges = () => {
    onSaveProfile?.({
      schoolName: form.schoolName.trim(),
      province: form.province.trim(),
      schoolType: form.schoolType,
      academicYear: form.academicYear,
    });
    markIdentityChanged();
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 3500);
  };

  const clearLockFields = () => {
    setLockCurrent('');
    setLockNext('');
    setLockConfirm('');
  };
  const fail = (text: string) => setLockMessage({ type: 'error', text });

  const handleEnableLock = async () => {
    const validation = validatePasscode(lockNext);
    if (validation) return fail(validation);
    if (lockNext !== lockConfirm) return fail('كلمتا القفل غير متطابقتين.');
    try {
      setLockBusy(true);
      await enableAppLock(lockNext);
      setLockEnabled(true);
      clearLockFields();
      setLockMessage({ type: 'success', text: 'تم تفعيل قفل التطبيق. سيُطلب عند الفتح القادم.' });
    } catch (err: any) {
      fail(err?.message || 'تعذر تفعيل القفل.');
    } finally {
      setLockBusy(false);
    }
  };

  const handleChangeLock = async () => {
    const validation = validatePasscode(lockNext);
    if (validation) return fail(validation);
    if (lockNext !== lockConfirm) return fail('كلمتا القفل غير متطابقتين.');
    try {
      setLockBusy(true);
      const ok = await changeAppLock(lockCurrent, lockNext);
      if (!ok) return fail('كلمة القفل الحالية غير صحيحة.');
      clearLockFields();
      setLockMessage({ type: 'success', text: 'تم تغيير كلمة القفل.' });
    } catch (err: any) {
      fail(err?.message || 'تعذر تغيير كلمة القفل.');
    } finally {
      setLockBusy(false);
    }
  };

  const handleDisableLock = async () => {
    try {
      setLockBusy(true);
      const ok = await disableAppLock(lockCurrent);
      if (!ok) return fail('كلمة القفل الحالية غير صحيحة.');
      setLockEnabled(false);
      clearLockFields();
      setLockMessage({ type: 'success', text: 'تم تعطيل قفل التطبيق.' });
    } catch (err: any) {
      fail(err?.message || 'تعذر تعطيل القفل.');
    } finally {
      setLockBusy(false);
    }
  };

  return (
    <div className="space-y-5" dir="rtl">
      <header>
        <h1 className="text-[24px] font-black text-main">الإعدادات</h1>
        <p className="text-[11px] text-muted mt-1">إعدادات التطبيق والبيانات</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[250px_1fr] gap-5 items-start">
        {/* Category rail */}
        <aside className="bg-card border border-border-color rounded-2xl p-2 shadow-card lg:sticky lg:top-2">
          {SECTIONS.map(({ id, title, subtitle, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSection(id)}
              className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-right transition ${
                section === id ? 'bg-primary-bg text-primary' : 'text-text-sec hover:bg-hover'
              }`}
            >
              <span
                className={`p-1.5 rounded-lg ${
                  section === id ? 'bg-primary text-white' : 'bg-main-bg text-muted'
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block text-[12px] ${section === id ? 'font-black' : 'font-bold'}`}>
                  {title}
                </span>
                <span className="block text-[9.5px] text-muted mt-0.5">{subtitle}</span>
              </span>
              <ArrowLeft className={`h-3.5 w-3.5 ${section === id ? 'opacity-100' : 'opacity-0'}`} />
            </button>
          ))}
        </aside>

        {/* Panel */}
        <div className="space-y-4 min-w-0">
          {section === 'profile' && (
            <>
              <div className="bg-card border border-border-color rounded-2xl p-6 shadow-card">
                <div className="flex items-center gap-4">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-bg text-lg font-black text-primary">
                    {(profile.fullName || 'م').trim().charAt(0)}
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-base font-black text-text-main">{profile.fullName || '—'}</h2>
                    <p className="text-[11px] text-muted mt-0.5">
                      {profile.counselorGender === 'FEMALE' ? 'مرشدة تربوية' : 'مرشد تربوي'}
                    </p>
                  </div>
                  <button
                    onClick={() => onNavigate?.('SUBSCRIPTION')}
                    className="ms-auto flex items-center gap-1.5 rounded-full bg-[#FBF3DD] px-3 py-1.5 text-[10px] font-bold text-[#8A6D00]"
                  >
                    <Crown className="h-3.5 w-3.5" /> الترقية
                  </button>
                </div>

                <div className="mt-5 space-y-3">
                  {identityLocked && (
                    <div className="rounded-xl border border-border-color bg-main-bg/70 px-4 py-3 flex items-start gap-2.5">
                      <ShieldOff className="h-4 w-4 text-[#8A6D00] shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-[11px] font-bold text-text-sec leading-6">
                          {identity.reason === 'free'
                            ? 'تعديل اسم المدرسة والنوع والمحافظة والعام الدراسي متاح في النسخة الكاملة.'
                            : `يمكن التعديل مرة كل 7 أشهر — التعديل القادم بعد ${identity.daysLeft} يوماً${
                                identity.availableAt
                                  ? ` (${identity.availableAt.toLocaleDateString('ar-IQ')})`
                                  : ''
                              }.`}
                        </p>
                        {identity.reason === 'free' && (
                          <button
                            onClick={() => onNavigate?.('SUBSCRIPTION')}
                            className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-primary"
                          >
                            <Crown className="h-3.5 w-3.5" /> ترقية إلى النسخة الكاملة
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="grid sm:grid-cols-2 gap-3">
                    <label className="block">
                      <span className="block text-[10px] font-bold text-muted mb-1.5">اسم المدرسة</span>
                      <input
                        value={form.schoolName}
                        onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
                        disabled={identityLocked}
                        className={`${inputCls} disabled:opacity-60`}
                      />
                    </label>
                    <label className="block">
                      <span className="block text-[10px] font-bold text-muted mb-1.5">نوع المدرسة</span>
                      <select
                        value={form.schoolType}
                        onChange={(e) => setForm({ ...form, schoolType: e.target.value as CounselorProfile['schoolType'] })}
                        disabled={identityLocked}
                        className={`${inputCls} disabled:opacity-60`}
                      >
                        <option value="PRIMARY">ابتدائية</option>
                        <option value="MIDDLE">متوسطة</option>
                        <option value="HIGH">إعدادية</option>
                        <option value="SECONDARY">ثانوية</option>
                        <option value="KINDERGARTEN">روضة</option>
                      </select>
                    </label>
                    <label className="block">
                      <span className="block text-[10px] font-bold text-muted mb-1.5">المحافظة / المدينة</span>
                      <select
                        value={form.province}
                        onChange={(e) => setForm({ ...form, province: e.target.value })}
                        disabled={identityLocked}
                        className={`${inputCls} disabled:opacity-60`}
                      >
                        <option value="">— اختر المدينة —</option>
                        {PROVINCES.map((province) => (
                          <option key={province} value={province}>{province}</option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="block text-[10px] font-bold text-muted mb-1.5">العام الدراسي</span>
                      <select
                        value={form.academicYear}
                        onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
                        disabled={identityLocked}
                        className={`${inputCls} disabled:opacity-60`}
                      >
                        <option value="">— اختر العام —</option>
                        {form.academicYear && !ACADEMIC_YEARS.includes(form.academicYear) && (
                          <option value={form.academicYear}>{yearLabel(form.academicYear)}</option>
                        )}
                        {ACADEMIC_YEARS.map((year) => (
                          <option key={year} value={year}>{yearLabel(year)}</option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={saveProfileChanges}
                      disabled={identityLocked}
                      className="rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-white hover:bg-primary-hover disabled:opacity-50"
                    >
                      حفظ البيانات
                    </button>
                    {profileSaved && (
                      <span className="flex items-center gap-1 text-[11px] font-bold text-primary">
                        <Check className="h-3.5 w-3.5" /> تم الحفظ
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-card border border-border-color rounded-2xl p-5 shadow-card flex items-center gap-3">
                <Bell className="h-4 w-4 text-primary" />
                <p className="text-[11px] text-text-sec flex-1">
                  عدد الطلبة المسجلين: {students.length} — بيانات المرشد نفسها ثابتة بعد التسجيل.
                </p>
              </div>
            </>
          )}

          {section === 'security' && (
            <div className="bg-card border border-border-color rounded-2xl p-6 shadow-card space-y-4">
              <div className="flex items-center justify-between border-b border-divider-color pb-3">
                <h2 className="text-sm font-black text-text-main flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-primary" /> قفل التطبيق
                </h2>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                    lockEnabled ? 'bg-primary-bg text-primary' : 'bg-hover text-muted'
                  }`}
                >
                  {lockEnabled ? <ShieldCheck className="h-3.5 w-3.5" /> : <ShieldOff className="h-3.5 w-3.5" />}
                  {lockEnabled ? 'مفعّل' : 'غير مفعّل'}
                </span>
              </div>

              <p className="text-[11px] leading-relaxed text-muted">
                عند التفعيل لن يُفتح مُرشد إلا بكلمة القفل التي تحددها. يمكنك استخدام الأرقام أو الحروف، بحد أدنى 8 محارف.
              </p>

              <div className="grid md:grid-cols-3 gap-3">
                {lockEnabled && (
                  <input
                    type="password"
                    value={lockCurrent}
                    onChange={(e) => setLockCurrent(e.target.value)}
                    placeholder="كلمة القفل الحالية"
                    className={inputCls}
                  />
                )}
                <input
                  type="password"
                  value={lockNext}
                  onChange={(e) => setLockNext(e.target.value)}
                  placeholder={lockEnabled ? 'كلمة القفل الجديدة' : 'كلمة القفل'}
                  className={inputCls}
                />
                <input
                  type="password"
                  value={lockConfirm}
                  onChange={(e) => setLockConfirm(e.target.value)}
                  placeholder="تأكيد كلمة القفل"
                  className={inputCls}
                />
              </div>

              {lockMessage && (
                <div
                  className={`rounded-xl border px-3 py-2.5 text-[11px] font-bold ${
                    lockMessage.type === 'success'
                      ? 'border-primary/20 bg-primary-bg text-primary'
                      : 'border-danger/20 bg-danger-bg text-danger'
                  }`}
                >
                  {lockMessage.text}
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {lockEnabled ? (
                  <>
                    <button
                      onClick={handleChangeLock}
                      disabled={lockBusy}
                      className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-white hover:bg-primary-hover disabled:opacity-60"
                    >
                      {lockBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                      تغيير كلمة القفل
                    </button>
                    <button
                      onClick={handleDisableLock}
                      disabled={lockBusy}
                      className="flex items-center gap-2 rounded-xl border border-danger/30 bg-danger-bg px-4 py-2.5 text-xs font-bold text-danger disabled:opacity-60"
                    >
                      <ShieldOff className="h-4 w-4" /> تعطيل القفل
                    </button>
                  </>
                ) : (
                  <button
                    onClick={handleEnableLock}
                    disabled={lockBusy}
                    className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-white hover:bg-primary-hover disabled:opacity-60"
                  >
                    {lockBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                    تفعيل قفل التطبيق
                  </button>
                )}
              </div>

              <div className="border-t border-divider-color pt-4 space-y-3">
                <h3 className="text-xs font-black text-text-main">سؤال الأمان</h3>
                <p className="text-[10px] text-muted">
                  يمكنك إعداد سؤال الأمان دون تفعيل قفل التطبيق، ويُستخدم لاستعادة الوصول عند نسيان كلمة القفل.
                </p>
                <p className="text-[10px] text-muted">
                  السؤال الحالي: {getSecurityQuestion() || 'غير محدد بعد'}
                </p>
                <div className="grid md:grid-cols-2 gap-3">
                  <select
                    value={questionDraft}
                    onChange={(e) => setQuestionDraft(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">— اختر سؤالاً —</option>
                    {SECURITY_QUESTIONS.map((question) => (
                      <option key={question} value={question}>{question}</option>
                    ))}
                  </select>
                  <input
                    value={answerDraft}
                    onChange={(e) => setAnswerDraft(e.target.value)}
                    placeholder="الإجابة"
                    className={inputCls}
                  />
                </div>
                <button
                  type="button"
                  onClick={saveSecurityQuestion}
                  className="rounded-xl border border-border-color bg-main-bg px-4 py-2.5 text-xs font-bold text-text-sec hover:bg-hover"
                >
                  حفظ سؤال الأمان
                </button>
                {questionMsg && <p className="text-[10px] font-bold text-primary">{questionMsg}</p>}
              </div>
            </div>
          )}

          {section === 'appearance' && (
            <>
              <div className="bg-card border border-border-color rounded-2xl p-6 shadow-card space-y-4">
                <h2 className="text-sm font-black text-text-main flex items-center gap-2">
                  <Palette className="h-4 w-4 text-primary" /> مظهر البرنامج
                </h2>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'light' as Theme, label: 'فاتح', icon: Sun },
                    { id: 'dark' as Theme, label: 'داكن', icon: Moon },
                    { id: 'auto' as Theme, label: 'تلقائي', icon: MonitorSmartphone },
                  ].map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      onClick={() => onThemeChange(id)}
                      className={`flex items-center justify-center gap-2 rounded-xl border p-4 text-xs font-bold transition ${
                        theme === id
                          ? 'border-primary bg-primary-bg text-primary'
                          : 'border-border-color bg-card text-text-sec hover:bg-hover'
                      }`}
                    >
                      <Icon className="h-4 w-4" /> {label}
                      {theme === id && <Check className="h-3.5 w-3.5" />}
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-muted">
                  التلقائي: الوضع الداكن من 5:00 مساءً حتى 6:00 صباحاً، والفاتح بقية اليوم.
                </p>
              </div>

              <div className="bg-card border border-border-color rounded-2xl p-6 shadow-card space-y-3">
                <h2 className="text-sm font-black text-text-main flex items-center gap-2">
                  <Type className="h-4 w-4 text-primary" /> حجم الخط
                </h2>
                <p className="text-[10px] text-muted">اختر الحجم المريح للقراءة داخل البرنامج.</p>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'normal' as FontScale, label: 'عادي' },
                    { id: 'large' as FontScale, label: 'كبير' },
                    { id: 'larger' as FontScale, label: 'أكبر' },
                  ].map(({ id, label }) => (
                    <button
                      key={id}
                      onClick={() => {
                        setFontScale(id);
                        setFontScaleState(id);
                      }}
                      className={`flex items-center justify-center gap-2 rounded-xl border p-4 text-xs font-bold transition ${
                        fontScale === id
                          ? 'border-primary bg-primary-bg text-primary'
                          : 'border-border-color bg-card text-text-sec hover:bg-hover'
                      }`}
                    >
                      {label}
                      {fontScale === id && <Check className="h-3.5 w-3.5" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-card border border-border-color rounded-2xl p-6 shadow-card space-y-3">
                <h2 className="text-sm font-black text-text-main flex items-center gap-2">
                  <FolderOpen className="h-4 w-4 text-primary" /> مجلد حفظ السجلات
                </h2>
                <div className="flex items-center gap-2 rounded-xl border border-border-color bg-main-bg px-3 py-2.5">
                  <FolderOpen className="h-4 w-4 shrink-0 text-muted" />
                  <span className="truncate font-mono text-[11px] font-bold text-text-sec" title={saveFolder}>
                    {saveFolder || 'سطح المكتب \\ سجلات مرشد (الافتراضي)'}
                  </span>
                </div>
                <button
                  onClick={onPickSaveFolder}
                  className="flex items-center justify-center gap-2 rounded-xl border border-border-color px-4 py-2.5 text-xs font-bold text-text-sec hover:bg-hover"
                >
                  <FolderOpen className="h-4 w-4" /> تغيير المجلد
                </button>
              </div>
            </>
          )}

          {section === 'subscription' && (
            <SubscriptionView
              status={activationStatus}
              tier={tier}
              onRetry={() => onRetryActivation?.()}
              onSubmit={async (data) => {
                await onSubmitSubscription?.(data);
              }}
            />
          )}

          {section === 'backup' && <BackupSyncView />}

          {section === 'about' && (
            <AboutView
              onNavigate={onNavigate || (() => undefined)}
              profile={profile}
              tier={tier}
              appVersion={appVersion}
            />
          )}

          {section === 'updates' && (
            <div className="bg-card border border-border-color rounded-2xl p-6 shadow-card space-y-3">
              <h2 className="text-sm font-black text-text-main flex items-center gap-2">
                <RefreshCw className="h-4 w-4 text-primary" /> التحديثات
              </h2>
              <UpdateSettingsView />
              <p className="text-[10px] text-muted">الإصدار الحالي: v{appVersion}</p>
            </div>
          )}

          {section === 'data' && (
            <div className="bg-card border border-border-color rounded-2xl p-6 shadow-card space-y-4">
              <h2 className="text-sm font-black text-text-main flex items-center gap-2">
                <Database className="h-4 w-4 text-primary" /> استيراد السجلات
              </h2>
              <p className="text-[11px] leading-relaxed text-muted">
                ارفع ملف DOCX أو Excel لكل سجل إرشادي، ويعبئ التطبيق السجل بالبيانات المتعرّف عليها.
              </p>
              {onImportRecords && (
                <button
                  onClick={() => setShowRecordsImport(true)}
                  className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-white hover:bg-primary-hover"
                >
                  <Upload className="h-4 w-4" /> فتح نافذة الاستيراد
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {showRecordsImport && onImportRecords && (
        <RecordsImportModal
          students={students}
          onClose={() => setShowRecordsImport(false)}
          onImport={(result) => {
            onImportRecords(result);
          }}
        />
      )}
    </div>
  );
}

function Field({ label, value, icon: Icon }: { label: string; value?: string; icon?: typeof User }) {
  return (
    <div className="rounded-xl border border-border-color bg-main-bg/50 px-4 py-3">
      <p className="text-[9.5px] font-bold text-muted flex items-center gap-1.5">
        {Icon && <Icon className="h-3 w-3" />} {label}
      </p>
      <p className="text-[12px] font-bold text-text-main mt-1 truncate">{value || '—'}</p>
    </div>
  );
}
