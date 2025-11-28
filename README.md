# Trendyol UAE Invoice Generator

This project consists of a React Frontend (running in the browser) and a Node.js Backend (provided in the `backend/` folder).

## Quick Start (Frontend Demo)
The frontend currently runs in "Offline Mode" using LocalStorage. You can create orders, upload Excel files, and generate PDFs immediately in the browser.

---

## Backend Setup (Node.js + MySQL)

To run the production-ready backend:

### 1. Prerequisites
- Node.js (v16+)
- MySQL Server

### 2. Database Setup
Execute the SQL script in your MySQL client:
```bash
mysql -u root -p < backend/schema.sql
```

### 3. Server Setup
Navigate to the backend folder and install dependencies:
```bash
cd backend
npm install
```

Create a `.env` file in the `backend` folder:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=trendyol_invoice_db
PORT=3001
```

### 4. Run Server
```bash
npm start
```
The API will be available at `http://localhost:3001`.

---

## API Documentation

### Create Order
**POST** `/api/orders`
```json
{
  "customer": {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+97150000000",
    "address": "Dubai Marina",
    "city": "Dubai",
    "trn": "" 
  },
  "items": [
    {
      "description": "Red T-Shirt",
      "quantity": 2,
      "unitPrice": 50.00,
      "sku": "TS-RED-M"
    }
  ]
}
```

### Generate Invoice
**POST** `/api/invoices/:orderId`
Response:
```json
{
  "message": "Invoice generated",
  "invoiceNumber": "INV-2024-0042",
  "url": "/invoices/Invoice-INV-2024-0042.pdf"
}
```