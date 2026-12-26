import { jsPDF } from 'jspdf';

export interface SdgPdfExportPayload {
  regionLabel: string;
  regionCode: string;
  timeRange: string;
  generatedAt: Date;
  cloudRunRssMb?: number;
  kpis: {
    pue: number;
    lowBandwidthSuccess: number;
    carbonSavedMonthlyKg: number;
    mosques: number;
    responseMin: number;
    waterSavedKl: number;
    solarKwp: number;
    ziswafBillionIdr: number;
    ziswafAllocatedPct: number;
    umkmBillionIdr: number;
    umkmCount: number;
    dakwahCompletion: number;
    activeLearners: number;
  };
  ledgerBreakdown: Array<{
    category: string;
    nilaiJuta: number;
    ketepatan: number;
  }>;
  monthlySeries: Array<{
    month: string;
    cloudComputeCo2Kg: number;
    ecoMosqueCo2Kg: number;
    totalCarbonOffsetKg: number;
    berdakwahJuta: number;
    bersyariahJuta: number;
    berjamaahJuta: number;
    bermuamalahJuta: number;
    totalZiswafJuta: number;
  }>;
  auditEvents: Array<{
    sdgCode: string;
    verifiedBy: string;
    title: string;
    metricValue: string;
    timestamp: string;
  }>;
}

export function exportSdgEsgAuditPdf(payload: SdgPdfExportPayload): string {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  let y = 0;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 18) {
      doc.addPage();
      y = 18;
    }
  };

  // === TOP AUDIT HEADER BAND ===
  doc.setFillColor(6, 78, 59); // Emerald 900
  doc.rect(0, 0, pageWidth, 34, 'F');

  doc.setTextColor(251, 191, 36); // Amber 400
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('ABDICity.cloud — SDGs Impact & ESG Sustainability Audit Report', margin, 13);

  doc.setTextColor(236, 253, 245); // Emerald 50
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(
    'Infrastruktur Superaplikasi Cerdas 4B Kaffah (Berdakwah, Bersyariah, Berjamaah, Bermuamalah)',
    margin,
    20
  );

  const reportId = `ESG-${payload.regionCode.toUpperCase()}-${payload.generatedAt
    .toISOString()
    .slice(0, 10)
    .replace(/-/g, '')}`;
  doc.setFontSize(8);
  doc.setTextColor(167, 243, 208);
  doc.text(
    `Audit Ref: ${reportId}  |  Scope: ${payload.regionLabel}  |  Window: ${payload.timeRange.toUpperCase()}  |  Generated: ${payload.generatedAt.toLocaleString('id-ID')}`,
    margin,
    27
  );

  y = 42;

  // === EXECUTIVE TELEMETRY BAR ===
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 11, 2, 2, 'FD');
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  const rssText = payload.cloudRunRssMb ? `Cloud Run RSS: ${payload.cloudRunRssMb} MB` : 'Cloud Run Region: asia-southeast2';
  doc.text(
    `Verification Status: ESG/SDG Audit Ready   |   ${rssText}   |   Framework: UN SDGs 1, 4, 8, 9, 11, 16 & 17`,
    margin + 4,
    y + 7
  );
  y += 17;

  // === SECTION 1: CORE SDG & ESG KPI SCORECARDS (2x2 GRID) ===
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('1. Core Performance Indicators (Real-Time Snapshot)', margin, y);
  y += 5;

  const boxW = (contentWidth - 4) / 2;
  const boxH = 26;
  const cards = [
    {
      tag: 'SDG 9 · Green Computing & 3T Connectivity',
      primary: `Data Center PUE: ${payload.kpis.pue}`,
      line1: `Monthly Carbon Offset: ${payload.kpis.carbonSavedMonthlyKg.toLocaleString('id-ID')} kg CO2e`,
      line2: `3T Low-Bandwidth Access Success: ${payload.kpis.lowBandwidthSuccess}%`
    },
    {
      tag: 'SDG 11 · Smart Eco-Mosque & GIS Response',
      primary: `${payload.kpis.mosques} Integrated GIS Mosques`,
      line1: `Wudu Water Conserved: ${payload.kpis.waterSavedKl} kL  |  Solar: ${payload.kpis.solarKwp} kWp`,
      line2: `Avg Community Emergency Response: ${payload.kpis.responseMin} min`
    },
    {
      tag: 'SDG 1 & 8 · Transparent ZISWAF & UMKM Ledger',
      primary: `ZISWAF Disbursed: Rp ${payload.kpis.ziswafBillionIdr.toFixed(2)} M`,
      line1: `Geospatial Asnaf Accuracy: ${payload.kpis.ziswafAllocatedPct}%`,
      line2: `Halal UMKM Hub: ${payload.kpis.umkmCount.toLocaleString('id-ID')} Merchants (Rp ${payload.kpis.umkmBillionIdr.toFixed(2)} M)`
    },
    {
      tag: 'SDG 4 · AI Dakwah Literacy & Open Learning',
      primary: `Adaptive Curriculum Completion: ${payload.kpis.dakwahCompletion}%`,
      line1: `Active Low-Bitrate Learners: ${payload.kpis.activeLearners.toLocaleString('id-ID')}`,
      line2: `Verified AI-Curated Islamic Content & Tadabbur`
    }
  ];

  cards.forEach((c, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = margin + col * (boxW + 4);
    const by = y + row * (boxH + 4);

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(bx, by, boxW, boxH, 2, 2, 'FD');

    doc.setTextColor(6, 95, 70);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(c.tag, bx + 4, by + 6);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(11);
    doc.text(c.primary, bx + 4, by + 12.5);

    doc.setTextColor(71, 85, 105);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(c.line1, bx + 4, by + 18);
    doc.text(c.line2, bx + 4, by + 22.5);
  });

  y += boxH * 2 + 12;

  // === SECTION 2: ZISWAF & UMKM LEDGER DISTRIBUTION BREAKDOWN ===
  ensureSpace(45);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('2. ZISWAF & Halal UMKM Ledger Distribution Audit (SDG 1 & 8)', margin, y);
  y += 4;

  // Table Header
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y, contentWidth, 7.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  doc.text('Fund / Economic Category', margin + 3, y + 5);
  doc.text('Verified Volume (Juta IDR)', margin + 88, y + 5);
  doc.text('Asnaf / Halal Accuracy', margin + 145, y + 5);
  y += 7.5;

  payload.ledgerBreakdown.forEach((row, idx) => {
    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentWidth, 7, 'F');
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text(row.category, margin + 3, y + 4.8);
    doc.text(`Rp ${row.nilaiJuta.toLocaleString('id-ID')} Jt`, margin + 88, y + 4.8);
    doc.text(`${row.ketepatan.toFixed(1)}%`, margin + 145, y + 4.8);
    y += 7;
  });

  y += 8;

  // === SECTION 3: MONTHLY CARBON OFFSET & 4B ZISWAF GROWTH TABLE ===
  ensureSpace(60);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('3. Monthly Carbon Offset & ZISWAF Growth Across 4B Pillars', margin, y);
  y += 4;

  const drawMonthlyHeader = () => {
    doc.setFillColor(6, 78, 59);
    doc.rect(margin, y, contentWidth, 7.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(255, 255, 255);
    doc.text('Month', margin + 2, y + 5);
    doc.text('Cloud CO2e', margin + 18, y + 5);
    doc.text('EcoMosque', margin + 40, y + 5);
    doc.text('Total CO2e', margin + 62, y + 5);
    doc.text('Berdakwah', margin + 84, y + 5);
    doc.text('Bersyariah', margin + 106, y + 5);
    doc.text('Berjamaah', margin + 128, y + 5);
    doc.text('Bermuamalah', margin + 150, y + 5);
    doc.text('Total (Jt)', margin + 172, y + 5);
    y += 7.5;
  };

  drawMonthlyHeader();

  let sumCarbon = 0;
  let sumZiswaf = 0;

  payload.monthlySeries.forEach((m, idx) => {
    if (y + 7 > pageHeight - 20) {
      doc.addPage();
      y = 18;
      drawMonthlyHeader();
    }
    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentWidth, 6.5, 'F');
    }
    sumCarbon += m.totalCarbonOffsetKg;
    sumZiswaf += m.totalZiswafJuta;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(30, 41, 59);
    doc.text(m.month, margin + 2, y + 4.5);
    doc.text(`${m.cloudComputeCo2Kg} kg`, margin + 18, y + 4.5);
    doc.text(`${m.ecoMosqueCo2Kg} kg`, margin + 40, y + 4.5);
    doc.setFont('helvetica', 'bold');
    doc.text(`${m.totalCarbonOffsetKg} kg`, margin + 62, y + 4.5);
    doc.setFont('helvetica', 'normal');
    doc.text(`${m.berdakwahJuta}`, margin + 84, y + 4.5);
    doc.text(`${m.bersyariahJuta}`, margin + 106, y + 4.5);
    doc.text(`${m.berjamaahJuta}`, margin + 128, y + 4.5);
    doc.text(`${m.bermuamalahJuta}`, margin + 150, y + 4.5);
    doc.setFont('helvetica', 'bold');
    doc.text(`${m.totalZiswafJuta}`, margin + 172, y + 4.5);
    y += 6.5;
  });

  // Totals row
  doc.setFillColor(236, 253, 245);
  doc.rect(margin, y, contentWidth, 7, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(6, 78, 59);
  doc.text('ANNUAL / PERIOD TOTAL', margin + 2, y + 4.8);
  doc.text(`${sumCarbon.toLocaleString('id-ID')} kg CO2e`, margin + 62, y + 4.8);
  doc.text(`Rp ${sumZiswaf.toLocaleString('id-ID')} Jt`, margin + 152, y + 4.8);
  y += 13;

  // === SECTION 4: VERIFIED AUDIT TRAIL LOG ===
  ensureSpace(45);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('4. Verified ESG & Telemetry Audit Trail', margin, y);
  y += 5;

  payload.auditEvents.forEach((evt) => {
    ensureSpace(12);
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y, pageWidth - margin, y);
    y += 4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(6, 95, 70);
    doc.text(`${evt.sdgCode} · ${evt.verifiedBy}`, margin, y);
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.text(evt.timestamp, pageWidth - margin - 22, y);
    y += 4;
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(8.5);
    doc.text(`${evt.title} (${evt.metricValue})`, margin, y, { maxWidth: contentWidth });
    y += 5;
  });

  // === FOOTERS ON ALL PAGES ===
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'ABDICity.cloud · ESG & UN SDGs Sustainability Audit Compliance Report (Rahmatan lil Alamin)',
      margin,
      pageHeight - 8
    );
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin - 18, pageHeight - 8);
  }

  const filename = `abdicity-sdg-esg-audit-${payload.regionCode}-${payload.timeRange}.pdf`;
  doc.save(filename);
  return filename;
}
