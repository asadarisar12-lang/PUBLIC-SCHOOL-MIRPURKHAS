import { jsPDF } from 'jspdf';

export interface PdfDocSection {
  heading: string;
  lines: string[];
}

export interface PdfDocInput {
  id: string;
  category: string;
  title: string;
  shortDesc: string;
  fileName: string; // e.g., PSM-Admissions-2026-27-Checklist.pdf
  updatedLabel: string;
  officePhone: string;
  officeLabel: string;
  sections: PdfDocSection[];
}

function cleanText(raw: string): string {
  return raw
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2022/g, '-')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function generatePsmPdf(docData: PdfDocInput): void {
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = pdf.internal.pageSize.getWidth(); // 210
  const pageH = pdf.internal.pageSize.getHeight(); // 297
  const margin = 16;
  const contentW = pageW - margin * 2; // 178

  const drawHeader = () => {
    // Top navy letterhead block
    pdf.setFillColor(15, 41, 74); // #0F294A
    pdf.rect(0, 0, pageW, 44, 'F');

    // Bottom emerald accent stripe
    pdf.setFillColor(14, 124, 71); // #0E7C47
    pdf.rect(0, 44, pageW, 2.5, 'F');

    // Badge pill
    pdf.setFillColor(22, 59, 107);
    pdf.roundedRect(margin, 9, 76, 6.5, 3, 3, 'F');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.5);
    pdf.setTextColor(110, 231, 183); // emerald-300
    pdf.text(cleanText(`PSM MIRPURKHAS  |  ${docData.updatedLabel.toUpperCase()}`), margin + 4, 13.5);

    // School name
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.5);
    pdf.setTextColor(215, 226, 240);
    pdf.text('Mir Sher Muhammad Khan Talpur Public School, Mirpurkhas', margin, 21.5);

    // Main title
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(17.5);
    pdf.setTextColor(255, 255, 255);
    const titleLines = pdf.splitTextToSize(cleanText(docData.title), contentW);
    pdf.text(titleLines[0], margin, 30.5);

    // Subtitle
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9.5);
    pdf.setTextColor(226, 232, 240);
    const subLines = pdf.splitTextToSize(cleanText(docData.shortDesc), contentW);
    pdf.text(subLines.slice(0, 2), margin, 36.5);
  };

  drawHeader();

  let y = 55;

  // Quick Info Strip ("At a Glance")
  pdf.setFillColor(240, 249, 244); // soft emerald tint
  pdf.setDrawColor(167, 243, 208);
  pdf.setLineWidth(0.3);
  pdf.roundedRect(margin, y, contentW, 13, 2.5, 2.5, 'FD');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8.5);
  pdf.setTextColor(14, 124, 71);
  pdf.text('CATEGORY:', margin + 5, y + 8);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(18, 24, 33);
  pdf.text(cleanText(docData.category), margin + 25, y + 8);

  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(15, 41, 74);
  pdf.text('HELP LINE:', margin + 76, y + 8);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(18, 24, 33);
  pdf.text(cleanText(docData.officePhone), margin + 97, y + 8);

  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(15, 41, 74);
  pdf.text('HOURS:', margin + 134, y + 8);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(18, 24, 33);
  pdf.text('Mon-Sat, 8-2', margin + 149, y + 8);

  y += 20;

  // Sections rendered as clean readable cards
  docData.sections.forEach((sec, secIdx) => {
    const wrappedItems = sec.lines.map((line) =>
      pdf.splitTextToSize(cleanText(line), contentW - 18)
    );
    const bodyHeight = wrappedItems.reduce((sum, lines) => sum + lines.length * 5.2 + 2.4, 0);
    const cardHeight = 14 + bodyHeight + 4;

    if (y + cardHeight > pageH - 36) {
      pdf.addPage();
      y = 18;
    }

    // Card background + border
    pdf.setFillColor(248, 250, 252);
    pdf.setDrawColor(212, 217, 226);
    pdf.setLineWidth(0.35);
    pdf.roundedRect(margin, y, contentW, cardHeight, 3, 3, 'FD');

    // Left accent bar
    pdf.setFillColor(secIdx % 2 === 0 ? 15 : 14, secIdx % 2 === 0 ? 41 : 124, secIdx % 2 === 0 ? 74 : 71);
    pdf.rect(margin, y + 3, 1.8, cardHeight - 6, 'F');

    // Section heading
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10.5);
    pdf.setTextColor(15, 41, 74);
    pdf.text(`${secIdx + 1}. ${cleanText(sec.heading).toUpperCase()}`, margin + 6.5, y + 8.5);

    // Subtle divider
    pdf.setDrawColor(226, 232, 240);
    pdf.setLineWidth(0.25);
    pdf.line(margin + 6.5, y + 11, margin + contentW - 6, y + 11);

    let lineY = y + 16.5;
    wrappedItems.forEach((lines) => {
      // Crisp emerald bullet circle
      pdf.setFillColor(14, 124, 71);
      pdf.circle(margin + 8.5, lineY - 1.3, 1.05, 'F');

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9.8);
      pdf.setTextColor(35, 43, 55);
      pdf.text(lines, margin + 12.5, lineY);
      lineY += lines.length * 5.2 + 2.4;
    });

    y += cardHeight + 6.5;
  });

  // Contact / Help Desk Callout Box at the bottom
  const contactBoxH = 22;
  if (y + contactBoxH > pageH - 18) {
    pdf.addPage();
    y = 18;
  }

  pdf.setFillColor(15, 41, 74);
  pdf.roundedRect(margin, y, contentW, contactBoxH, 3, 3, 'F');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8.5);
  pdf.setTextColor(110, 231, 183);
  pdf.text('NEED HELP OR CONFIRMATION? CONTACT THE OFFICE:', margin + 6, y + 7.5);

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(11);
  pdf.setTextColor(255, 255, 255);
  pdf.text(cleanText(`${docData.officeLabel}   |   ${docData.officePhone}`), margin + 6, y + 13.5);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8.5);
  pdf.setTextColor(215, 226, 240);
  pdf.text('Campus: Near Polytechnic College, Jhuluri Road, Mirpurkhas, Sindh, Pakistan', margin + 6, y + 18.5);

  // Page footer on all pages
  const totalPages = pdf.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    pdf.setPage(p);
    pdf.setDrawColor(212, 217, 226);
    pdf.setLineWidth(0.25);
    pdf.line(margin, pageH - 12, pageW - margin, pageH - 12);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(100, 116, 139);
    pdf.text('Mir Sher Muhammad Khan Talpur Public School, Mirpurkhas  -  Easy-Read Information Sheet', margin, pageH - 7.5);
    pdf.text(`Page ${p} of ${totalPages}`, pageW - margin, pageH - 7.5, { align: 'right' });
  }

  const safeName = docData.fileName.endsWith('.pdf')
    ? docData.fileName
    : `${docData.fileName.replace(/\.[^.]+$/, '')}.pdf`;
  pdf.save(safeName);
}
