
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { OrderWithDetails, CompanyProfile, CURRENCY, DEFAULT_VAT_RATE } from '../types';
import { format } from 'date-fns';

export const generateInvoicePDF = (order: OrderWithDetails, company: CompanyProfile, invoiceNumber: string): void => {
  const doc = new jsPDF();
  
  const pageWidth = doc.internal.pageSize.width;
  const pageHeight = doc.internal.pageSize.height;
  const margin = 15;
  
  // --- Right Side Header (INVOICE & Dates) ---
  let yPos = 20;
  const rightColX = pageWidth - margin;

  // Title
  doc.setFontSize(30);
  doc.setTextColor(40, 40, 40); // Dark Grey
  doc.setFont("helvetica", "normal");
  doc.text("INVOICE", rightColX, yPos, { align: 'right' });

  // Invoice Number
  yPos += 8;
  doc.setFontSize(12);
  doc.setTextColor(100, 100, 100);
  doc.text(`# ${invoiceNumber.replace('INV-', '')}`, rightColX, yPos, { align: 'right' });

  // Dates Block
  yPos += 15;
  const dateLabelX = rightColX - 40;
  
  doc.setFontSize(10);
  
  // Date
  doc.setTextColor(100, 100, 100); // Grey Label
  doc.text("Date:", dateLabelX, yPos, { align: 'right' });
  doc.setTextColor(0, 0, 0); // Black Value
  const issueDate = order.invoice?.issueDate ? new Date(order.invoice.issueDate) : new Date();
  doc.text(format(issueDate, 'MMM dd, yyyy'), rightColX, yPos, { align: 'right' });
  
  // Payment Terms
  yPos += 6;
  doc.setTextColor(100, 100, 100);
  doc.text("Payment Terms:", dateLabelX, yPos, { align: 'right' });
  doc.setTextColor(0, 0, 0);
  doc.text("Trendyol", rightColX, yPos, { align: 'right' });

  // Due Date
  yPos += 6;
  doc.setTextColor(100, 100, 100);
  doc.text("Due Date:", dateLabelX, yPos, { align: 'right' });
  doc.setTextColor(0, 0, 0);
  const dueDate = order.invoice?.dueDate ? new Date(order.invoice.dueDate) : new Date();
  doc.text(format(dueDate, 'MMM dd, yyyy'), rightColX, yPos, { align: 'right' });

  // Balance Due Bar
  yPos += 8;
  const barHeight = 8;
  const barWidth = 90;
  const barX = rightColX - barWidth + margin - 15; // Align with right margin

  doc.setFillColor(243, 244, 246); // Light gray bg
  doc.rect(pageWidth - margin - barWidth, yPos - 6, barWidth, barHeight, 'F');
  
  doc.setFont("helvetica", "bold");
  doc.setTextColor(40, 40, 40);
  doc.text("Balance Due:", pageWidth - margin - barWidth + 5, yPos);
  doc.text(`${CURRENCY} 0.00`, rightColX - 2, yPos, { align: 'right' }); // Assuming paid if invoice generated
  doc.setFont("helvetica", "normal");

  // --- Left Side Header (Logo & Company) ---
  // Reset Y to top
  yPos = 20;
  
  // Logo Handling
  if (company.logoUrl && company.logoUrl.startsWith('data:image')) {
    // Add image (x, y, w, h). Keep aspect ratio roughly. 
    // We assume standard logo size fit in 40x20 box roughly or square 30x30.
    // Let's make it width 40, height auto based on ratio or just constrained.
    try {
        doc.addImage(company.logoUrl, 'PNG', margin, 10, 30, 30);
        yPos += 35; // Advance past image
    } catch (e) {
        // Fallback if image fails
        doc.setTextColor(30, 58, 138); 
        doc.setFontSize(16);
        doc.setFont("helvetica", "bold");
        doc.text(company.name, margin, yPos);
        yPos += 6;
    }
  } else {
    // Text fallback
    doc.setTextColor(30, 58, 138); // Blue-900 color for logo text
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(company.name, margin, yPos);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text("Beauty Cosmetic Store", margin, yPos + 4);
    yPos += 15;
  }

  // Company Details
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text(company.name.toUpperCase(), margin, yPos);
  
  yPos += 5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(60, 60, 60);
  
  // Split address if too long
  const splitAddress = doc.splitTextToSize(company.address, 80);
  doc.text(splitAddress, margin, yPos);
  yPos += (splitAddress.length * 4);
  
  doc.text(`${company.city}, ${company.country}`, margin, yPos);
  yPos += 5;
  doc.text(company.email, margin, yPos);
  if (company.trn) {
      yPos += 5;
      doc.text(`TRN: ${company.trn}`, margin, yPos);
  }

  // --- Bill To / Ship To Columns ---
  yPos = 100; // Fixed position for address columns to ensure clear separation
  
  const colWidth = 85;
  const col2X = margin + colWidth + 10;

  // Bill To
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text("Bill To:", margin, yPos);
  yPos += 5;
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "bold");
  doc.text(order.customer.name, margin, yPos);
  yPos += 5;
  doc.setFont("helvetica", "normal");
  const billAddress = doc.splitTextToSize(order.customer.address, colWidth);
  doc.text(billAddress, margin, yPos);
  yPos += (billAddress.length * 5);
  doc.text(`${order.customer.city}`, margin, yPos);
  
  // Ship To (Reset Y)
  yPos = 100;
  doc.setTextColor(100, 100, 100);
  doc.text("Ship To:", col2X, yPos);
  yPos += 5;
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "bold");
  doc.text(order.customer.name, col2X, yPos); // Assuming same customer
  yPos += 5;
  doc.setFont("helvetica", "normal");
  const shipAddress = doc.splitTextToSize(order.customer.address, colWidth);
  doc.text(shipAddress, col2X, yPos);
  yPos += (shipAddress.length * 5);
  doc.text(`${order.customer.city}`, col2X, yPos);

  // --- Items Table ---
  yPos = 135; // Start table below addresses

  const tableBody = order.items.map(item => {
    return [
      item.description,
      item.quantity,
      `${CURRENCY} ${item.unitPrice.toFixed(2)}`,
      `${CURRENCY} ${(item.quantity * item.unitPrice).toFixed(2)}`
    ];
  });

  autoTable(doc, {
    startY: yPos,
    head: [['Item', 'Quantity', 'Rate', 'Amount']],
    body: tableBody,
    theme: 'plain', // Clean look
    headStyles: { 
        fillColor: [30, 30, 30], // Almost black
        textColor: 255,
        fontStyle: 'bold',
        halign: 'left'
    },
    styles: { 
        fontSize: 9, 
        cellPadding: 4,
        textColor: 50
    },
    columnStyles: {
      0: { cellWidth: 'auto', fontStyle: 'bold' }, // Item
      1: { halign: 'left', cellWidth: 30 }, // Quantity (Screenshot aligns left usually, or center)
      2: { halign: 'right', cellWidth: 40 }, // Rate
      3: { halign: 'right', cellWidth: 40 }, // Amount
    },
    didParseCell: (data) => {
        // Center the Quantity header and cells if desired, but screenshot shows default alignment usually
    }
  });

  // --- Totals ---
  // @ts-ignore
  let finalY = doc.lastAutoTable.finalY + 10;
  
  // Totals aligned to right
  const labelX = pageWidth - margin - 50;
  const valueX = pageWidth - margin;

  doc.setFontSize(9);
  doc.setTextColor(80, 80, 80);

  // Subtotal
  doc.text("Subtotal:", labelX, finalY, { align: 'right' });
  doc.text(`${CURRENCY} ${order.subtotal.toFixed(2)}`, valueX, finalY, { align: 'right' });
  finalY += 6;

  // VAT (Compliance)
  doc.text(`VAT (${(DEFAULT_VAT_RATE * 100).toFixed(0)}%):`, labelX, finalY, { align: 'right' });
  doc.text(`${CURRENCY} ${order.vatTotal.toFixed(2)}`, valueX, finalY, { align: 'right' });
  finalY += 6;

  // Total
  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);
  doc.text("Total:", labelX, finalY, { align: 'right' });
  doc.text(`${CURRENCY} ${order.totalAmount.toFixed(2)}`, valueX, finalY, { align: 'right' });
  finalY += 8;

  // Amount Paid
  doc.setFontSize(10);
  doc.text("Amount Paid:", labelX, finalY, { align: 'right' });
  doc.text(`${CURRENCY} ${order.totalAmount.toFixed(2)}`, valueX, finalY, { align: 'right' });

  doc.save(`Invoice-${invoiceNumber}.pdf`);
};
