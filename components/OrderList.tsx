
import React, { useEffect, useState } from 'react';
import { StorageService } from '../services/storageService';
import { generateInvoicePDF } from '../services/pdfService';
import { OrderWithDetails, Invoice, CURRENCY } from '../types';
import { FileText, Download, CheckCircle, Search } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

export const OrderList: React.FC = () => {
  const [orders, setOrders] = useState<OrderWithDetails[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const refreshData = () => {
    setOrders(StorageService.getAllOrdersWithDetails());
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleGenerateInvoice = (order: OrderWithDetails) => {
    // Always get the latest profile setting
    const currentCompanyProfile = StorageService.getCompanyProfile();

    if (order.invoice) {
        // Just regenerate PDF if invoice exists
        generateInvoicePDF(order, currentCompanyProfile, order.invoice.invoiceNumber);
        return;
    }

    const invoiceNumber = StorageService.getNextInvoiceNumber();
    const newInvoice: Invoice = {
        id: uuidv4(),
        invoiceNumber,
        orderId: order.id,
        issueDate: new Date().toISOString(),
        dueDate: new Date().toISOString(),
    };

    StorageService.saveInvoice(newInvoice);
    
    // Update local view immediately
    const updatedOrder = { ...order, invoice: newInvoice };
    generateInvoicePDF(updatedOrder, currentCompanyProfile, invoiceNumber);
    refreshData();
  };

  const filteredOrders = orders.filter(o => 
    o.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.id.includes(searchTerm) ||
    o.invoice?.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Order History</h2>
          <p className="text-gray-500">Manage orders and generate invoices.</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search orders..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none w-full md:w-64"
          />
        </div>
      </header>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase border-b">
              <tr>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Order Details</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4 text-right">Amount</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredOrders.map(order => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    {order.invoice ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <CheckCircle size={12} className="mr-1" /> Invoiced
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        Pending
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">#{order.id.slice(0, 8)}</div>
                    <div className="text-xs text-gray-500">{new Date(order.orderDate).toLocaleDateString()}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">{order.customer.name}</div>
                    <div className="text-xs text-gray-500">{order.customer.city}</div>
                  </td>
                  <td className="px-6 py-4 text-right font-medium text-gray-900">
                    {CURRENCY} {order.totalAmount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => handleGenerateInvoice(order)}
                      className={`inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                        order.invoice 
                          ? 'bg-gray-600 hover:bg-gray-700 focus:ring-gray-500' 
                          : 'bg-orange-600 hover:bg-orange-700 focus:ring-orange-500'
                      }`}
                    >
                      {order.invoice ? (
                        <>
                          <Download size={14} className="mr-1.5" /> Download PDF
                        </>
                      ) : (
                        <>
                          <FileText size={14} className="mr-1.5" /> Generate Invoice
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-gray-500">
                    No orders found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
