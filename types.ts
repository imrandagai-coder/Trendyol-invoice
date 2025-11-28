export interface Customer {
  id: string;
  name: string;
  email: string;
  address: string;
  city: string;
  phone: string;
  trn?: string; // Tax Registration Number (optional for B2C)
}

export interface OrderItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  sku?: string;
}

export interface Order {
  id: string;
  customerId: string;
  orderDate: string; // ISO String
  status: 'pending' | 'completed' | 'cancelled';
  items: OrderItem[];
  subtotal: number;
  vatTotal: number;
  totalAmount: number;
}

export interface Invoice {
  id: string; // Internal UUID
  invoiceNumber: string; // Readable format e.g., INV-2024-001
  orderId: string;
  issueDate: string;
  dueDate: string;
  pdfUrl?: string; // In a real app, this would be a cloud URL. Here we generate on fly.
}

// Composite type for display
export interface OrderWithDetails extends Order {
  customer: Customer;
  invoice?: Invoice;
}

export interface CompanyProfile {
  name: string;
  address: string;
  city: string;
  country: string;
  phone: string;
  email: string;
  trn: string; // Company Tax ID
  logoUrl?: string;
}

export const DEFAULT_VAT_RATE = 0.05; // UAE 5% VAT
export const CURRENCY = 'AED';