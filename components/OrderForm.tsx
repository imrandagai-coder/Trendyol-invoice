import React, { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Plus, Trash2, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Customer, Order, OrderItem, DEFAULT_VAT_RATE } from '../types';
import { StorageService } from '../services/storageService';

export const OrderForm: React.FC = () => {
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<Omit<Customer, 'id'>>({
    name: '', email: '', phone: '', address: '', city: 'Dubai', trn: ''
  });
  
  const [items, setItems] = useState<Omit<OrderItem, 'id'>[]>([
    { description: '', quantity: 1, unitPrice: 0 }
  ]);

  const handleCustomerChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setCustomer({ ...customer, [e.target.name]: e.target.value });
  };

  const handleItemChange = (index: number, field: keyof OrderItem, value: string | number) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const addItem = () => setItems([...items, { description: '', quantity: 1, unitPrice: 0 }]);
  
  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const calculateTotal = () => {
    const sub = items.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);
    return {
      subtotal: sub,
      vat: sub * DEFAULT_VAT_RATE,
      total: sub * (1 + DEFAULT_VAT_RATE)
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // 1. Create Customer
    const newCustomer: Customer = { ...customer, id: uuidv4() };
    StorageService.saveCustomer(newCustomer);

    // 2. Create Order
    const { subtotal, vat, total } = calculateTotal();
    const newOrder: Order = {
      id: uuidv4(),
      customerId: newCustomer.id,
      orderDate: new Date().toISOString(),
      status: 'pending',
      items: items.map(i => ({ ...i, id: uuidv4() })), // Assign IDs to items
      subtotal,
      vatTotal: vat,
      totalAmount: total
    };

    StorageService.saveOrder(newOrder);
    
    // Redirect
    navigate('/orders');
  };

  const totals = calculateTotal();

  return (
    <div className="max-w-4xl mx-auto">
      <header className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">New Manual Order</h2>
        <p className="text-gray-500">Enter customer details and items manually.</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Customer Section */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold mb-4 text-orange-600 border-b pb-2">Customer Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input required name="name" onChange={handleCustomerChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" placeholder="John Doe" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input required name="phone" onChange={handleCustomerChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" placeholder="+971..." />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input required name="address" onChange={handleCustomerChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" placeholder="Building, Street, Area" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
              <select name="city" onChange={handleCustomerChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none">
                <option value="Dubai">Dubai</option>
                <option value="Abu Dhabi">Abu Dhabi</option>
                <option value="Sharjah">Sharjah</option>
                <option value="Ajman">Ajman</option>
                <option value="Ras Al Khaimah">Ras Al Khaimah</option>
                <option value="Fujairah">Fujairah</option>
                <option value="Umm Al Quwain">Umm Al Quwain</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">TRN (Optional)</label>
              <input name="trn" onChange={handleCustomerChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" placeholder="Tax Registration Number" />
            </div>
          </div>
        </div>

        {/* Items Section */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-4 border-b pb-2">
            <h3 className="text-lg font-semibold text-orange-600">Order Items</h3>
            <button type="button" onClick={addItem} className="flex items-center text-sm text-green-600 hover:text-green-700 font-medium">
              <Plus size={16} className="mr-1" /> Add Item
            </button>
          </div>
          
          <div className="space-y-4">
            {items.map((item, index) => (
              <div key={index} className="flex flex-col md:flex-row gap-3 items-end bg-gray-50 p-3 rounded-lg">
                <div className="flex-1">
                  <label className="block text-xs font-medium text-gray-500 mb-1">Description</label>
                  <input required value={item.description} onChange={e => handleItemChange(index, 'description', e.target.value)} className="w-full p-2 border rounded-md" placeholder="Product name" />
                </div>
                <div className="w-24">
                  <label className="block text-xs font-medium text-gray-500 mb-1">Qty</label>
                  <input type="number" min="1" required value={item.quantity} onChange={e => handleItemChange(index, 'quantity', Number(e.target.value))} className="w-full p-2 border rounded-md" />
                </div>
                <div className="w-32">
                  <label className="block text-xs font-medium text-gray-500 mb-1">Unit Price</label>
                  <input type="number" min="0" step="0.01" required value={item.unitPrice} onChange={e => handleItemChange(index, 'unitPrice', Number(e.target.value))} className="w-full p-2 border rounded-md" />
                </div>
                <button type="button" onClick={() => removeItem(index)} className="p-2 text-red-500 hover:bg-red-50 rounded-md">
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-6 flex justify-end">
            <div className="w-64 space-y-2 text-right">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal:</span>
                <span>{totals.subtotal.toFixed(2)} AED</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>VAT (5%):</span>
                <span>{totals.vat.toFixed(2)} AED</span>
              </div>
              <div className="flex justify-between text-xl font-bold text-gray-800 pt-2 border-t">
                <span>Total:</span>
                <span>{totals.total.toFixed(2)} AED</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" className="flex items-center space-x-2 bg-orange-600 text-white px-8 py-3 rounded-lg hover:bg-orange-700 transition shadow-md font-medium">
            <Save size={20} />
            <span>Save Order</span>
          </button>
        </div>
      </form>
    </div>
  );
};