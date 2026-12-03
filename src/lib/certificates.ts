/**
 * Certificate generation.
 *
 * A design keeps the template's artwork (landscape A4) and every line of the
 * document exactly where Word puts it — static wording and {{placeholders}}
 * alike. Each student is drawn on a full page and the pages are assembled into
 * one PDF, so the export matches the Word certificate completely.
 */

export interface CertificateLine {
  /** Line text; may contain {{placeholders}}. */
  text: string;
  /** Horizontal centre, in PostScript points. */
  cx: number;
  /** Baseline measured from the bottom of the page. */
  by: number;
  size: number;
  bold?: boolean;
}

export interface CertificateDesign {
  id: string;
  name: string;
  /** Path under public/ (BASE_URL is added at render time). */
  image: string;
  width: number;
  height: number;
  lines: CertificateLine[];
}

export const CERTIFICATE_DESIGNS: CertificateDesign[] = [
  {
    id: 'design-1',
    name: 'شهادة تقدير — إطار ذهبي',
    image: 'certificates/design-1.jpg',
    width: 841.92,
    height: 595.32,
    lines: [
      { text: 'نقدّم شهادة الشكر والتقدير للطالبـ/ة', cx: 421.1, by: 256.7, size: 18 },
      { text: '{{student_name}}', cx: 421.0, by: 222.7, size: 22, bold: true },
      {
        text: 'في الصف ({{class}}) للعام الدراسي ({{academic_year}})',
        cx: 421.05,
        by: 189.5,
        size: 18,
      },
      {
        text: 'تثمينا منا لجهودهـ/ا المباركة في التفوق في إمتحانات {{monthly_exams}}',
        cx: 421.15,
        by: 164.3,
        size: 18,
      },
      {
        text: 'وحصولهـ/ا على أعلى الدرجات، ندعو الله لهـ/ا بالتوفيق والنجاح الدائم.',
        cx: 420.85,
        by: 133.5,
        size: 18,
      },
      { text: '{{principal_name}}', cx: 284.7, by: 82.6, size: 14, bold: true },
      { text: '{{principal_title}}', cx: 283.2, by: 60.9, size: 14 },
      { text: '{{counselor_name}}', cx: 559.9, by: 82.0, size: 14, bold: true },
      { text: '{{title}}', cx: 560.25, by: 60.4, size: 14 },
    ],
  },
];

export type CertificateValues = {
  student_name: string;
  class: string;
  academic_year: string;
  monthly_exams: string;
  counselor_name: string;
  principal_name: string;
  principal_title: string;
  title: string;
};

const CERT_FONT = '"Cairo", "Arial", "Noto Naskh Arabic", sans-serif';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('تعذر تحميل تصميم الشهادة.'));
    image.src = src;
  });
}

function fillLine(text: string, values: CertificateValues): string {
  let out = text;
  for (const [key, value] of Object.entries(values)) {
    out = out.split(`{{${key}}}`).join(value || '');
  }
  return out;
}

/** Draw one certificate page and return its canvas. */
export async function renderCertificatePage(
  design: CertificateDesign,
  values: CertificateValues,
  background: HTMLImageElement,
  scale = 2.2
): Promise<HTMLCanvasElement> {
  const width = Math.round(design.width * scale);
  const height = Math.round(design.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('تعذر تجهيز الشهادة.');

  ctx.drawImage(background, 0, 0, width, height);
  ctx.fillStyle = '#3b1f1f';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.direction = 'rtl';

  for (const line of design.lines) {
    const text = fillLine(line.text, values).trim();
    if (!text) continue;
    ctx.font = `${line.bold ? '700 ' : '400 '}${line.size * scale}px ${CERT_FONT}`;
    ctx.fillText(text, line.cx * scale, (design.height - line.by) * scale);
  }

  return canvas;
}

/** Build a multi-page PDF: one certificate per student. */
export async function renderCertificatesPdf(
  design: CertificateDesign,
  common: Omit<CertificateValues, 'student_name'>,
  studentNames: string[]
): Promise<Blob> {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
  const background = await loadImage(`${base}${design.image}`);
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true });

  for (let index = 0; index < studentNames.length; index += 1) {
    const canvas = await renderCertificatePage(
      design,
      { ...common, student_name: studentNames[index] },
      background
    );
    if (index > 0) pdf.addPage();
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, 297, 210, undefined, 'FAST');
    canvas.width = 0;
    canvas.height = 0;
    await new Promise((resolve) => window.setTimeout(resolve, 0));
  }

  return pdf.output('blob');
}
