const PDFDocument = require('pdfkit');

/**
 * Generiše profesionalni A4 račun za Strki Web Shop
 * @param {PDFDocument} doc - Instanca PDFKit dokumenta
 * @param {Object} order - Order objekat iz MongoDB-a
 * @param {Object} user - User podaci iz req.user
 */
exports.generateInvoiceStructure = (doc, order, user) => {
  const sellerInfo = {
    name: 'STRKI WEB SHOP',
    subtitle: 'Official Merchandise & Online Retail',
    address: 'Kragujevac, Serbia',
    email: 'support@strki.shop',
    website: 'www.strki.shop'
  };

  // --- 1. ZAGLAVLJE (HEADER) ---
  doc
    .fillColor('#0f172a')
    .fontSize(20)
    .font('Helvetica-Bold')
    .text(sellerInfo.name, 50, 45)
    .fontSize(9)
    .font('Helvetica')
    .fillColor('#64748b')
    .text(sellerInfo.subtitle, 50, 68)
    .text(sellerInfo.address, 50, 80)
    .text(`${sellerInfo.email} | ${sellerInfo.website}`, 50, 92);

  // Desna strana zaglavlja (INVOICE tag i detalji)
  doc
    .fillColor('#2563eb')
    .fontSize(22)
    .font('Helvetica-Bold')
    .text('INVOICE', 350, 45, { align: 'right', width: 200 })
    .fillColor('#334155')
    .fontSize(9)
    .font('Helvetica')
    .text(`Invoice No: #${order._id.toString().substring(0, 10).toUpperCase()}`, 350, 72, { align: 'right', width: 200 })
    .text(`Date: ${new Date(order.createdAt || Date.now()).toLocaleDateString('en-US')}`, 350, 85, { align: 'right', width: 200 })
    .text(`Status: PAID`, 350, 98, { align: 'right', width: 200 });

  // Horizontalna linija
  doc
    .strokeColor('#e2e8f0')
    .lineWidth(1)
    .moveTo(50, 120)
    .lineTo(550, 120)
    .stroke();

  // --- 2. PODACI O KUPCU (BILLED TO) ---
  doc
    .fillColor('#94a3b8')
    .fontSize(9)
    .font('Helvetica-Bold')
    .text('BILLED TO:', 50, 135);

  const customerEmail = (user && user.email) ? user.email : (order.user && order.user.email ? order.user.email : 'Customer');
  const customerName = (user && user.name) ? user.name : customerEmail.split('@')[0];

  doc
    .fillColor('#0f172a')
    .fontSize(11)
    .font('Helvetica-Bold')
    .text(customerName, 50, 148)
    .font('Helvetica')
    .fontSize(9)
    .fillColor('#475569')
    .text(`Account Email: ${customerEmail}`, 50, 162)
    .text(`Order ID: ${order._id}`, 50, 174);

  // --- 3. TABELA STAVKI (LINE ITEMS) ---
  const tableHeaderTop = 205;

  // Pozadina za header tabele
  doc
    .rect(50, tableHeaderTop, 500, 22)
    .fill('#f8fafc');

  doc
    .fillColor('#475569')
    .fontSize(9)
    .font('Helvetica-Bold')
    .text('Item Description', 60, tableHeaderTop + 6)
    .text('Qty', 330, tableHeaderTop + 6, { width: 40, align: 'center' })
    .text('Unit Price', 380, tableHeaderTop + 6, { width: 70, align: 'right' })
    .text('Total', 460, tableHeaderTop + 6, { width: 80, align: 'right' });

  let currentY = tableHeaderTop + 26;
  let subtotal = 0;

  order.products.forEach((prod) => {
    const itemTotal = prod.quantity * prod.product.price;
    subtotal += itemTotal;

    doc
      .fillColor('#1e293b')
      .font('Helvetica')
      .fontSize(9)
      .text(prod.product.title, 60, currentY, { width: 260 })
      .text(prod.quantity.toString(), 330, currentY, { width: 40, align: 'center' })
      .text(`$${prod.product.price.toFixed(2)}`, 380, currentY, { width: 70, align: 'right' })
      .text(`$${itemTotal.toFixed(2)}`, 460, currentY, { width: 80, align: 'right' });

    // Tanka linija ispod artikla
    doc
      .strokeColor('#f1f5f9')
      .lineWidth(0.5)
      .moveTo(50, currentY + 16)
      .lineTo(550, currentY + 16)
      .stroke();

    currentY += 22;
  });

  // --- 4. OBRAČUN (SUMMARY & TOTAL) ---
  const summaryTop = currentY + 15;

  doc
    .font('Helvetica')
    .fontSize(9)
    .fillColor('#64748b')
    .text('Subtotal:', 350, summaryTop, { width: 100, align: 'right' })
    .fillColor('#1e293b')
    .text(`$${subtotal.toFixed(2)}`, 460, summaryTop, { width: 80, align: 'right' });

  doc
    .strokeColor('#e2e8f0')
    .lineWidth(1)
    .moveTo(350, summaryTop + 20)
    .lineTo(550, summaryTop + 20)
    .stroke();

  doc
    .font('Helvetica-Bold')
    .fontSize(12)
    .fillColor('#0f172a')
    .text('Total Amount:', 340, summaryTop + 28, { width: 110, align: 'right' })
    .fillColor('#2563eb')
    .text(`$${subtotal.toFixed(2)}`, 460, summaryTop + 28, { width: 80, align: 'right' });

  // --- 5. PODNOŽJE (FOOTER) ---
  doc
    .strokeColor('#f1f5f9')
    .lineWidth(1)
    .moveTo(50, 730)
    .lineTo(550, 730)
    .stroke();

  doc
    .fontSize(8)
    .font('Helvetica')
    .fillColor('#94a3b8')
    .text(
      'Thank you for shopping at Strki Web Shop! For support, email us at support@strki.shop.',
      50,
      745,
      { align: 'center', width: 500 }
    );
};
