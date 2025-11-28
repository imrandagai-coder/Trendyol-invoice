
import { Customer, Order, Invoice, OrderWithDetails, CompanyProfile } from '../types';
import { STORAGE_KEYS as KEYS, COMPANY_PROFILE as DEFAULT_PROFILE } from '../constants';

// Helper to simulate delay for "async" operations
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const StorageService = {
  getCustomers: (): Customer[] => {
    const data = localStorage.getItem(KEYS.CUSTOMERS);
    return data ? JSON.parse(data) : [];
  },

  saveCustomer: (customer: Customer): void => {
    const customers = StorageService.getCustomers();
    const existing = customers.findIndex(c => c.id === customer.id);
    if (existing >= 0) {
      customers[existing] = customer;
    } else {
      customers.push(customer);
    }
    localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify(customers));
  },

  getOrders: (): Order[] => {
    const data = localStorage.getItem(KEYS.ORDERS);
    return data ? JSON.parse(data) : [];
  },

  saveOrder: (order: Order): void => {
    const orders = StorageService.getOrders();
    orders.push(order);
    localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
  },

  getInvoices: (): Invoice[] => {
    const data = localStorage.getItem(KEYS.INVOICES);
    return data ? JSON.parse(data) : [];
  },

  saveInvoice: (invoice: Invoice): void => {
    const invoices = StorageService.getInvoices();
    invoices.push(invoice);
    localStorage.setItem(KEYS.INVOICES, JSON.stringify(invoices));
  },

  // Complex getter for UI
  getAllOrdersWithDetails: (): OrderWithDetails[] => {
    const orders = StorageService.getOrders();
    const customers = StorageService.getCustomers();
    const invoices = StorageService.getInvoices();

    return orders.map(order => {
      const customer = customers.find(c => c.id === order.customerId) || {
        id: 'unknown',
        name: 'Unknown Customer',
        email: '',
        address: '',
        city: '',
        phone: ''
      };
      const invoice = invoices.find(i => i.orderId === order.id);
      
      // Sort by date descending
      return { ...order, customer, invoice };
    }).sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());
  },

  getNextInvoiceNumber: (): string => {
    const invoices = StorageService.getInvoices();
    const count = invoices.length + 1;
    const year = new Date().getFullYear();
    // Format: INV-2024-0001
    return `INV-${year}-${count.toString().padStart(4, '0')}`;
  },

  getCompanyProfile: (): CompanyProfile => {
    const data = localStorage.getItem(KEYS.COMPANY_PROFILE);
    return data ? JSON.parse(data) : DEFAULT_PROFILE;
  },

  saveCompanyProfile: (profile: CompanyProfile): void => {
    localStorage.setItem(KEYS.COMPANY_PROFILE, JSON.stringify(profile));
  },
  
  clearAll: () => {
      localStorage.removeItem(KEYS.CUSTOMERS);
      localStorage.removeItem(KEYS.ORDERS);
      localStorage.removeItem(KEYS.INVOICES);
      localStorage.removeItem(KEYS.COMPANY_PROFILE);
  }
};
