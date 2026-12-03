/**
 * Subscription — free plan by default, upgrade to 6/12 months or lifetime.
 * Mirrors the mobile subscription flow.
 */
import { useEffect, useState, type FormEvent } from 'react';
import {
  BadgeCheck,
  Check,
  Clock,
  Coffee,
  Copy,
  Crown,
  KeyRound,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { ActivationStatusResult } from '../lib/activationManager';

interface SubscriptionViewProps {
  status: ActivationStatusResult | null;
  tier: 'free' | 'temporary' | 'lifetime';
  onRetry: () => void;
  onSubmit: (data: { fullName: string; phone: string; city: string; address: string; notes: string; plan: Plan }) => Promise<void>;
}

interface Plan {
  id: '6m' | '12m' | 'life';
  label: string;
  duration: string;
  price: number;
  requestLabel: string;
}

const PLANS: Plan[] = [
  { id: '6m', label: '6 أشهر', duration: 'صلاحية الاشتراك 6 أشهر', price: 25000, requestLabel: '6 أشهر' },
  { id: '12m', label: '12 شهراً', duration: 'صلاحية الاشتراك 12 شهراً', price: 50000, requestLabel: '12 شهراً' },
  { id: 'life', label: 'مدى الحياة', duration: 'ترخيص دائم بدون تاريخ انتهاء', price: 100000, requestLabel: 'مدى الحياة' },
];

const ACCOUNTS = [
  { label: 'ماستر كارد', number: '3269418095' },
  { label: 'الرافدين', number: '8173241582' },
];

const priceText = (price: number) => `${price.toLocaleString('en-US')} د.ع`;

const inputCls =
  'w-full h-[46px] px-4 rounded-xl border border-input-border bg-input-bg text-text-main text-sm focus:outline-none focus:border-primary';

export default function SubscriptionView({ status, tier, onRetry, onSubmit }: SubscriptionViewProps) {
  const [stage, setStage] = useState<'overview' | 'plans' | 'form'>('overview');
  const [selected, setSelected] = useState<Plan | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const pending = status?.status === 'pending';
  const expired = status?.status === 'expired' || status?.status === 'revoked';

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(null), 1500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(value);
    } catch {
      /* ignore */
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (!selected) return;
    if (fullName.trim().length < 3) return setError('يرجى إدخال الاسم الثلاثي.');
    if (phone.trim().length < 7) return setError('يرجى إدخال رقم هاتف صالح.');
    if (city.trim().length < 2) return setError('يرجى إدخال المدينة.');
    if (address.trim().length < 3) return setError('يرجى إدخال العنوان.');
    if (notes.trim().length < 2) return setError('يرجى الإجابة على السؤال أعلاه.');

    setBusy(true);
    try {
      await onSubmit({
        fullName: fullName.trim(),
        phone: phone.trim(),
        city: city.trim(),
        address: address.trim(),
        notes: notes.trim(),
        plan: selected,
      });
      setSent(true);
      setStage('overview');
    } catch (err) {
      setError((err as Error).message || 'تعذر إرسال الطلب.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <header>
        <h1 className="text-[26px] font-black text-text-main">الاشتراك</h1>
        <p className="text-xs text-muted mt-1">إدارة خطتك في مُرشد</p>
      </header>

      {/* Current plan */}
      <div className="rounded-3xl p-6 bg-gradient-to-br from-[#0F5C46] to-[#0B4A38] text-white shadow-lg">
        <p className="text-[11px] font-bold text-white/70 flex items-center gap-1.5">
          {tier === 'free' ? <KeyRound className="w-4 h-4" /> : <Crown className="w-4 h-4 text-[#FFD54F]" />}
          خطتك الحالية
        </p>
        <h2 className="text-2xl font-black mt-1.5">
          {tier === 'lifetime' ? 'النسخة الكاملة — مدى الحياة' : tier === 'temporary' ? 'النسخة الكاملة' : 'الخطة المجانية'}
        </h2>
        {tier === 'temporary' && status?.expiresAt && (
          <p className="text-xs text-white/80 mt-1">
            ينتهي في {new Date(status.expiresAt).toLocaleDateString('ar-IQ')}
          </p>
        )}
        {tier === 'free' && (
          <p className="text-xs text-white/80 mt-1.5 leading-6">
            يمكنك استخدام التطبيق مجاناً. الترقية تفتح الأغلفة والمكتبة والشهادات وتعديل بيانات المدرسة.
          </p>
        )}
      </div>

      {pending && (
        <div className="rounded-2xl border border-border-color bg-card p-4 flex items-start gap-3">
          <Clock className="w-5 h-5 text-warning shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-bold text-text-main">طلبك قيد المراجعة</p>
            <p className="text-[11px] text-muted mt-1">سيُفتح التطبيق بالنسخة الكاملة تلقائياً بعد موافقة الإدارة.</p>
            <button onClick={onRetry} className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-bold text-primary">
              <RefreshCw className="w-3.5 h-3.5" /> تحديث الحالة
            </button>
          </div>
        </div>
      )}

      {expired && (
        <div className="rounded-2xl border border-danger/30 bg-danger-bg p-4 text-xs text-danger font-bold">
          انتهى الاشتراك — يمكنك إرسال طلب جديد من الأسفل.
        </div>
      )}

      {sent && !pending && (
        <div className="rounded-2xl border border-primary/20 bg-primary-bg p-4 text-xs text-primary font-bold flex items-center gap-2">
          <Check className="w-4 h-4" /> تم إرسال الطلب، سيتم التفعيل تلقائياً بعد الموافقة.
        </div>
      )}

      {stage === 'overview' && tier === 'free' && (
        <button
          onClick={() => setStage('plans')}
          className="w-full h-[50px] rounded-xl bg-primary text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-primary-hover transition"
        >
          <Crown className="w-4 h-4" /> ترقية إلى النسخة الكاملة
        </button>
      )}

      {stage === 'overview' && (
        <div className="bg-card border border-border-color rounded-2xl p-4 shadow-card">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-[#FBF3DD] text-[#8A6D00]">
              <Coffee className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold text-text-main">ادعمني بقهوة ☕</p>
              <p className="text-[11px] text-muted mt-1">ادعم تطوير مُرشد عبر حساب ماستر كارد:</p>
              <div className="mt-2 flex items-center gap-3">
                <span dir="ltr" className="font-mono text-base font-bold text-text-main">3269418095</span>
                <button
                  onClick={() => void copy('3269418095')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border-color text-[10px] font-bold text-text-sec"
                >
                  {copied === '3269418095' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied === '3269418095' ? 'تم النسخ' : 'نسخ'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {stage !== 'overview' && (
        <div className="bg-card border border-border-color rounded-2xl p-5 shadow-card space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-divider-color">
            <Sparkles className="w-4 h-4 text-primary" />
            <h2 className="text-sm font-bold text-text-main">اختر خطة الاشتراك</h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            {PLANS.map((plan) => (
              <button
                key={plan.id}
                onClick={() => setSelected(plan)}
                className={`text-right p-4 rounded-2xl border transition ${
                  selected?.id === plan.id
                    ? 'border-primary bg-primary-bg'
                    : 'border-border-color bg-card hover:border-primary/50'
                }`}
              >
                <p className="text-sm font-bold text-text-main">{plan.label}</p>
                <p className="text-[11px] text-muted mt-0.5">{plan.duration}</p>
                <p className="text-base font-black text-primary mt-2">{priceText(plan.price)}</p>
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-border-color p-4">
            <p className="text-xs font-bold text-text-main mb-2">أرقام حسابات ماستر كارد الرافدين</p>
            {ACCOUNTS.map((account) => (
              <div key={account.number} className="flex items-center justify-between py-2 border-t border-divider-color">
                <span className="text-[10px] font-bold text-muted">{account.label}</span>
                <span dir="ltr" className="font-mono text-sm font-bold text-text-main">{account.number}</span>
                <button
                  onClick={() => void copy(account.number)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-border-color text-[10px] font-bold"
                >
                  {copied === account.number ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copied === account.number ? 'تم النسخ' : 'نسخ'}
                </button>
              </div>
            ))}
          </div>

          {stage === 'plans' ? (
            <button
              onClick={() => selected && setStage('form')}
              disabled={!selected}
              className="w-full h-[48px] rounded-xl bg-primary text-white text-sm font-bold disabled:opacity-50"
            >
              التالي
            </button>
          ) : (
            <form onSubmit={submit} className="space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="الاسم الثلاثي *" className={inputCls} />
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="رقم الهاتف *" dir="ltr" className={`${inputCls} text-right`} />
                <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="المدينة *" className={inputCls} />
                <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="العنوان *" className={inputCls} />
              </div>
              <label className="block text-[11px] font-bold text-text-sec leading-6">
                هل اسمك في تطبيق مرشد هو نفسه في تطبيق سوبر كي؟ إن لم يكن كذلك يرجى تزويدنا بالإسم الكامل كما هو في
                تطبيق سوبر كي *
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-input-border bg-input-bg text-sm text-text-main resize-none focus:outline-none focus:border-primary"
                placeholder="اكتب إجابتك هنا"
              />
              {error && <p className="text-[11px] font-bold text-danger">{error}</p>}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStage('plans')}
                  className="h-[48px] px-5 rounded-xl border border-border-color text-xs font-bold text-text-sec"
                >
                  رجوع
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="flex-1 h-[48px] rounded-xl bg-primary text-white text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                  {busy ? 'جارٍ الإرسال…' : 'إرسال طلب الاشتراك'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {tier !== 'free' && (
        <div className="rounded-2xl border border-primary/20 bg-primary-bg p-4 flex items-center gap-2 text-xs font-bold text-primary">
          <BadgeCheck className="w-4 h-4" /> كل الميزات مفتوحة لحسابك. شكراً لدعمك مُرشد.
        </div>
      )}
    </div>
  );
}
