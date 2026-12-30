import { jsPDF } from 'jspdf';
import { fmtDate } from './format.js';

// jsPDF's built-in fonts have no ৳ glyph, so amounts are written as BDT.
const bdt = (n) => 'BDT ' + Number(n).toLocaleString('en-IN');

export function agreementPdf(a) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  let y = 20;
  const text = (t, { size = 11, bold, gap = 6, center } = {}) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal').setFontSize(size);
    for (const line of doc.splitTextToSize(t, 170)) {
      if (y > 280) { doc.addPage(); y = 20; }
      doc.text(line, center ? 105 : 20, y, center ? { align: 'center' } : undefined); y += gap;
    }
  };
  text('RESIDENTIAL RENTAL AGREEMENT', { size: 16, bold: true, center: true, gap: 8 });
  text(`Prepared with RentSphere on ${fmtDate(new Date().toISOString())}`, { size: 9, center: true, gap: 10 });
  for (const [k, v] of [['Owner', a.owner_name], ['Tenant', a.tenant_name], ['Property', a.property_address], ['Monthly rent', bdt(a.monthly_rent)],
    ['Security deposit', bdt(a.security_deposit)], ['Start date', fmtDate(a.start_date)], ['End date', fmtDate(a.end_date)]]) text(`${k}: ${v}`);
  y += 4; text('Terms and conditions', { bold: true, gap: 7 });
  a.terms.split('\n').filter(Boolean).forEach((t) => text(t, { size: 10, gap: 5.5 }));
  if (y > 240) { doc.addPage(); y = 20; }
  y += 22; doc.setFontSize(10).text('______________________', 20, y).text('______________________', 130, y).text('Owner signature', 20, y + 6).text('Tenant signature', 130, y + 6);
  y += 18; text('This is a template generated for record keeping. It is not an electronic or digital signature and is not by itself a legally binding signed contract.', { size: 8.5, gap: 4.5 });
  return doc;
}

export async function downloadAgreement(a) {
  const doc = agreementPdf(a), filename = `RentSphere-agreement-${a.tenant_name.replace(/\W+/g, '-')}.pdf`;
  const host = await window.claude?.use?.('downloads'); // hosted preview blocks ordinary downloads
  if (host) await host.save({ filename, data: doc.output('blob') });
  else doc.save(filename);
}
