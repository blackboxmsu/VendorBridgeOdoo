const PDFDocument = require('pdfkit');

const addHeader = (doc, title, number) => {
  doc.rect(0, 0, doc.page.width, 80).fill('#0f1117');
  doc.fontSize(22).fillColor('#10b981').text('VendorBridge', 40, 20);
  doc.fontSize(10).fillColor('#94a3b8').text('Procurement & Vendor Management ERP', 40, 46);
  doc.fontSize(18).fillColor('#ffffff').text(title, 350, 20, { align: 'right' });
  doc.fontSize(12).fillColor('#10b981').text(number, 350, 46, { align: 'right' });
  doc.rect(0, 80, doc.page.width, 2).fill('#10b981');
  doc.moveDown(3);
};

const addInfoBlock = (doc, label, value, x, y) => {
  doc.fontSize(9).fillColor('#94a3b8').text(label, x, y);
  doc.fontSize(11).fillColor('#1e293b').text(value || 'N/A', x, y + 14);
};

const addTable = (doc, headers, rows, startY) => {
  const colW = (doc.page.width - 80) / headers.length;
  let y = startY;
  doc.rect(40, y, doc.page.width - 80, 24).fill('#f1f5f9');
  headers.forEach((h, i) => {
    doc.fontSize(9).fillColor('#475569').text(h, 40 + i * colW + 4, y + 7, { width: colW - 8 });
  });
  y += 24;
  rows.forEach((row, ri) => {
    if (ri % 2 === 0) doc.rect(40, y, doc.page.width - 80, 22).fill('#f8fafc');
    row.forEach((cell, i) => {
      doc.fontSize(9).fillColor('#1e293b').text(String(cell ?? ''), 40 + i * colW + 4, y + 6, { width: colW - 8 });
    });
    y += 22;
  });
  return y;
};

exports.generatePOPDF = (po, res) => {
  const doc = new PDFDocument({ margin: 40, size: 'A4' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${po.poNumber}.pdf"`);
  doc.pipe(res);
  addHeader(doc, 'PURCHASE ORDER', po.poNumber);

  const vendor = po.vendor || {};
  addInfoBlock(doc, 'VENDOR', vendor.vendorName, 40, 120);
  addInfoBlock(doc, 'CONTACT', vendor.contactPerson, 40, 150);
  addInfoBlock(doc, 'EMAIL', vendor.email, 40, 180);
  addInfoBlock(doc, 'PO DATE', new Date(po.createdAt).toLocaleDateString(), 350, 120);
  addInfoBlock(doc, 'DELIVERY DATE', po.deliveryDate ? new Date(po.deliveryDate).toLocaleDateString() : 'TBD', 350, 150);
  addInfoBlock(doc, 'PAYMENT TERMS', po.paymentTerms, 350, 180);

  doc.moveDown(5);
  const y = addTable(doc,
    ['Item', 'Qty', 'Unit Price', 'Tax %', 'Total'],
    (po.items || []).map(i => [i.itemName, i.quantity, `₹${i.unitPrice?.toFixed(2)}`, `${i.taxPercent}%`, `₹${i.total?.toFixed(2)}`]),
    220
  );
  doc.fontSize(10).fillColor('#475569').text(`Subtotal: ₹${po.subtotal?.toFixed(2)}`, 350, y + 10);
  doc.text(`GST: ₹${po.totalTax?.toFixed(2)}`, 350, y + 26);
  doc.fontSize(13).fillColor('#10b981').text(`Grand Total: ₹${po.grandTotal?.toFixed(2)}`, 350, y + 44);
  doc.end();
};

exports.generateInvoicePDF = (inv, res) => {
  const doc = new PDFDocument({ margin: 40, size: 'A4' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${inv.invoiceNumber}.pdf"`);
  doc.pipe(res);
  addHeader(doc, 'INVOICE', inv.invoiceNumber);

  const vendor = inv.vendor || {};
  addInfoBlock(doc, 'BILL TO', vendor.vendorName, 40, 120);
  addInfoBlock(doc, 'EMAIL', vendor.email, 40, 150);
  addInfoBlock(doc, 'GST NUMBER', vendor.gstNumber, 40, 180);
  addInfoBlock(doc, 'INVOICE DATE', new Date(inv.invoiceDate).toLocaleDateString(), 350, 120);
  addInfoBlock(doc, 'DUE DATE', new Date(inv.dueDate).toLocaleDateString(), 350, 150);
  const statusColors = { pending: '#f59e0b', paid: '#10b981', overdue: '#ef4444' };
  doc.rect(350, 178, 60, 18).fill(statusColors[inv.status] || '#94a3b8');
  doc.fontSize(9).fillColor('#fff').text(inv.status?.toUpperCase(), 354, 183);

  const y = addTable(doc,
    ['Item', 'Qty', 'Unit Price', 'Tax %', 'Total'],
    (inv.items || []).map(i => [i.itemName, i.quantity, `₹${i.unitPrice?.toFixed(2)}`, `${i.taxPercent}%`, `₹${i.total?.toFixed(2)}`]),
    220
  );
  doc.fontSize(10).fillColor('#475569').text(`Subtotal: ₹${inv.subtotal?.toFixed(2)}`, 350, y + 10);
  doc.text(`GST: ₹${inv.totalTax?.toFixed(2)}`, 350, y + 26);
  doc.fontSize(13).fillColor('#10b981').text(`Grand Total: ₹${inv.grandTotal?.toFixed(2)}`, 350, y + 44);
  doc.end();
};
