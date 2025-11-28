import React, { useEffect, useState } from 'react';
import { StorageService } from '../services/storageService';
import { OrderWithDetails, CURRENCY } from '../types';
import { DollarSign, ShoppingBag, FileCheck, AlertCircle } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, color }: any) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
    <div>
      <p className="text-sm text-gray-500 mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
    </div>
    <div className={`p-3 rounded-full ${color}`}>
      <Icon size={24} className="text-white" />
    </div>
  </div>
);

export const Dashboard: React.FC = () => {
  const [orders, setOrders] = useState<OrderWithDetails[]>([]);

  useEffect(() => {
    setOrders(StorageService.getAllOrdersWithDetails());
  }, []);

  const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalOrders = orders.length;
  const pendingInvoices = orders.filter(o => !o.invoice).length;
  const generatedInvoices = orders.filter(o => o.invoice).length;

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
        <p className="text-gray-500">Overview of your shop performance</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard 
          title="Total Revenue" 
          value={`${CURRENCY} ${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}`} 
          icon={DollarSign} 
          color="bg-green-500" 
        />
        <StatCard 
          title="Total Orders" 
          value={totalOrders} 
          icon={ShoppingBag} 
          color="bg-blue-500" 
        />
        <StatCard 
          title="Invoices Generated" 
          value={generatedInvoices} 
          icon={FileCheck} 
          color="bg-indigo-500" 
        />
        <StatCard 
          title="Pending Invoices" 
          value={pendingInvoices} 
          icon={AlertCircle} 
          color="bg-orange-500" 
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Recent Orders</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="text-gray-400 text-xs uppercase bg-gray-50">
              <tr>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {orders.slice(0, 5).map(order => (
                <tr key={order.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-gray-600">#{order.id.slice(0, 8)}</td>
                  <td className="px-4 py-3">{order.customer.name}</td>
                  <td className="px-4 py-3">{new Date(order.orderDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3 font-medium">{CURRENCY} {order.totalAmount.toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs ${order.invoice ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {order.invoice ? 'Invoiced' : 'Pending'}
                    </span>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-6 text-gray-500">No recent orders found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};