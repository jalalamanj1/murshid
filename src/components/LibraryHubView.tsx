/**
 * Library hub — mirrors the mobile library tab.
 */
import { ChevronLeft, FileText, FolderOpen, Library } from 'lucide-react';
import type { ActiveModule } from '../types';

interface LibraryHubViewProps {
  onNavigate: (module: ActiveModule) => void;
}

export default function LibraryHubView({ onNavigate }: LibraryHubViewProps) {
  const cards = [
    {
      id: 'DRIVE_LETTERS' as ActiveModule,
      title: 'مخاطبات التربية',
      subtitle: 'المخاطبات الرسمية والكتب الموجهة للمرشد',
      icon: FileText,
    },
    {
      id: 'DRIVE_FILES' as ActiveModule,
      title: 'الملفات والدلائل',
      subtitle: 'المستندات والصور والملفات المساندة',
      icon: FolderOpen,
    },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <header className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-primary-bg text-primary flex items-center justify-center">
          <Library className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-[26px] font-black text-text-main">المكتبة</h1>
          <p className="text-xs text-muted mt-1">المحتوى الرسمي المتاح داخل التطبيق</p>
        </div>
      </header>

      <div className="space-y-3">
        {cards.map(({ id, title, subtitle, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => onNavigate(id)}
            className="w-full text-right bg-card border border-border-color rounded-2xl p-5 flex items-center gap-4 hover:bg-hover transition shadow-card"
          >
            <div className="w-12 h-12 rounded-2xl bg-primary-bg text-primary flex items-center justify-center shrink-0">
              <Icon className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-[15px] font-bold text-text-main">{title}</h3>
              <p className="text-[11px] text-muted mt-0.5">{subtitle}</p>
            </div>
            <ChevronLeft className="w-4 h-4 text-muted shrink-0" />
          </button>
        ))}
      </div>
    </div>
  );
}
