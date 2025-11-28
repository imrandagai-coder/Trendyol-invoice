
const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

// Helper to compile HTML
const compileTemplate = (templatePath, data) => {
    let html = fs.readFileSync(templatePath, 'utf8');
    
    // Config (Prefer passed companyProfile, else hardcoded default)
    const company = data.companyProfile || {
        name: "LINES & CO",
        address: "Business Centre, Sharjah Publishing City Free Zone",
        city: "Sharjah",
        country: "United Arab Emirates",
        email: "sales@linesandco.ae"
    };

    // Logo Logic
    let logoHtml = '';
    if (company.logoUrl && company.logoUrl.startsWith('data:image')) {
        // Embed Base64 image
        logoHtml = `<img src="${company.logoUrl}" style="max-height: 80px; max-width: 200px; display: block; margin-bottom: 10px;" alt="Logo" />`;
    } else {
        // Fallback Text
        logoHtml = `<h1>${company.name}</h1><p>Beauty Cosmetic Store</p>`;
    }
    html = html.replace('{{logoSection}}', logoHtml);

    // Company Details
    html = html.replace('{{companyName}}', company.name);
    html = html.replace('{{companyAddress}}', company.address);
    html = html.replace('{{companyCity}}', company.city);
    html = html.replace('{{companyCountry}}', company.country);
    html = html.replace('{{companyEmail}}', company.email);

    // Order Details
    html = html.replace('{{invoiceNumberSimple}}', data.invoiceNumber.replace('INV-', ''));
    html = html.replace(/{{date}}/g, new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }));
    
    // Customer Details
    html = html.replace(/{{customerName}}/g, data.order.name);
    html = html.replace(/{{customerAddress}}/g, data.order.address || '');
    html = html.replace(/{{customerCity}}/g, data.order.city || '');
    html = html.replace(/{{customerPhone}}/g, data.order.phone || '');
    
    // Items Row Generation
    const itemsHtml = data.order.items.map(item => `
        <tr>
            <td>${item.description}</td>
            <td>${item.quantity}</td>
            <td class="text-right">AED ${Number(item.unit_price).toFixed(2)}</td>
            <td class="text-right">AED ${(item.quantity * item.unit_price).toFixed(2)}</td>
        </tr>
    `).join('');
    
    html = html.replace('{{itemsRows}}', itemsHtml);
    html = html.replace('{{subtotal}}', Number(data.order.subtotal).toFixed(2));
    html = html.replace('{{vat}}', Number(data.order.vat_total).toFixed(2));
    html = html.replace(/{{total}}/g, Number(data.order.total_amount).toFixed(2));

    return html;
};

const generateInvoicePDF = async (order, invoiceNumber, outputPath, companyProfile) => {
    const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
    const page = await browser.newPage();

    const templatePath = path.join(__dirname, 'templates', 'invoice.html');
    const htmlContent = compileTemplate(templatePath, { order, invoiceNumber, companyProfile });

    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    
    await page.pdf({
        path: outputPath,
        format: 'A4',
        printBackground: true,
        margin: {
            top: '15mm',
            bottom: '15mm',
            left: '15mm',
            right: '15mm'
        }
    });

    await browser.close();
};

module.exports = { generateInvoicePDF };
