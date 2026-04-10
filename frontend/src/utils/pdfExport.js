import jsPDF from 'jspdf';
import 'jspdf-autotable';

const BRAND = [24, 109, 131];
const DARK = [10, 13, 18];
const GREEN = [34, 197, 94];
const YELLOW = [234, 179, 8];
const RED = [239, 68, 68];
const GREY = [100, 116, 139];

function statusColor(status) {
  if (status === 'pass') return GREEN;
  if (status === 'warning') return YELLOW;
  return RED;
}

export function exportToPDF(result) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const { url, scannedAt, tests, scoring, suggestions, summary } = result;

  // ─── Header ────────────────────────────────────────────────────────
  doc.setFillColor(...DARK);
  doc.rect(0, 0, 210, 40, 'F');
  doc.setFillColor(...BRAND);
  doc.rect(0, 0, 5, 40, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Strategic Website', 12, 14);
  doc.setTextColor(...[141, 213, 188]);
  doc.text('Funnel Test Report', 12, 22);

  doc.setTextColor(180, 180, 180);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`URL: ${url}`, 12, 30);
  doc.text(`Scanned: ${new Date(scannedAt).toLocaleString()}`, 12, 35);

  // Score badge
  const grade = scoring.grade;
  const gradeColor = grade === 'A' ? GREEN : grade === 'B' ? [34, 150, 100] : grade === 'C' ? YELLOW : grade === 'D' ? [234, 120, 8] : RED;
  doc.setFillColor(...gradeColor);
  doc.roundedRect(160, 8, 38, 24, 3, 3, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text(`${scoring.score}`, 166, 22);
  doc.setFontSize(10);
  doc.text(`Grade ${grade}`, 166, 29);

  // ─── Summary Boxes ─────────────────────────────────────────────────
  let y = 48;
  const boxes = [
    { label: 'Passed', value: summary.passed, color: GREEN },
    { label: 'Warnings', value: summary.warnings, color: YELLOW },
    { label: 'Errors', value: summary.errors, color: RED },
    { label: 'Total Tests', value: summary.total, color: GREY },
  ];
  boxes.forEach((b, i) => {
    const x = 12 + i * 48;
    doc.setFillColor(20, 30, 42);
    doc.roundedRect(x, y, 44, 18, 2, 2, 'F');
    doc.setTextColor(...b.color);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(String(b.value), x + 6, y + 11);
    doc.setTextColor(160, 160, 160);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(b.label, x + 6, y + 16);
  });

  // ─── Test Results Table ────────────────────────────────────────────
  y = 74;
  doc.setTextColor(...BRAND);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Test Results', 12, y);

  const tableRows = tests.map(t => [
    t.name,
    t.category.toUpperCase(),
    t.status.toUpperCase(),
    t.details,
  ]);

  doc.autoTable({
    startY: y + 4,
    head: [['Test Name', 'Category', 'Status', 'Details']],
    body: tableRows,
    theme: 'grid',
    headStyles: { fillColor: BRAND, textColor: 255, fontStyle: 'bold', fontSize: 8 },
    bodyStyles: { fontSize: 7.5, textColor: [220, 220, 220], fillColor: [15, 22, 34] },
    alternateRowStyles: { fillColor: [18, 27, 42] },
    columnStyles: {
      0: { cellWidth: 55 },
      1: { cellWidth: 22 },
      2: { cellWidth: 18 },
      3: { cellWidth: 'auto' },
    },
    didParseCell: (data) => {
      if (data.column.index === 2 && data.section === 'body') {
        const v = data.cell.raw;
        data.cell.styles.textColor = v === 'PASS' ? GREEN : v === 'WARNING' ? YELLOW : RED;
        data.cell.styles.fontStyle = 'bold';
      }
    },
    margin: { left: 12, right: 12 },
  });

  // Reset character spacing left dirty by autoTable
  doc.setCharSpace(0);

  // ─── Suggestions ───────────────────────────────────────────────────
  if (suggestions.length > 0) {
    doc.addPage();

    doc.setFillColor(...DARK);
    doc.rect(0, 0, 210, 18, 'F');
    doc.setFillColor(...BRAND);
    doc.rect(0, 0, 5, 18, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Fixes & Recommendations', 12, 12);

    const LINE_H = 4.5;    // line height per text line (mm)
    const FONT_BODY = 9.5;   // body font size
    const SECTION_GAP = 5; // gap between sections
    const ITEM_GAP = 9;    // gap between items
    const PAGE_BOTTOM = 272;
    const TEXT_WIDTH = 172;

    // Helper: render multi-line text tightly with controlled line height
    function renderText(lines, x, startY) {
      lines.forEach((line, i) => {
        doc.setCharSpace(0); // always reset before rendering body text
        doc.text(line, x, startY + i * LINE_H);
      });
    }

    let sy = 26;

    suggestions.forEach((s, idx) => {
      // Pre-calculate block height so we can page-break before rendering
      doc.setFontSize(FONT_BODY);
      const whyLines = doc.splitTextToSize(s.why, TEXT_WIDTH);
      const fixLines = doc.splitTextToSize(s.fix, TEXT_WIDTH);
      const blockH = 8 + LINE_H + whyLines.length * LINE_H + SECTION_GAP + fixLines.length * LINE_H + ITEM_GAP;

      if (sy + blockH > PAGE_BOTTOM) {
        doc.addPage();
        // mini header on continuation pages
        doc.setFillColor(...DARK);
        doc.rect(0, 0, 210, 12, 'F');
        doc.setFillColor(...BRAND);
        doc.rect(0, 0, 5, 12, 'F');
        doc.setTextColor(160, 160, 160);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'italic');
        doc.text('Fixes & Recommendations (continued)', 12, 8);
        doc.setCharSpace(0);
        sy = 20;
      }

      const col = s.status === 'error' ? RED : YELLOW;

      // Left accent bar — height matches block
      const barH = blockH - ITEM_GAP + 2;
      doc.setFillColor(...col);
      doc.roundedRect(12, sy, 3, barH, 1, 1, 'F');

      // Item number + test name
      doc.setTextColor(10, 13, 18);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text(`${idx + 1}. ${s.test}`, 19, sy + 6);

      // Status pill
      doc.setFillColor(...col.map(c => Math.round(c * 0.25)));
      doc.roundedRect(170, sy + 1, 26, 7, 2, 2, 'F');
      doc.setTextColor(...col);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text(s.status.toUpperCase(), 172, sy + 6);

      // Why it matters label
      let curY = sy + 13;
      doc.setTextColor(55, 56, 57);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('WHY IT MATTERS', 19, curY);
      curY += LINE_H;

      // Why text
      doc.setTextColor(114, 128, 161);
      doc.setFontSize(FONT_BODY);
      doc.setFont('helvetica', 'normal');
      renderText(whyLines, 19, curY);
      curY += whyLines.length * LINE_H + SECTION_GAP;

      // How to fix label
      doc.setTextColor(95, 196, 160);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('HOW TO FIX IT', 19, curY);
      curY += LINE_H;

      // Fix text
      doc.setTextColor(124, 197, 168);
      doc.setFontSize(FONT_BODY);
      doc.setFont('helvetica', 'normal');
      renderText(fixLines, 19, curY);
      curY += fixLines.length * LINE_H + 4;

      // Divider
      doc.setDrawColor(45, 60, 75);
      doc.setLineWidth(0.3);
      doc.line(12, curY, 198, curY);

      sy = curY + ITEM_GAP;
    });
  }

  // ─── Footer ────────────────────────────────────────────────────────
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setTextColor(60, 80, 100);
    doc.setFontSize(7);
    doc.text('Strategic Websites © ' + new Date().getFullYear() + ' | strategicwebsites.com', 12, 291);
    doc.text(`Page ${i} of ${pageCount}`, 180, 291);
  }

  const safeName = url.replace(/https?:\/\//, '').replace(/[^a-z0-9]/gi, '_').substring(0, 40);
  doc.save(`funnel-report_${safeName}_${Date.now()}.pdf`);
}
