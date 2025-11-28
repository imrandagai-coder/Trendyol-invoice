
import { CompanyProfile } from './types';

export const COMPANY_PROFILE: CompanyProfile = {
  name: "LINES & CO",
  address: "Business Centre, Sharjah Publishing City Free Zone",
  city: "Sharjah",
  country: "United Arab Emirates",
  phone: "",
  email: "sales@linesandco.ae",
  trn: "",
  // Default is empty, allowing logic to fallback or user to upload
  logoUrl: "" 
};

export const STORAGE_KEYS = {
  CUSTOMERS: 'app_customers',
  ORDERS: 'app_orders',
  INVOICES: 'app_invoices',
  COMPANY_PROFILE: 'app_company_profile'
};
