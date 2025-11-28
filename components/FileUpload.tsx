import React, { useState } from 'react';
import { UploadCloud, Check, AlertCircle, Loader2 } from 'lucide-react';
import { parseExcelOrders } from '../services/excelService';
import { StorageService } from '../services/storageService';
import { useNavigate } from 'react-router-dom';

export const FileUpload: React.FC = () => {
  const navigate = useNavigate();
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successCount, setSuccessCount] = useState<number | null>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = async (file: File) => {
    setLoading(true);
    setError(null);
    setSuccessCount(null);

    try {
      const { orders, customers } = await parseExcelOrders(file);
      
      if (orders.length === 0) {
        throw new Error("No valid orders found in the file. Please check columns: CustomerName, Product, Price.");
      }

      // Save to storage
      customers.forEach(c => StorageService.saveCustomer(c));
      orders.forEach(o => StorageService.saveOrder(o));

      setSuccessCount(orders.length);
      
      // Delay to show success before redirect
      setTimeout(() => {
        navigate('/orders');
      }, 2000);
      
    } catch (err: any) {
      setError(err.message || "Failed to process file. Please ensure it's a valid Excel/CSV.");
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <header>
        <h2 className="text-2xl font-bold text-gray-800">Import Orders</h2>
        <p className="text-gray-500">Bulk upload orders from Trendyol excel exports.</p>
      </header>

      <div 
        className={`relative flex flex-col items-center justify-center w-full h-64 rounded-2xl border-2 border-dashed transition-all bg-white
          ${dragActive ? 'border-orange-500 bg-orange-50' : 'border-gray-300'}
          ${loading ? 'opacity-50 pointer-events-none' : ''}
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input 
          id="file-upload" 
          type="file" 
          className="absolute w-full h-full opacity-0 cursor-pointer"
          accept=".xlsx, .xls, .csv"
          onChange={handleChange}
        />
        
        {loading ? (
          <div className="flex flex-col items-center text-orange-600">
            <Loader2 className="animate-spin mb-3" size={48} />
            <p className="font-medium">Processing File...</p>
          </div>
        ) : successCount !== null ? (
          <div className="flex flex-col items-center text-green-600">
            <Check className="mb-3" size={48} />
            <p className="text-lg font-bold">Successfully imported {successCount} orders!</p>
            <p className="text-sm">Redirecting...</p>
          </div>
        ) : (
          <>
            <div className="p-4 bg-orange-100 rounded-full mb-4">
              <UploadCloud className="text-orange-600" size={32} />
            </div>
            <p className="text-lg font-medium text-gray-700 mb-1">Click to upload or drag and drop</p>
            <p className="text-sm text-gray-500">Excel (.xlsx) or CSV files supported</p>
          </>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
          <AlertCircle size={20} className="mr-2" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
        <h4 className="font-semibold text-blue-900 mb-2">Required Columns</h4>
        <p className="text-sm text-blue-800 mb-2">Ensure your Excel file has the following headers (case sensitive):</p>
        <div className="flex flex-wrap gap-2">
            {['CustomerName', 'Address', 'City', 'Product', 'Quantity', 'Price', 'CustomerEmail (Optional)', 'TRN (Optional)'].map(col => (
                <span key={col} className="bg-white px-2 py-1 rounded text-xs font-mono text-blue-600 border border-blue-100">{col}</span>
            ))}
        </div>
      </div>
    </div>
  );
};