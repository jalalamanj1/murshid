/**
 * Shared upgrade screen for premium-only sections.
 */
import { Crown, Lock } from 'lucide-react';

interface PremiumLockViewProps {
  title: string;
  description: string;
  onUpgrade: () => void;
}

export default function PremiumLockView({ title, description, onUpgrade }: PremiumLockViewProps) {
  return (
    <div className="max-w-lg mx-auto mt-10">
      <div className="bg-card border border-border-color rounded-3xl p-8 text-center shadow-card">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-primary-bg text-primary flex items-center justify-center">
          <Lock className="w-8 h-8" />
        </div>
        <h2 className="text-lg font-black text-text-main mt-4">{title}</h2>
        <p className="text-xs text-muted leading-6 mt-2">{description}</p>
        <button
          type="button"
          onClick={onUpgrade}
          className="mt-5 w-full h-[48px] rounded-xl bg-primary text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-primary-hover transition"
        >
          <Crown className="w-4 h-4" />
          ترقية إلى النسخة الكاملة
        </button>
      </div>
    </div>
  );
}
