import * as XLSX from 'xlsx';
import { v4 as uuidv4 } from 'uuid';
import { Order, Customer, OrderItem, DEFAULT_VAT_RATE } from '../types';

interface ExcelRow {
  CustomerName: string;
  CustomerEmail: string;
  CustomerPhone: string;
  Address: string;
  City: string;
  Product: string;
  Quantity: number;
  Price: number;
  SKU?: string;
  TRN?: string;
}

export const parseExcelOrders = (file: File): Promise<{ orders: Order[]; customers: Customer[] }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json<ExcelRow>(sheet);

        // Group items by Customer to create Orders
        // Note: For simplicity, this assumes 1 row = 1 item. 
        // We will group by CustomerEmail or Name to form single orders.
        
        const customerMap = new Map<string, Customer>();
        const orderItemsMap = new Map<string, OrderItem[]>();

        jsonData.forEach(row => {
          if (!row.CustomerName) return;

          const customerId = uuidv4(); // In real app, check for existing customer by email
          
          // Use Email or Name as key for grouping
          const groupKey = row.CustomerEmail || row.CustomerName;

          let customer: Customer;
          
          // Check if we've already processed this customer in this batch
          // (This logic is simplified for the demo)
          const existing = Array.from(customerMap.values()).find(c => c.name === row.CustomerName);
          
          if (existing) {
            customer = existing;
          } else {
             customer = {
              id: customerId,
              name: row.CustomerName,
              email: row.CustomerEmail || '',
              phone: row.CustomerPhone || '',
              address: row.Address || '',
              city: row.City || 'Dubai',
              trn: row.TRN
            };
            customerMap.set(groupKey, customer);
          }

          const item: OrderItem = {
            id: uuidv4(),
            description: row.Product,
            quantity: Number(row.Quantity) || 1,
            unitPrice: Number(row.Price) || 0,
            sku: row.SKU
          };

          const currentItems = orderItemsMap.get(customer.id) || [];
          currentItems.push(item);
          orderItemsMap.set(customer.id, currentItems);
        });

        const orders: Order[] = [];
        const customers: Customer[] = Array.from(customerMap.values());

        orderItemsMap.forEach((items, customerId) => {
          const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
          const vatTotal = subtotal * DEFAULT_VAT_RATE;
          
          orders.push({
            id: uuidv4(),
            customerId: customerId,
            orderDate: new Date().toISOString(),
            status: 'pending',
            items: items,
            subtotal,
            vatTotal,
            totalAmount: subtotal + vatTotal
          });
        });

        resolve({ orders, customers });

      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = (err) => reject(err);
    reader.readAsBinaryString(file);
  });
};