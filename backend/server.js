
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mysql = require('mysql2/promise');
const { v4: uuidv4 } = require('uuid');
const { generateInvoicePDF } = require('./invoiceGenerator');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
// Increase limit for Base64 image uploads
app.use(bodyParser.json({ limit: '1mb' }));
app.use(express.static('public')); // Serve generated PDFs

// Database Connection Pool
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'trendyol_invoice_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Constants
const VAT_RATE = 0.05;

// --- API ROUTES ---

// 1. Create Order
app.post('/api/orders', async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const { customer, items } = req.body;
        
        // A. Handle Customer (Create or Update based on email/phone matching logic in real app)
        // Here we just create a new one for simplicity or use existing ID if provided
        let customerId = customer.id || uuidv4();
        
        // Simple upsert simulation
        const [existing] = await connection.execute('SELECT id FROM customers WHERE id = ?', [customerId]);
        if (existing.length === 0) {
             await connection.execute(
                'INSERT INTO customers (id, name, email, phone, address, city, trn) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [customerId, customer.name, customer.email, customer.phone, customer.address, customer.city, customer.trn]
            );
        }

        // B. Calculate Totals
        let subtotal = 0;
        items.forEach(item => {
            subtotal += (item.quantity * item.unitPrice);
        });
        const vatTotal = subtotal * VAT_RATE;
        const totalAmount = subtotal + vatTotal;

        // C. Create Order
        const orderId = uuidv4();
        const orderDate = new Date();
        await connection.execute(
            'INSERT INTO orders (id, customer_id, order_date, status, subtotal, vat_total, total_amount) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [orderId, customerId, orderDate, 'pending', subtotal, vatTotal, totalAmount]
        );

        // D. Create Order Items
        for (const item of items) {
            await connection.execute(
                'INSERT INTO order_items (id, order_id, description, quantity, unit_price, sku) VALUES (?, ?, ?, ?, ?, ?)',
                [uuidv4(), orderId, item.description, item.quantity, item.unitPrice, item.sku]
            );
        }

        await connection.commit();
        res.status(201).json({ message: 'Order created successfully', orderId });

    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({ error: 'Failed to create order' });
    } finally {
        connection.release();
    }
});

// 2. Generate Invoice
app.post('/api/invoices/:orderId', async (req, res) => {
    try {
        const { orderId } = req.params;
        const { companyProfile } = req.body; // Accept optional company profile override

        // Check if invoice already exists
        const [existing] = await pool.execute('SELECT * FROM invoices WHERE order_id = ?', [orderId]);
        if (existing.length > 0) {
            return res.json({ message: 'Invoice already exists', invoice: existing[0] });
        }

        // Fetch Order Data
        const [orders] = await pool.execute(`
            SELECT o.*, c.name, c.address, c.city, c.trn, c.phone, c.email 
            FROM orders o 
            JOIN customers c ON o.customer_id = c.id 
            WHERE o.id = ?
        `, [orderId]);

        if (orders.length === 0) return res.status(404).json({ error: 'Order not found' });
        const order = orders[0];

        const [items] = await pool.execute('SELECT * FROM order_items WHERE order_id = ?', [orderId]);
        order.items = items;

        // Generate Invoice Number (INV-YYYY-XXXX)
        const year = new Date().getFullYear();
        const [countResult] = await pool.execute('SELECT COUNT(*) as count FROM invoices WHERE YEAR(created_at) = ?', [year]);
        const count = countResult[0].count + 1;
        const invoiceNumber = `INV-${year}-${count.toString().padStart(4, '0')}`;

        // Generate PDF
        const pdfFileName = `Invoice-${invoiceNumber}.pdf`;
        const pdfPath = path.join(__dirname, 'public', 'invoices', pdfFileName);
        
        // Ensure directory exists
        fs.mkdirSync(path.dirname(pdfPath), { recursive: true });

        await generateInvoicePDF(order, invoiceNumber, pdfPath, companyProfile);

        // Save to DB
        const invoiceId = uuidv4();
        await pool.execute(
            'INSERT INTO invoices (id, order_id, invoice_number, issue_date, pdf_path) VALUES (?, ?, ?, ?, ?)',
            [invoiceId, orderId, invoiceNumber, new Date(), `/invoices/${pdfFileName}`]
        );

        res.status(201).json({ 
            message: 'Invoice generated', 
            invoiceNumber, 
            url: `/invoices/${pdfFileName}` 
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to generate invoice' });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
