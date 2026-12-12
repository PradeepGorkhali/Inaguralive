import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';

export function exportEventsToExcel(events, filename = 'INAGURA_Inauguration_Report.xlsx') {
  const rows = events.map((e) => ({
    'Event Code': e.eventCode,
    'Event Title': e.eventTitle,
    Organization: e.organizationName,
    'Project Name': e.projectName,
    Location: e.projectLocation,
    Date: e.eventDate,
    Time: e.eventTime,
    'Chief Guest': e.chiefGuest?.name || '',
    Designation: e.chiefGuest?.designation || '',
    'Animation Style': e.animationStyle,
    'Duration (s)': e.animationDuration,
    Status: e.status,
    'QR Scans': e.scanCount || 0,
    'Unique Visitors': e.uniqueVisitors || 0,
    'Confirmed At': e.confirmationTimestamp
      ? new Date(e.confirmationTimestamp).toLocaleString()
      : 'Pending',
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Inauguration Records');
  XLSX.writeFile(workbook, filename);
}

export function exportEventsToPdf(events, title = 'INAGURA Official Inauguration Report') {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  doc.setFillColor(11, 29, 58);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 64, 'F');

  doc.setTextColor(212, 175, 55);
  doc.setFontSize(18);
  doc.text('INAGURA – Digital Inauguration System', 36, 30);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  doc.text(`${title}  ·  Generated ${new Date().toLocaleDateString()}`, 36, 48);

  let y = 92;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  const cols = [
    { label: 'Code', x: 36 },
    { label: 'Event Title', x: 120 },
    { label: 'Organization', x: 310 },
    { label: 'Chief Guest', x: 465 },
    { label: 'Date', x: 600 },
    { label: 'Scans', x: 670 },
    { label: 'Status', x: 720 },
  ];
  cols.forEach((c) => doc.text(c.label, c.x, y));
  y += 8;
  doc.setDrawColor(203, 213, 225);
  doc.line(36, y, 800, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  events.forEach((e) => {
    if (y > 540) {
      doc.addPage();
      y = 48;
    }
    doc.text(String(e.eventCode).slice(0, 14), 36, y);
    doc.text(String(e.eventTitle).slice(0, 34), 120, y);
    doc.text(String(e.organizationName).slice(0, 26), 310, y);
    doc.text(String(e.chiefGuest?.name || '').slice(0, 24), 465, y);
    doc.text(String(e.eventDate || ''), 600, y);
    doc.text(String(e.scanCount || 0), 675, y);
    doc.text(String(e.status), 720, y);
    y += 20;
  });

  doc.save('INAGURA_Official_Report.pdf');
}
