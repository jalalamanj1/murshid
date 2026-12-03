/**
 * Library workspace — the content is on screen immediately; the segmented
 * control only filters it, it never navigates to another page.
 */
import { useState } from 'react';
import { FileText, FolderOpen } from 'lucide-react';
import RepoLibraryView from './RepoLibraryView';

const TABS = [
  { id: 'letters' as const, name: 'مخاطبات التربية', icon: FileText },
  { id: 'files' as const, name: 'الملفات والدلائل', icon: FolderOpen },
];

export default function LibraryWorkspaceView() {
  const [tab, setTab] = useState<'letters' | 'files'>('letters');

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-black text-main">المكتبة</h1>
          <p className="text-[11px] text-muted mt-1">المحتوى الرسمي — يتحدّث تلقائياً</p>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-border-color bg-card p-1 shadow-xs">
          {TABS.map(({ id, name, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex items-center gap-2 px-4 h-9 rounded-lg text-[11px] transition ${
                tab === id ? 'bg-primary text-white font-bold shadow-sm' : 'text-text-sec font-bold hover:bg-hover'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {name}
            </button>
          ))}
        </div>
      </div>

      <RepoLibraryView repoKey={tab} title="" hideTitle />
    </div>
  );
}
