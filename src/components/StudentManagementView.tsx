/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search, Plus, Trash2, Edit, FileText, Users, Upload, ChevronLeft,
  ArrowUpDown, Eye, UserPlus, AlertCircle, CheckCircle, X, Filter,
  Download, FileSpreadsheet, MapPin, ArrowRight, Sparkles
} from 'lucide-react';
import { Student, CounselorProfile, CounselingRecord } from '../types';
import { GetGradesFromProfile, normalizeClassGrade, normalizeExcelDate, splitClassGrade } from '../lib/gradeService';
import { normalizeHeader } from '../lib/excelImporter';
import { academicYear, toLatinDigits } from '../lib/format';

// Helper: display birthDate — if it's an Excel serial number string, convert it
function displayDate(val: string): string {
  if (!val) return '';
  const converted = normalizeExcelDate(val);
  return toLatinDigits(converted !== val ? converted : val);
}
import ImportWizard from './ImportWizard';
import { STUDENT_FORM_FIELDS, STUDENT_FIELD_KEYS } from '../lib/studentFormFields';

interface StudentManagementViewProps {
  students: Student[];
  records: CounselingRecord[];
  profile: CounselorProfile;
  onAddStudent: (student: Student) => void;
  onImportStudents?: (students: Student[]) => void;
  onUpdateStudent: (student: Student) => void;
  onDeleteStudent: (id: string) => void;
  onDeleteStudents?: (ids: string[], deleteRelatedRecords?: boolean) => void;
  getStudentRelatedCount?: (ids: string[]) => number;
  onOpenRecords?: () => void;
  initialAction?: 'add' | null;
  onClearInitialAction?: () => void;
}

type SortField = 'fullName' | 'classGrade' | 'birthDate' | 'createdAt';
type SortDir = 'asc' | 'desc';

export default function StudentManagementView({
  students, records, profile, onAddStudent, onImportStudents, onUpdateStudent, onDeleteStudent, onDeleteStudents, getStudentRelatedCount, onOpenRecords,
  initialAction,
  onClearInitialAction,
}: StudentManagementViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('fullName');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [filterGrade, setFilterGrade] = useState('');
  const [filterSection, setFilterSection] = useState('');
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [importNotice, setImportNotice] = useState('');
  const [deleteRequest, setDeleteRequest] = useState<{ ids: string[]; label: string } | null>(null);
  const [deleteRelated, setDeleteRelated] = useState(false);
  const PAGE_SIZE = 25;

  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [viewingStudent, setViewingStudent] = useState<Student | null>(null);
  const [printStudent, setPrintStudent] = useState<Student | null>(null);
  const [showImportWizard, setShowImportWizard] = useState(false);

  useEffect(() => {
    if (initialAction !== 'add') return;
    setEditingStudent(null);
    setShowAddDialog(true);
    onClearInitialAction?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialAction]);

  const [formName, setFormName] = useState('');
  const [formGrade, setFormGrade] = useState('');
  const [formSection, setFormSection] = useState('');
  const [formCustomFields, setFormCustomFields] = useState<Record<string, string>>({});
  const [formBirthDate, setFormBirthDate] = useState('');
  const [formNationalId, setFormNationalId] = useState('');
  const [formSiblingOrder, setFormSiblingOrder] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formFatherName, setFormFatherName] = useState('');
  const [formFatherAlive, setFormFatherAlive] = useState('');
  const [formFatherEducation, setFormFatherEducation] = useState('');
  const [formFatherJob, setFormFatherJob] = useState('');
  const [formFatherPhone, setFormFatherPhone] = useState('');
  const [formFatherDeathInfo, setFormFatherDeathInfo] = useState('');
  const [formMotherName, setFormMotherName] = useState('');
  const [formMotherAlive, setFormMotherAlive] = useState('');
  const [formMotherEducation, setFormMotherEducation] = useState('');
  const [formMotherJob, setFormMotherJob] = useState('');
  const [formMotherPhone, setFormMotherPhone] = useState('');
  const [formMotherDeathInfo, setFormMotherDeathInfo] = useState('');
  const [formLivesWith, setFormLivesWith] = useState('');
  const [formAltPhone, setFormAltPhone] = useState('');
  const [formHousingType, setFormHousingType] = useState('');
  const [formIsEmployed, setFormIsEmployed] = useState('');
  const [formEmploymentDetails, setFormEmploymentDetails] = useState('');
  const [formChronicDisease, setFormChronicDisease] = useState('');
  const [formDiseaseDetails, setFormDiseaseDetails] = useState('');
  const [formSeesSpecialist, setFormSeesSpecialist] = useState('');
  const [formSpecialistDetails, setFormSpecialistDetails] = useState('');
  const [formMentalState, setFormMentalState] = useState('');
  const [formAcademicDelay, setFormAcademicDelay] = useState('');
  const [formTalents, setFormTalents] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (printStudent) {
      const timer = setTimeout(() => { window.print(); setPrintStudent(null); }, 150);
      return () => clearTimeout(timer);
    }
  }, [printStudent]);

  const filteredStudents = useMemo(() => {
    let result = [...students];
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(s =>
        s.fullName.toLowerCase().includes(term) ||
        (s.fatherName && s.fatherName.toLowerCase().includes(term)) ||
        (s.nationalId && s.nationalId.toLowerCase().includes(term)) ||
        (s.fatherPhone && s.fatherPhone.includes(term)) ||
        (s.motherPhone && s.motherPhone.includes(term)) ||
        (s.altPhone && s.altPhone.includes(term)) ||
        s.classGrade.toLowerCase().includes(term)
      );
    }
    if (filterGrade) result = result.filter(s => s.classGrade === filterGrade);
    if (filterSection) result = result.filter(s => (s.section || '') === filterSection);
    result.sort((a, b) => {
      const aVal = (a[sortField] || '').toString();
      const bVal = (b[sortField] || '').toString();
      const cmp = aVal.localeCompare(bVal, 'ar');
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return result;
  }, [students, searchTerm, sortField, sortDir, filterGrade, filterSection]);

  const sectionOptions = useMemo(
    () => Array.from(new Set(students.map(s => (s.section || '').trim()).filter(Boolean))).sort(),
    [students]
  );

  const pageCount = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageStudents = filteredStudents.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, filterGrade, filterSection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
  };

  // Keep the selection valid when students are imported, edited or deleted.
  useEffect(() => {
    setSelectedIds(prev => prev.filter(id => students.some(student => student.id === id)));
  }, [students]);

  const toggleSelected = (id: string) => {
    setSelectedIds(prev => (prev.includes(id) ? prev.filter(value => value !== id) : [...prev, id]));
  };

  const allFilteredSelected =
    filteredStudents.length > 0 && filteredStudents.every(student => selectedIds.includes(student.id));

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredStudents.map(student => student.id));
    }
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    setDeleteRelated(false);
    setDeleteRequest({
      ids: [...selectedIds],
      label: `${toLatinDigits(selectedIds.length)} طالباً/طالبة`,
    });
  };

  const confirmDelete = () => {
    if (!deleteRequest) return;
    if (onDeleteStudents) onDeleteStudents(deleteRequest.ids, deleteRelated);
    else deleteRequest.ids.forEach(id => onDeleteStudent(id));
    const removed = new Set(deleteRequest.ids);
    setSelectedIds(prev => prev.filter(id => !removed.has(id)));
    setDeleteRequest(null);
    setDeleteRelated(false);
  };

  const resetForm = () => {
    setFormName(''); setFormGrade(''); setFormSection(''); setFormCustomFields({}); setFormBirthDate(''); setFormNationalId('');
    setFormSiblingOrder(''); setFormAddress(''); setFormFatherName(''); setFormFatherAlive('');
    setFormFatherEducation(''); setFormFatherJob(''); setFormFatherPhone(''); setFormFatherDeathInfo('');
    setFormMotherName(''); setFormMotherAlive(''); setFormMotherEducation(''); setFormMotherJob('');
    setFormMotherPhone(''); setFormMotherDeathInfo(''); setFormLivesWith(''); setFormAltPhone('');
    setFormHousingType(''); setFormIsEmployed(''); setFormEmploymentDetails(''); setFormChronicDisease('');
    setFormDiseaseDetails(''); setFormSeesSpecialist(''); setFormSpecialistDetails(''); setFormMentalState('');
    setFormAcademicDelay(''); setFormTalents('');
  };

  const handleStartEdit = (student: Student) => {
    setEditingStudent(student);
    setFormName(student.fullName);
    const split = splitClassGrade(student.classGrade);
    setFormGrade(student.section ? student.classGrade : split.grade);
    setFormSection(student.section || split.section);
    setFormCustomFields({ ...(student.customFields || {}) });
    setFormBirthDate(student.birthDate);
    setFormNationalId(student.nationalId); setFormSiblingOrder(student.siblingOrder); setFormAddress(student.address);
    setFormFatherName(student.fatherName); setFormFatherAlive(student.fatherAlive);
    setFormFatherEducation(student.fatherEducation); setFormFatherJob(student.fatherJob);
    setFormFatherPhone(student.fatherPhone); setFormFatherDeathInfo(student.fatherDeathInfo);
    setFormMotherName(student.motherName); setFormMotherAlive(student.motherAlive);
    setFormMotherEducation(student.motherEducation); setFormMotherJob(student.motherJob);
    setFormMotherPhone(student.motherPhone); setFormMotherDeathInfo(student.motherDeathInfo);
    setFormLivesWith(student.livesWith); setFormAltPhone(student.altPhone); setFormHousingType(student.housingType);
    setFormIsEmployed(student.isEmployed); setFormEmploymentDetails(student.employmentDetails);
    setFormChronicDisease(student.chronicDisease); setFormDiseaseDetails(student.diseaseDetails);
    setFormSeesSpecialist(student.seesSpecialist); setFormSpecialistDetails(student.specialistDetails);
    setFormMentalState(student.mentalState); setFormAcademicDelay(student.academicDelay); setFormTalents(student.talents);
    setShowAddDialog(true);
  };

  const handleViewStudent = async (student: Student) => {
    setViewingStudent(student);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formGrade.trim()) { alert('الرجاء ملء الحقول الأساسية: الاسم، الصف.'); return; }
    const studentData: Student = {
      id: editingStudent?.id || 'std_' + Date.now(),
      createdAt: editingStudent?.createdAt || new Date().toISOString(),
      fullName: formName.trim(),
      classGrade: formGrade.trim(),
      section: formSection.trim() || undefined,
      customFields: Object.keys(formCustomFields).length > 0 ? formCustomFields : undefined,
      birthDate: formBirthDate,
      nationalId: formNationalId,
      siblingOrder: formSiblingOrder,
      address: formAddress,
      fatherName: formFatherName,
      fatherAlive: formFatherAlive,
      fatherEducation: formFatherEducation,
      fatherJob: formFatherJob,
      fatherPhone: formFatherPhone,
      fatherDeathInfo: formFatherDeathInfo,
      motherName: formMotherName,
      motherAlive: formMotherAlive,
      motherEducation: formMotherEducation,
      motherJob: formMotherJob,
      motherPhone: formMotherPhone,
      motherDeathInfo: formMotherDeathInfo,
      livesWith: formLivesWith,
      altPhone: formAltPhone,
      housingType: formHousingType,
      isEmployed: formIsEmployed,
      employmentDetails: formEmploymentDetails,
      chronicDisease: formChronicDisease,
      diseaseDetails: formDiseaseDetails,
      seesSpecialist: formSeesSpecialist,
      specialistDetails: formSpecialistDetails,
      mentalState: formMentalState,
      academicDelay: formAcademicDelay,
      talents: formTalents,
    };
    if (!editingStudent) {
      const key = identityOf(studentData);
      if (students.some(s => identityOf(s) === key)) {
        alert('هذا الطالب مسجل مسبقاً بنفس الاسم والصف والشعبة وتاريخ الميلاد.');
        return;
      }
    }
    if (editingStudent) onUpdateStudent(studentData);
    else onAddStudent(studentData);
    resetForm(); setEditingStudent(null); setShowAddDialog(false);
  };

  const getStudentRecordCount = (studentId: string) => records.filter(r => r.studentId === studentId).length;

  const identityOf = (s: Student) =>
    [s.fullName, s.classGrade, s.section || '', s.birthDate || '']
      .map(normalizeHeader)
      .join('|');

  const handleImportStudents = (items: Student[]) => {
    // Imported sheets may carry the section inside the class column ("7A" or
    // "الأول المتوسط - الشعبة أ"); split it into the two stored fields.
    const normalized = items.map(s => {
      if (s.section) return s;
      const parts = splitClassGrade(s.classGrade);
      return { ...s, classGrade: parts.grade, section: parts.section || undefined };
    });

    // Skip students that already exist or repeat inside the same file.
    const seen = new Set(students.map(identityOf));
    const fresh: Student[] = [];
    for (const student of normalized) {
      const key = identityOf(student);
      if (seen.has(key)) continue;
      seen.add(key);
      fresh.push(student);
    }

    const skipped = normalized.length - fresh.length;
    setImportNotice(
      skipped > 0
        ? `تم استيراد ${toLatinDigits(fresh.length)} طالباً وتجاهل ${toLatinDigits(skipped)} سجلاً مكرراً.`
        : `تم استيراد ${toLatinDigits(fresh.length)} طالباً.`
    );

    if (fresh.length === 0) return;
    if (onImportStudents) onImportStudents(fresh);
    else fresh.forEach(s => onAddStudent(s));
  };

  const handleExportStudentData = async (student: Student) => {
    try {
      const XLSX = await import('xlsx');
      const thinBorder = { top: { style: 'thin' }, bottom: { style: 'thin' }, left: { style: 'thin' }, right: { style: 'thin' } };
      const studentData: Record<string, string> = {
        'اسم الطالب الرباعي واللقب': student.fullName,
        'الصف': student.classGrade,
        'تاريخ الميلاد': student.birthDate,
        'رقم البطاقة الموحدة/الجنسية': student.nationalId || '',
        'ترتيب التلميذ بين إخوانه وأخواته': student.siblingOrder || '',
        'العنوان': student.address,
        'اسم الأب الثلاثي': student.fatherName || '',
        'هل الأب على قيد الحياة': student.fatherAlive || '',
        'التحصيل الدراسي للأب': student.fatherEducation || '',
        'مهنة الأب ومكان العمل': student.fatherJob || '',
        'رقم هاتف الأب': student.fatherPhone || '',
        'سنة وسبب وفاة الأب': student.fatherDeathInfo || '',
        'اسم الأم الثلاثي': student.motherName || '',
        'هل الأم على قيد الحياة': student.motherAlive || '',
        'التحصيل الدراسي للأم': student.motherEducation || '',
        'مهنة الأم ومكان العمل': student.motherJob || '',
        'رقم هاتف الأم': student.motherPhone || '',
        'سنة وسبب وفاة الأم': student.motherDeathInfo || '',
        'يعيش الطالب مع': student.livesWith || '',
        'رقم الهاتف البديل': student.altPhone || '',
        'نوع السكن': student.housingType || '',
        'هل الطالب يعمل': student.isEmployed || '',
        'نوع العمل ومكانه': student.employmentDetails || '',
        'هل يعاني من مرض مزمن': student.chronicDisease || '',
        'ما هو المرض ومنذ متى': student.diseaseDetails || '',
        'هل يراجع طبيب اختصاص': student.seesSpecialist || '',
        'اسم الطبيب واختصاصه': student.specialistDetails || '',
        'الحالة النفسية/الجسدية': student.mentalState || '',
        'سنوات الرسوب أو التأخير': student.academicDelay || '',
        'المواهب': student.talents || '',
      };
      const headers = Object.keys(studentData);
      const values = Object.values(studentData);
      const wsData = [headers, values];
      const studentSheet = XLSX.utils.aoa_to_sheet(wsData);
      studentSheet['!cols'] = [{ wch: 30 }, { wch: 40 }];
      for (let c = 0; c < headers.length; c++) {
        const ref = XLSX.utils.encode_cell({ r: 0, c });
        if (studentSheet[ref]) studentSheet[ref].s = { font: { bold: true, color: { rgb: 'FFFFFF' }, sz: 11 }, fill: { fgColor: { rgb: '1E40AF' } }, alignment: { horizontal: 'right', vertical: 'center', wrapText: true }, border: thinBorder };
      }
      for (let c = 0; c < values.length; c++) {
        const ref = XLSX.utils.encode_cell({ r: 1, c });
        if (studentSheet[ref]) studentSheet[ref].s = { font: { sz: 10 }, alignment: { horizontal: 'right', vertical: 'center', wrapText: true }, border: thinBorder };
      }
      studentSheet['!rows'] = [{ hpt: 30 }, { hpt: 25 }];
      const studentRecords = records.filter(r => r.studentId === student.id);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, studentSheet, 'بيانات الطالب');
      if (studentRecords.length > 0) {
        const recordRows = studentRecords.map((r, i) => ({ 'ت': i + 1, 'العنوان': r.title, 'التاريخ': r.date, 'النوع': r.recordType, 'الوصف': r.description || '' }));
        const recHeaders = Object.keys(recordRows[0]);
        const recData = [recHeaders, ...recordRows.map(r => recHeaders.map(h => (r as any)[h] || ''))];
        const recordsSheet = XLSX.utils.aoa_to_sheet(recData);
        recordsSheet['!cols'] = recHeaders.map(() => ({ wch: 20 }));
        for (let c = 0; c < recHeaders.length; c++) {
          const ref = XLSX.utils.encode_cell({ r: 0, c });
          if (recordsSheet[ref]) recordsSheet[ref].s = { font: { bold: true, color: { rgb: 'FFFFFF' }, sz: 11 }, fill: { fgColor: { rgb: '059669' } }, alignment: { horizontal: 'center', vertical: 'center', wrapText: true }, border: thinBorder };
        }
        XLSX.utils.book_append_sheet(wb, recordsSheet, 'السجلات');
      }
      XLSX.writeFile(wb, `student-${student.fullName}.xlsx`);
    } catch (err: any) { alert('فشل التصدير: ' + (err.message || '')); }
  };

  const handleExportExcel = async () => {
    try {
      const XLSX = await import('xlsx');
      const baseHeaders: string[] = ['الاسم الكامل', 'الصف', 'تاريخ الميلاد', 'رقم البطاقة', 'ترتيب الطالب', 'العنوان',
        'اسم الأب', 'الأب على قيد الحياة', 'تحصيل الأب', 'مهنة الأب', 'هاتف الأب', 'وفاة الأب',
        'اسم الأم', 'الأم على قيد الحياة', 'تحصيل الأم', 'مهنة الأم', 'هاتف الأم', 'وفاة الأم',
        'يعيش مع', 'هاتف بديل', 'نوع السكن', 'يعمل', 'نوع العمل', 'مرض مزمن', 'تفاصيل المرض',
        'طبيب اختصاص', 'اسم الطبيب', 'الحالة النفسية', 'التأخير الدراسي', 'المواهب'];
      // Extra columns that arrived from imported sheets keep their original headers.
      const extraHeaders = Array.from(
        new Set<string>(filteredStudents.flatMap(s => Object.keys(s.customFields ?? {})))
      );
      const headers: string[] = [...baseHeaders, ...extraHeaders];
      const rows: Record<string, string>[] = filteredStudents.map(s => ({
        'الاسم الكامل': s.fullName, 'الصف': s.classGrade, 'تاريخ الميلاد': s.birthDate,
        'رقم البطاقة': s.nationalId || '', 'ترتيب الطالب': s.siblingOrder || '', 'العنوان': s.address,
        'اسم الأب': s.fatherName || '', 'الأب على قيد الحياة': s.fatherAlive || '',
        'تحصيل الأب': s.fatherEducation || '', 'مهنة الأب': s.fatherJob || '',
        'هاتف الأب': s.fatherPhone || '', 'وفاة الأب': s.fatherDeathInfo || '',
        'اسم الأم': s.motherName || '', 'الأم على قيد الحياة': s.motherAlive || '',
        'تحصيل الأم': s.motherEducation || '', 'مهنة الأم': s.motherJob || '',
        'هاتف الأم': s.motherPhone || '', 'وفاة الأم': s.motherDeathInfo || '',
        'يعيش مع': s.livesWith || '', 'هاتف بديل': s.altPhone || '', 'نوع السكن': s.housingType || '',
        'يعمل': s.isEmployed || '', 'نوع العمل': s.employmentDetails || '',
        'مرض مزمن': s.chronicDisease || '', 'تفاصيل المرض': s.diseaseDetails || '',
        'طبيب اختصاص': s.seesSpecialist || '', 'اسم الطبيب': s.specialistDetails || '',
        'الحالة النفسية': s.mentalState || '', 'التأخير الدراسي': s.academicDelay || '',
        'المواهب': s.talents || '',
        ...(s.customFields || {}),
      }) as Record<string, string>);
      const ws: Record<string, unknown> = {};
      const thinBorder = { top: { style: 'thin' as const }, bottom: { style: 'thin' as const }, left: { style: 'thin' as const }, right: { style: 'thin' as const } };
      const headerStyle = { font: { bold: true, color: { rgb: 'FFFFFF' }, sz: 11 }, fill: { fgColor: { rgb: '2D8CFF' } }, alignment: { horizontal: 'center' as const, vertical: 'center' as const, wrapText: false }, border: thinBorder };
      const cellStyle = { alignment: { vertical: 'center' as const, wrapText: false }, border: thinBorder };
      const colWidths: number[] = headers.map(() => 8);
      headers.forEach((h, ci) => {
        const ref = XLSX.utils.encode_cell({ r: 0, c: ci }); ws[ref] = { v: h, t: 's', s: headerStyle };
        colWidths[ci] = Math.max(colWidths[ci], Math.min(Math.max(h.length * 1.8, 12), 40));
      });
      rows.forEach((row, ri) => {
        headers.forEach((h, ci) => {
          const val = row[h] || ''; const ref = XLSX.utils.encode_cell({ r: ri + 1, c: ci });
          ws[ref] = { v: val, t: 's', s: cellStyle }; colWidths[ci] = Math.max(colWidths[ci], Math.min(val.length * 1.5, 50));
        });
      });
      ws['!ref'] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: rows.length, c: headers.length - 1 } });
      ws['!cols'] = colWidths.map(w => ({ wch: Math.ceil(w) }));
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'الطلاب');
      XLSX.writeFile(wb, 'قائمة_الطلاب_' + new Date().toISOString().split('T')[0] + '.xlsx');
    } catch { alert('حدث خطأ أثناء التصدير.'); }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="card bg-white dark:bg-[#1e293b] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Users className="w-5 h-5 text-office-blue" />
            <span>إدارة شؤون الطلاب</span>
            <span className="text-[10px] bg-blue-50 dark:bg-blue-950/40 text-office-blue dark:text-blue-400 border border-blue-100 dark:border-blue-900/40 px-2.5 py-0.5 rounded-full font-bold">{toLatinDigits(students.length)} طالب</span>
          </h3>
          <p className="text-[11px] text-slate-400 dark:text-slate-400">إضافة وتعديل وحذف وطباعة واستيراد وتصدير ملفات الطلاب.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <input type="file" ref={fileInputRef} className="hidden" />
          <button onClick={() => setShowImportWizard(true)} className="bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/40 text-xs font-black py-2 px-3 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"><FileSpreadsheet className="w-4 h-4" />استيراد من Excel</button>
          <button onClick={handleExportExcel} disabled={filteredStudents.length === 0} className="bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/20 text-office-blue dark:text-blue-400 border border-blue-200 dark:border-blue-900/40 text-xs font-black py-2 px-3 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40"><Download className="w-4 h-4" />تصدير إلى Excel</button>
          <button onClick={() => { resetForm(); setEditingStudent(null); setShowAddDialog(true); }} className="bg-office-blue hover:bg-office-hover text-white text-xs font-black py-2 px-4 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"><UserPlus className="w-4 h-4" />تسجيل طالب جديد</button>
        </div>
      </div>

      {importNotice && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-border-color bg-primary-bg px-4 py-2.5">
          <p className="text-[11px] font-bold text-main">{importNotice}</p>
          <button
            type="button"
            onClick={() => setImportNotice('')}
            className="text-[10px] font-bold text-muted hover:text-main"
          >
            إخفاء
          </button>
        </div>
      )}

      <div className="card bg-white dark:bg-[#1e293b] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 min-w-[280px]">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input type="text" placeholder="بحث بالاسم، رقم البطاقة، الهاتف أو الصف..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg pr-10 pl-3 py-2 text-xs outline-none focus:ring-1 focus:ring-office-blue" />
          </div>
          <select value={filterGrade} onChange={e => setFilterGrade(e.target.value)}
            className="filter-select bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-xs outline-none">
            <option value="">جميع الصفوف</option>
            {GetGradesFromProfile(profile).map(g => <option key={g} value={g}>{g}</option>)}
          </select>
          <select value={filterSection} onChange={e => setFilterSection(e.target.value)}
            className="filter-select bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-xs outline-none">
            <option value="">جميع الشعب</option>
            {sectionOptions.map(section => <option key={section} value={section}>شعبة {section}</option>)}
          </select>
        </div>
      </div>

      {selectedIds.length > 0 && (
        <div className="flex flex-col gap-2 rounded-xl border border-primary-border bg-primary-bg px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] font-black text-main">
            تم تحديد {toLatinDigits(selectedIds.length)} من الطلبة
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleBulkDelete}
              className="flex items-center gap-1.5 rounded-lg bg-danger px-3 py-1.5 text-[11px] font-bold text-white transition-opacity hover:opacity-90"
            >
              <Trash2 className="h-3.5 w-3.5" />
              حذف المحدد
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="rounded-lg border border-border-color bg-card px-3 py-1.5 text-[11px] font-bold text-sec transition-colors hover:bg-hover"
            >
              إلغاء التحديد
            </button>
          </div>
        </div>
      )}

      <div className="card bg-white dark:bg-[#1e293b] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50 dark:bg-[#0f172a] text-slate-500 dark:text-slate-400 font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-2 w-9">
                  <input
                    type="checkbox"
                    checked={allFilteredSelected}
                    onChange={toggleSelectAll}
                    aria-label="تحديد كل الطلبة"
                    className="h-3.5 w-3.5 accent-[var(--primary)] cursor-pointer"
                  />
                </th>
                <th className="p-3 cursor-pointer hover:text-office-blue transition-colors" onClick={() => handleSort('fullName')}><span className="flex items-center gap-1">اسم الطالب<ArrowUpDown className="w-3 h-3" /></span></th>
                <th className="p-3 cursor-pointer hover:text-office-blue transition-colors" onClick={() => handleSort('classGrade')}><span className="flex items-center gap-1">الصف<ArrowUpDown className="w-3 h-3" /></span></th>
                <th className="p-3 cursor-pointer hover:text-office-blue transition-colors" onClick={() => handleSort('birthDate')}><span className="flex items-center gap-1">تاريخ الميلاد<ArrowUpDown className="w-3 h-3" /></span></th>
                <th className="p-3">السجلات</th>
                <th className="p-3 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredStudents.length === 0 ? (

                <tr><td colSpan={6} className="p-12 text-center">
                  <Users className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                  <p className="text-xs font-bold text-slate-400 dark:text-slate-500">{searchTerm || filterGrade ? 'لا توجد نتائج' : 'لا يوجد طالب مسجل'}</p>
                </td></tr>
              ) : pageStudents.map(student => (
                <tr key={student.id} className="hover:bg-blue-50/20 dark:hover:bg-blue-950/10 transition-colors">
                  <td className="p-2 text-center">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(student.id)}
                      onChange={() => toggleSelected(student.id)}
                      aria-label={`تحديد ${student.fullName}`}
                      className="h-3.5 w-3.5 accent-[var(--primary)] cursor-pointer"
                    />
                  </td>
                  <td className="p-3">
                    <div className="space-y-0.5">
                      <span className="font-bold text-slate-900 dark:text-slate-100 block">{student.fullName}</span>
                      {student.fatherName && <span className="text-[10px] text-slate-400 dark:text-slate-500 block">أب: {student.fatherName}</span>}
                    </div>
                  </td>
                  <td className="p-3 text-slate-600 dark:text-slate-300">
                    {student.classGrade}
                    {student.section ? <span className="text-[10px] text-slate-400"> · شعبة {student.section}</span> : null}
                  </td>
                    <td className="p-3 font-mono text-slate-500 dark:text-slate-400">{displayDate(student.birthDate)}</td>
                  <td className="p-3 text-center"><span className="px-2 py-0.5 text-[10px] bg-blue-50 dark:bg-blue-950/40 text-office-blue dark:text-blue-400 rounded-md font-mono font-black border border-blue-100 dark:border-blue-900/40">{toLatinDigits(getStudentRecordCount(student.id))}</span></td>
                  <td className="p-3">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => handleViewStudent(student)} className="p-1.5 text-slate-400 hover:text-office-blue dark:hover:text-blue-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors" title="عرض الملف"><Eye className="w-4 h-4" /></button>
                      <button onClick={() => handleStartEdit(student)} className="p-1.5 text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors" title="تعديل"><Edit className="w-4 h-4" /></button>
                      <button onClick={() => handleExportStudentData(student)} className="p-1.5 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors" title="تصدير"><Download className="w-4 h-4" /></button>
                      <button onClick={() => { setDeleteRelated(false); setDeleteRequest({ ids: [student.id], label: student.fullName }); }} className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50/50 dark:hover:bg-rose-950/20 cursor-pointer transition-colors" title="حذف"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredStudents.length > 0 && (
          <div className="flex flex-col gap-2 border-t border-slate-200 dark:border-slate-800 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">
              عرض {toLatinDigits((currentPage - 1) * PAGE_SIZE + 1)}–
              {toLatinDigits(Math.min(currentPage * PAGE_SIZE, filteredStudents.length))} من{' '}
              {toLatinDigits(filteredStudents.length)}
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1 text-[10.5px] font-bold text-slate-600 dark:text-slate-300 disabled:opacity-40"
              >
                السابق
              </button>
              <span className="px-2 text-[10.5px] font-bold text-slate-500 dark:text-slate-400">
                {toLatinDigits(currentPage)} / {toLatinDigits(pageCount)}
              </span>
              <button
                type="button"
                onClick={() => setPage(Math.min(pageCount, currentPage + 1))}
                disabled={currentPage === pageCount}
                className="rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1 text-[10.5px] font-bold text-slate-600 dark:text-slate-300 disabled:opacity-40"
              >
                التالي
              </button>
            </div>
          </div>
        )}
      </div>

      {deleteRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-border-color bg-card shadow-2xl">
            <div className="border-b border-divider-color px-5 py-4">
              <h3 className="text-sm font-black text-main">تأكيد الحذف</h3>
              <p className="mt-1 text-[11px] leading-relaxed text-sec">
                سيتم حذف {deleteRequest.label} من قائمة الطلبة. لا يمكن التراجع عن هذه العملية.
              </p>
            </div>
            <div className="space-y-3 px-5 py-4">
              {(() => {
                const related = getStudentRelatedCount ? getStudentRelatedCount(deleteRequest.ids) : 0;
                if (related === 0) {
                  return <p className="text-[10.5px] text-muted">لا توجد سجلات إرشادية مرتبطة بهذا الطالب.</p>;
                }
                return (
                  <label className="flex items-start gap-2.5 rounded-xl border border-border-color bg-card-elevated px-3 py-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={deleteRelated}
                      onChange={(event) => setDeleteRelated(event.target.checked)}
                      className="mt-0.5 h-3.5 w-3.5 accent-[var(--primary)] cursor-pointer"
                    />
                    <span className="text-[10.5px] leading-relaxed text-main">
                      <span className="font-bold">حذف سجلاته الإرشادية أيضاً ({toLatinDigits(related)})</span>
                      <span className="mt-0.5 block text-muted">
                        إذا تركت هذا الخيار فارغاً، ستبقى السجلات محفوظة كسجل تاريخي مع اسم الطالب.
                      </span>
                    </span>
                  </label>
                );
              })()}
            </div>
            <div className="flex items-center justify-end gap-2 border-t border-divider-color px-5 py-3">
              <button
                type="button"
                onClick={() => { setDeleteRequest(null); setDeleteRelated(false); }}
                className="btn-secondary !px-4 !py-2 !text-[11px]"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="btn-danger !px-4 !py-2 !text-[11px]"
              >
                حذف
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddDialog && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto animate-fade-in">
            <div className="sticky top-0 bg-white dark:bg-[#1e293b] border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex justify-between items-center z-10">
              <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 flex items-center gap-2"><UserPlus className="w-5 h-5 text-office-blue" />{editingStudent ? 'تعديل بيانات الطالب' : 'تسجيل طالب جديد في النظام'}</h3>
              <button onClick={() => { setShowAddDialog(false); setEditingStudent(null); resetForm(); }} className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition-colors cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 dark:text-slate-400 block">إسم الطالب الرباعي واللقب: *</label><input type="text" required value={formName} onChange={e => setFormName(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-xs outline-none focus:ring-1 focus:ring-office-blue" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 block">المرحلة / الصف: *</label>
                  <select required value={formGrade} onChange={e => setFormGrade(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-xs outline-none focus:ring-1 focus:ring-office-blue">
                    <option value="">اختر الصف</option>
                    {GetGradesFromProfile(profile).map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 block">الشعبة:</label>
                  <select value={formSection} onChange={e => setFormSection(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-xs outline-none focus:ring-1 focus:ring-office-blue">
                    <option value="">بدون شعبة</option>
                    {['أ', 'ب', 'ج'].map(s => <option key={s} value={s}>الشعبة {s}</option>)}
                  </select>
                </div>
              </div>
              <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 dark:text-slate-400 block">تاريخ الميلاد:</label><input type="date" value={formBirthDate} onChange={e => setFormBirthDate(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-xs outline-none" /></div>
              <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 dark:text-slate-400 block">رقم البطاقة الموحدة / الجنسية:</label><input type="text" value={formNationalId} onChange={e => setFormNationalId(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-xs outline-none focus:ring-1 focus:ring-office-blue" /></div>
              <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 dark:text-slate-400 block">ترتيب التلميذ بين إخوانه وأخواته:</label><input type="text" value={formSiblingOrder} onChange={e => setFormSiblingOrder(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-xs outline-none focus:ring-1 focus:ring-office-blue" /></div>
              <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 dark:text-slate-400 block">العنوان:</label><input type="text" value={formAddress} onChange={e => setFormAddress(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-xs outline-none focus:ring-1 focus:ring-office-blue" /></div>

              <h4 className="text-[10px] font-black text-amber-600 dark:text-amber-400 pt-2 border-t border-slate-100 dark:border-slate-800">معلومات الأب</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 block">إسم الأب الثلاثي:</label><input type="text" value={formFatherName} onChange={e => setFormFatherName(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-office-blue" /></div>
                <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 block">هل الأب على قيد الحياة؟</label><select value={formFatherAlive} onChange={e => setFormFatherAlive(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none"><option value="">اختر</option><option value="نعم">نعم</option><option value="لا">لا</option></select></div>
                <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 block">التحصيل الدراسي للأب:</label><input type="text" value={formFatherEducation} onChange={e => setFormFatherEducation(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-office-blue" /></div>
                <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 block">المهنة ومكان العمل:</label><input type="text" value={formFatherJob} onChange={e => setFormFatherJob(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-office-blue" /></div>
                <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 block">رقم هاتف الأب:</label><input type="text" value={formFatherPhone} onChange={e => setFormFatherPhone(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-office-blue" /></div>
                <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 block">سنة الوفاة و السبب؟:</label><input type="text" value={formFatherDeathInfo} onChange={e => setFormFatherDeathInfo(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-office-blue" /></div>
              </div>

              <h4 className="text-[10px] font-black text-amber-600 dark:text-amber-400 pt-2 border-t border-slate-100 dark:border-slate-800">معلومات الأم</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 block">إسم الأم الثلاثي:</label><input type="text" value={formMotherName} onChange={e => setFormMotherName(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-office-blue" /></div>
                <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 block">هل الأم على قيد الحياة؟</label><select value={formMotherAlive} onChange={e => setFormMotherAlive(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none"><option value="">اختر</option><option value="نعم">نعم</option><option value="لا">لا</option></select></div>
                <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 block">التحصيل الدراسي للأم:</label><input type="text" value={formMotherEducation} onChange={e => setFormMotherEducation(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-office-blue" /></div>
                <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 block">المهنة ومكان العمل:</label><input type="text" value={formMotherJob} onChange={e => setFormMotherJob(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-office-blue" /></div>
                <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 block">رقم هاتف الأم:</label><input type="text" value={formMotherPhone} onChange={e => setFormMotherPhone(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-office-blue" /></div>
                <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 block">سنة الوفاة والسبب؟:</label><input type="text" value={formMotherDeathInfo} onChange={e => setFormMotherDeathInfo(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-office-blue" /></div>
              </div>

              <h4 className="text-[10px] font-black text-amber-600 dark:text-amber-400 pt-2 border-t border-slate-100 dark:border-slate-800">المعيشة والسكن</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 block">يعيش الطالب مع:</label><input type="text" value={formLivesWith} onChange={e => setFormLivesWith(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-office-blue" /></div>
                <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 block">إذا كان الطالب يعيش مع أحد آخر غير والديه يرجى إضافة رقم الهاتف:</label><input type="text" value={formAltPhone} onChange={e => setFormAltPhone(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-office-blue" /></div>
                <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 block">نوع السكن:</label><input type="text" value={formHousingType} onChange={e => setFormHousingType(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-office-blue" /></div>
              </div>

              <h4 className="text-[10px] font-black text-amber-600 dark:text-amber-400 pt-2 border-t border-slate-100 dark:border-slate-800">العمل والصحة</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 block">هل الطالب يعمل؟</label><select value={formIsEmployed} onChange={e => setFormIsEmployed(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none"><option value="">اختر</option><option value="نعم">نعم</option><option value="لا">لا</option></select></div>
                <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 block">نوع العمل ومكانه؟:</label><input type="text" value={formEmploymentDetails} onChange={e => setFormEmploymentDetails(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-office-blue" /></div>
                <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 block">هل يعاني الطالب من مرض مزمن؟</label><select value={formChronicDisease} onChange={e => setFormChronicDisease(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none"><option value="">اختر</option><option value="نعم">نعم</option><option value="لا">لا</option></select></div>
                <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 block">ما هو المرض ومنذ متى؟:</label><input type="text" value={formDiseaseDetails} onChange={e => setFormDiseaseDetails(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-office-blue" /></div>
                <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 block">هل يراجع الطالب طبيب إختصاص؟</label><select value={formSeesSpecialist} onChange={e => setFormSeesSpecialist(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none"><option value="">اختر</option><option value="نعم">نعم</option><option value="لا">لا</option></select></div>
                <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 block">إسم الطبيب وإختصاصه الدقيق:</label><input type="text" value={formSpecialistDetails} onChange={e => setFormSpecialistDetails(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-office-blue" /></div>
              </div>

              <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 dark:text-slate-400 block">ما الحالة النفسية / الجسدية التي يعاني منها الطالب؟ مثال (انطواء - انعزال - ضعف في السمع - ضعف في النظر) إن وجدت:</label><input type="text" value={formMentalState} onChange={e => setFormMentalState(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-xs outline-none focus:ring-1 focus:ring-office-blue" /></div>
              <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 dark:text-slate-400 block">هل توجد سنوات رسوب أو تأخير في الدراسة؟ يرجى ذكرها مع السبب إن وجدت:</label><input type="text" value={formAcademicDelay} onChange={e => setFormAcademicDelay(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-xs outline-none focus:ring-1 focus:ring-office-blue" /></div>
              <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 dark:text-slate-400 block">هل يملك الطالب مواهب؟ يرجى ذكرها:</label><input type="text" value={formTalents} onChange={e => setFormTalents(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-xs outline-none focus:ring-1 focus:ring-office-blue" /></div>

              {Object.keys(formCustomFields).length > 0 && (
                <div className="space-y-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0f172a]/40 p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-black text-slate-500 dark:text-slate-400">
                      أقسام إضافية مستوردة من Excel
                    </p>
                    <span className="text-[9px] text-slate-400">يمكن تعديل قيمها أو حذفها</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {Object.entries(formCustomFields).map(([label, value]) => (
                      <div key={label} className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 truncate" title={label}>
                            {label}
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              setFormCustomFields(prev => {
                                const next = { ...prev };
                                delete next[label];
                                return next;
                              })
                            }
                            className="text-slate-300 hover:text-rose-500 cursor-pointer"
                            title="حذف هذا القسم"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={value}
                          onChange={(event) =>
                            setFormCustomFields(prev => ({ ...prev, [label]: event.target.value }))
                          }
                          className="w-full bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-office-blue"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => { setShowAddDialog(false); setEditingStudent(null); resetForm(); }} className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer">إلغاء</button>
                <button type="submit" className="bg-office-blue hover:bg-office-hover text-white font-black px-6 py-2 rounded-lg text-xs transition-colors cursor-pointer shadow-sm">{editingStudent ? 'تحديث وحفظ التعديلات' : 'حفظ الطالب في النظام'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewingStudent && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-fade-in">
            <div className="sticky top-0 bg-white dark:bg-[#1e293b] border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex justify-between items-center z-10">
              <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 flex items-center gap-2"><Eye className="w-5 h-5 text-office-blue" />الملف الشخصي للطالب</h3>
              <button onClick={() => setViewingStudent(null)} className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition-colors cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-6 space-y-5">
              <div className="text-center space-y-2">
                <div className="w-16 h-16 bg-office-blue/10 dark:bg-blue-950/30 rounded-full flex items-center justify-center mx-auto border-2 border-office-blue/20">
                  <span className="text-xl font-black text-office-blue dark:text-blue-400">{viewingStudent.fullName.charAt(0)}</span>
                </div>
                <h2 className="text-base font-black text-slate-900 dark:text-slate-100">{viewingStudent.fullName}</h2>
                <div className="flex justify-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 text-[10px] bg-blue-50 dark:bg-blue-950/40 text-office-blue dark:text-blue-400 rounded-full font-bold border border-blue-100 dark:border-blue-900/40">
                    {viewingStudent.classGrade}
                    {viewingStudent.section ? ` · شعبة ${viewingStudent.section}` : ''}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-50 dark:bg-[#0f172a] rounded-xl p-4 border border-slate-200 dark:border-slate-800 space-y-3">
                  <h4 className="text-[11px] font-black text-office-blue dark:text-blue-400 border-b border-slate-200 dark:border-slate-800 pb-1.5">المعلومات الشخصية</h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between"><span className="font-bold text-slate-500">تاريخ الميلاد:</span><span className="font-bold text-slate-800 font-mono">{displayDate(viewingStudent.birthDate) || '—'}</span></div>
                    <div className="flex justify-between"><span className="font-bold text-slate-500">رقم البطاقة:</span><span className="font-bold text-slate-800">{viewingStudent.nationalId || '—'}</span></div>
                    <div className="flex justify-between"><span className="font-bold text-slate-500">ترتيب الطالب:</span><span className="font-bold text-slate-800">{viewingStudent.siblingOrder || '—'}</span></div>
                    <div className="flex justify-between"><span className="font-bold text-slate-500">العنوان:</span><span className="font-bold text-slate-800">{viewingStudent.address || '—'}</span></div>
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-[#0f172a] rounded-xl p-4 border border-slate-200 dark:border-slate-800 space-y-3">
                  <h4 className="text-[11px] font-black text-office-blue dark:text-blue-400 border-b border-slate-200 dark:border-slate-800 pb-1.5">معلومات الأب</h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between"><span className="font-bold text-slate-500">اسم الأب:</span><span className="font-bold text-slate-800">{viewingStudent.fatherName || '—'}</span></div>
                    <div className="flex justify-between"><span className="font-bold text-slate-500">على قيد الحياة:</span><span className="font-bold text-slate-800">{viewingStudent.fatherAlive || '—'}</span></div>
                    <div className="flex justify-between"><span className="font-bold text-slate-500">التحصيل الدراسي:</span><span className="font-bold text-slate-800">{viewingStudent.fatherEducation || '—'}</span></div>
                    <div className="flex justify-between"><span className="font-bold text-slate-500">المهنة:</span><span className="font-bold text-slate-800">{viewingStudent.fatherJob || '—'}</span></div>
                    <div className="flex justify-between"><span className="font-bold text-slate-500">هاتف:</span><span className="font-bold text-slate-800 font-mono" dir="ltr">{viewingStudent.fatherPhone || '—'}</span></div>
                    <div className="flex justify-between"><span className="font-bold text-slate-500">الوفاة:</span><span className="font-bold text-slate-800">{viewingStudent.fatherDeathInfo || '—'}</span></div>
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-[#0f172a] rounded-xl p-4 border border-slate-200 dark:border-slate-800 space-y-3">
                  <h4 className="text-[11px] font-black text-office-blue dark:text-blue-400 border-b border-slate-200 dark:border-slate-800 pb-1.5">معلومات الأم</h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between"><span className="font-bold text-slate-500">اسم الأم:</span><span className="font-bold text-slate-800">{viewingStudent.motherName || '—'}</span></div>
                    <div className="flex justify-between"><span className="font-bold text-slate-500">على قيد الحياة:</span><span className="font-bold text-slate-800">{viewingStudent.motherAlive || '—'}</span></div>
                    <div className="flex justify-between"><span className="font-bold text-slate-500">التحصيل الدراسي:</span><span className="font-bold text-slate-800">{viewingStudent.motherEducation || '—'}</span></div>
                    <div className="flex justify-between"><span className="font-bold text-slate-500">المهنة:</span><span className="font-bold text-slate-800">{viewingStudent.motherJob || '—'}</span></div>
                    <div className="flex justify-between"><span className="font-bold text-slate-500">هاتف:</span><span className="font-bold text-slate-800 font-mono" dir="ltr">{viewingStudent.motherPhone || '—'}</span></div>
                    <div className="flex justify-between"><span className="font-bold text-slate-500">الوفاة:</span><span className="font-bold text-slate-800">{viewingStudent.motherDeathInfo || '—'}</span></div>
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-[#0f172a] rounded-xl p-4 border border-slate-200 dark:border-slate-800 space-y-3">
                  <h4 className="text-[11px] font-black text-office-blue dark:text-blue-400 border-b border-slate-200 dark:border-slate-800 pb-1.5">المعيشة والسكن</h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between"><span className="font-bold text-slate-500">يعيش مع:</span><span className="font-bold text-slate-800">{viewingStudent.livesWith || '—'}</span></div>
                    <div className="flex justify-between"><span className="font-bold text-slate-500">هاتف بديل:</span><span className="font-bold text-slate-800 font-mono" dir="ltr">{viewingStudent.altPhone || '—'}</span></div>
                    <div className="flex justify-between"><span className="font-bold text-slate-500">نوع السكن:</span><span className="font-bold text-slate-800">{viewingStudent.housingType || '—'}</span></div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-[#0f172a] rounded-xl p-4 border border-slate-200 dark:border-slate-800 space-y-3">
                <h4 className="text-[11px] font-black text-office-blue dark:text-blue-400 border-b border-slate-200 dark:border-slate-800 pb-1.5">العمل والصحة والمواهب</h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex justify-between"><span className="font-bold text-slate-500">يعمل:</span><span className="font-bold text-slate-800">{viewingStudent.isEmployed || '—'}</span></div>
                  <div className="flex justify-between"><span className="font-bold text-slate-500">نوع العمل:</span><span className="font-bold text-slate-800">{viewingStudent.employmentDetails || '—'}</span></div>
                  <div className="flex justify-between"><span className="font-bold text-slate-500">مرض مزمن:</span><span className="font-bold text-slate-800">{viewingStudent.chronicDisease || '—'}</span></div>
                  <div className="flex justify-between"><span className="font-bold text-slate-500">تفاصيل المرض:</span><span className="font-bold text-slate-800">{viewingStudent.diseaseDetails || '—'}</span></div>
                  <div className="flex justify-between"><span className="font-bold text-slate-500">طبيب اختصاص:</span><span className="font-bold text-slate-800">{viewingStudent.seesSpecialist || '—'}</span></div>
                  <div className="flex justify-between"><span className="font-bold text-slate-500">اسم الطبيب:</span><span className="font-bold text-slate-800">{viewingStudent.specialistDetails || '—'}</span></div>
                  <div className="flex justify-between col-span-2"><span className="font-bold text-slate-500">الحالة النفسية/الجسدية:</span><span className="font-bold text-slate-800">{viewingStudent.mentalState || '—'}</span></div>
                  <div className="flex justify-between col-span-2"><span className="font-bold text-slate-500">التأخير الدراسي:</span><span className="font-bold text-slate-800">{viewingStudent.academicDelay || '—'}</span></div>
                  <div className="flex justify-between col-span-2"><span className="font-bold text-slate-500">المواهب:</span><span className="font-bold text-slate-800">{viewingStudent.talents || '—'}</span></div>
                </div>
              </div>

              {viewingStudent.customFields && Object.keys(viewingStudent.customFields).length > 0 && (
                <div className="bg-slate-50 dark:bg-[#0f172a] rounded-xl p-4 border border-slate-200 dark:border-slate-800 space-y-3">
                  <h4 className="text-[11px] font-black text-office-blue dark:text-blue-400 border-b border-slate-200 dark:border-slate-800 pb-1.5">أقسام إضافية من ملف Excel</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-xs">
                    {Object.entries(viewingStudent.customFields).map(([label, value]) => (
                      <div key={label} className="flex justify-between gap-3">
                        <span className="font-bold text-slate-500 shrink-0">{label}:</span>
                        <span className="font-bold text-slate-800 text-end break-words">{value || '—'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-blue-50/50 dark:bg-blue-950/10 rounded-xl p-4 border border-blue-200 dark:border-blue-900/30 flex justify-between items-center">
                <p className="text-xs font-black text-blue-800 dark:text-blue-300">السجلات الإرشادية: {toLatinDigits(getStudentRecordCount(viewingStudent.id))} سجلات</p>
                {onOpenRecords && <button onClick={() => { setViewingStudent(null); onOpenRecords(); }} className="bg-office-blue hover:bg-office-hover text-white text-[11px] font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1">فتح السجلات<ChevronLeft className="w-3.5 h-3.5" /></button>}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => { setViewingStudent(null); handleStartEdit(viewingStudent); }} className="bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-900/40 font-bold px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer flex items-center gap-1.5"><Edit className="w-3.5 h-3.5" />تعديل</button>
                <button onClick={() => handleExportStudentData(viewingStudent)} className="bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/40 font-bold px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer flex items-center gap-1.5"><Download className="w-3.5 h-3.5" />تصدير السجلات</button>
                <button onClick={() => setViewingStudent(null)} className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer">إغلاق</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showImportWizard && (
        <ImportWizard<Student>
          formFields={STUDENT_FORM_FIELDS}
          fieldKeys={STUDENT_FIELD_KEYS}
          factory={() => ({
            id: 'std_import_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
            fullName: '', classGrade: '', birthDate: '', nationalId: '', siblingOrder: '',
            address: '', fatherName: '', fatherAlive: '', fatherEducation: '', fatherJob: '',
            fatherPhone: '', fatherDeathInfo: '', motherName: '', motherAlive: '',
            motherEducation: '', motherJob: '', motherPhone: '', motherDeathInfo: '',
            livesWith: '', altPhone: '', housingType: '', isEmployed: '', employmentDetails: '',
            chronicDisease: '', diseaseDetails: '', seesSpecialist: '', specialistDetails: '',
            mentalState: '', academicDelay: '', talents: '', createdAt: new Date().toISOString()
          })}
          transforms={{ classGrade: normalizeClassGrade, birthDate: normalizeExcelDate }}
          extraFieldsKey="customFields"
          keepUnmapped
          onImport={handleImportStudents}
          onClose={() => setShowImportWizard(false)}
        />
      )}
    </div>
  );
}
