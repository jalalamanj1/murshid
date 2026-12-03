/**
 * Certificates — pick a design, fill the form, one page per student.
 */
import { useMemo, useRef, useState } from 'react';
import {
  Award,
  Check,
  FileSpreadsheet,
  Loader2,
  Printer,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { loadProfile, loadStudents } from '../lib/storage';
import {
  CERTIFICATE_DESIGNS,
  renderCertificatesPdf,
  type CertificateDesign,
} from '../lib/certificates';

const inputCls =
  'w-full h-[46px] px-4 rounded-xl border border-input-border bg-input-bg text-text-main text-sm focus:outline-none focus:border-primary';

const splitNames = (value: string) =>
  value
    .split(/[\n,،;]+/)
    .map((name) => name.trim())
    .filter(Boolean);

export default function CertificatesView() {
  const profile = useMemo(() => loadProfile(), []);
  const allStudents = useMemo(() => loadStudents(), []);
  const [design, setDesign] = useState<CertificateDesign | null>(null);
  const [principalName, setPrincipalName] = useState('');
  const [principalTitle, setPrincipalTitle] = useState('مدير المدرسة');
  const [className, setClassName] = useState('');
  const [monthlyExams, setMonthlyExams] = useState('');
  const [namesText, setNamesText] = useState('');
  const [imported, setImported] = useState<string[]>([]);
  const [classOpen, setClassOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [savedPath, setSavedPath] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  const counselorTitle = profile.counselorGender === 'FEMALE' ? 'المرشدة التربوية' : 'المرشد التربوي';
  const academicYear = (() => {
    const parts = (profile.academicYear || '').split('-');
    return parts.length === 2 ? [...parts].reverse().join('-') : profile.academicYear || '';
  })();

  const students = useMemo(() => {
    const seen = new Set<string>();
    return [...imported, ...splitNames(namesText)].filter((name) => {
      if (seen.has(name)) return false;
      seen.add(name);
      return true;
    });
  }, [imported, namesText]);

  const classes = useMemo(() => {
    const map = new Map<string, number>();
    for (const student of allStudents) {
      if (!student.classGrade) continue;
      const label = student.section ? `${student.classGrade} — ${student.section}` : student.classGrade;
      map.set(label, (map.get(label) || 0) + 1);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0], 'ar'));
  }, [allStudents]);

  const importClass = (label: string) => {
    const names = allStudents
      .filter((student) => {
        const studentLabel = student.section ? `${student.classGrade} — ${student.section}` : student.classGrade;
        return studentLabel === label;
      })
      .map((student) => (student.fullName || '').trim())
      .filter(Boolean);
    setImported((prev) => [...prev, ...names]);
    setClassName(label);
    setClassOpen(false);
    setMessage(`تم استيراد ${names.length} طالباً من ${label}`);
  };

  const importExcel = async (file: File) => {
    try {
      const XLSX = await import('xlsx');
      const workbook = XLSX.read(await file.arrayBuffer());
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1 });
      const names = rows
        .map((row) => String(Array.isArray(row) ? row[0] ?? '' : '').trim())
        .filter((name) => name && !/^(ال)?اسم|^name$/i.test(name));
      if (!names.length) {
        setMessage('لم أجد أسماء طلبة في الملف');
        return;
      }
      setImported(names);
      setMessage(`تم استيراد ${names.length} اسماً من الملف`);
    } catch {
      setMessage('تعذر قراءة ملف Excel');
    }
  };

  const generate = async () => {
    if (!design) return setMessage('اختر التصميم أولاً');
    if (!principalName.trim()) return setMessage('اكتب اسم مدير المدرسة');
    if (!className.trim()) return setMessage('اكتب الصف');
    if (!monthlyExams.trim()) return setMessage('اكتب الامتحان الشهري');
    if (!students.length) return setMessage('أضف أسماء الطلبة');

    setBusy(true);
    setMessage('');
    setSavedPath(null);
    try {
      const pdf = await renderCertificatesPdf(
        design,
        {
          academic_year: academicYear,
          class: className.trim(),
          monthly_exams: monthlyExams.trim(),
          counselor_name: profile.fullName || '',
          principal_name: principalName.trim(),
          principal_title: principalTitle,
          title: counselorTitle,
        },
        students
      );
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(pdf);
      });
      const safeClass = className.trim().replace(/[\\/:*?"<>|]/g, ' ');
      const result = await (window as any).electronAPI?.saveFile?.(
        `شهادات - ${safeClass || 'مرشد'}.pdf`,
        base64
      );
      if (result?.ok) {
        setSavedPath(result.filePath);
        setMessage(`تم إنشاء ${students.length} شهادة وحفظها بنجاح.`);
      } else {
        setMessage(result?.error || 'تعذر حفظ الملف');
      }
    } catch (err) {
      console.error(err);
      setMessage('تعذر إنشاء الشهادات');
    } finally {
      setBusy(false);
    }
  };

  const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <header className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-primary-bg text-primary flex items-center justify-center">
          <Award className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-[26px] font-black text-text-main">الشهادات</h1>
          <p className="text-xs text-muted mt-1">شهادات تقدير — صفحة لكل طالب</p>
        </div>
      </header>

      {/* Design */}
      <div className="grid md:grid-cols-2 gap-3">
        {CERTIFICATE_DESIGNS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setDesign(item)}
            className={`text-right bg-card rounded-2xl border overflow-hidden transition ${
              design?.id === item.id ? 'border-primary ring-2 ring-primary/20' : 'border-border-color hover:border-primary/50'
            }`}
          >
            <img src={`${base}${item.image}`} alt={item.name} className="w-full object-cover" />
            <div className="px-4 py-3 flex items-center justify-between">
              <span className="text-xs font-bold text-text-main">{item.name}</span>
              {design?.id === item.id ? (
                <span className="text-[10px] font-bold text-primary flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> مختار
                </span>
              ) : (
                <span className="text-[10px] font-bold text-muted">اختيار</span>
              )}
            </div>
          </button>
        ))}
      </div>

      {/* Form */}
      <div className="bg-card border border-border-color rounded-2xl p-5 shadow-card space-y-3">
        <h2 className="text-sm font-bold text-text-main pb-2 border-b border-divider-color">بيانات الشهادة</h2>
        <div className="grid md:grid-cols-2 gap-3">
          <input value={principalName} onChange={(e) => setPrincipalName(e.target.value)} placeholder="اسم مدير المدرسة *" className={inputCls} />
          <select value={principalTitle} onChange={(e) => setPrincipalTitle(e.target.value)} className={inputCls}>
            <option value="مدير المدرسة">مدير المدرسة</option>
            <option value="مديرة المدرسة">مديرة المدرسة</option>
          </select>
          <input value={className} onChange={(e) => setClassName(e.target.value)} placeholder="الصف *" className={inputCls} />
          <input value={monthlyExams} onChange={(e) => setMonthlyExams(e.target.value)} placeholder="الامتحان الشهري *" className={inputCls} />
        </div>
      </div>

      {/* Students */}
      <div className="bg-card border border-border-color rounded-2xl p-5 shadow-card space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-text-main flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" /> أسماء الطلبة
          </h2>
          <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-primary-bg text-primary">
            {students.length} طالب
          </span>
        </div>
        <textarea
          value={namesText}
          onChange={(e) => setNamesText(e.target.value)}
          rows={5}
          placeholder={'اكتب اسماً في كل سطر\nأحمد علي حسن\nمريم كاظم جواد'}
          className="w-full px-4 py-3 rounded-xl border border-input-border bg-input-bg text-sm text-text-main resize-none leading-7 focus:outline-none focus:border-primary"
        />
        <div className="grid grid-cols-3 gap-2">
          <button type="button" onClick={() => fileInput.current?.click()} className="h-[46px] rounded-xl border border-border-color bg-hover text-[10px] font-bold text-text-sec flex items-center justify-center gap-1.5">
            <FileSpreadsheet className="w-4 h-4 text-[#2E7D32]" /> من ملف
          </button>
          <button type="button" onClick={() => setClassOpen((v) => !v)} className="h-[46px] rounded-xl border border-border-color bg-hover text-[10px] font-bold text-text-sec flex items-center justify-center gap-1.5">
            <Users className="w-4 h-4 text-primary" /> اختيار صف
          </button>
          <button type="button" onClick={() => { setImported([]); setNamesText(''); }} className="h-[46px] rounded-xl border border-border-color text-[10px] font-bold text-danger flex items-center justify-center gap-1.5">
            <X className="w-4 h-4" /> مسح
          </button>
        </div>
        {classOpen && (
          <div className="rounded-xl border border-border-color divide-y divide-divider-color max-h-56 overflow-y-auto">
            {classes.length === 0 ? (
              <p className="text-xs text-muted text-center py-6">لا توجد صفوف محفوظة بعد.</p>
            ) : (
              classes.map(([label, count]) => (
                <button key={label} type="button" onClick={() => importClass(label)} className="w-full flex items-center justify-between px-4 py-3 text-right hover:bg-hover transition">
                  <span className="text-xs text-text-main">{label}</span>
                  <span className="text-[10px] font-bold text-primary">{count} طالب</span>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {message && <p className="text-xs font-bold text-primary">{message}</p>}

      <div className="flex gap-3">
        <button
          onClick={generate}
          disabled={busy}
          className="flex-1 h-[52px] rounded-xl bg-primary text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-primary-hover transition disabled:opacity-60"
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {busy ? 'جارٍ إنشاء الشهادات…' : `إنشاء ${students.length || ''} شهادة`}
        </button>
        {savedPath && (
          <button
            onClick={() => (window as any).electronAPI?.openExternal?.(`file:///${savedPath.replace(/\\/g, '/')}`)}
            className="h-[52px] px-5 rounded-xl border border-border-color text-xs font-bold text-text-sec flex items-center gap-2"
          >
            <Printer className="w-4 h-4" /> فتح الملف
          </button>
        )}
      </div>

      <input
        ref={fileInput}
        type="file"
        accept=".xlsx,.xls,.csv"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void importExcel(file);
          event.target.value = '';
        }}
      />
    </div>
  );
}
