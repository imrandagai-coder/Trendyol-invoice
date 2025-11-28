
import React, { useState, useEffect } from 'react';
import { StorageService } from '../services/storageService';
import { CompanyProfile } from '../types';
import { Save, Upload } from 'lucide-react';

export const Settings: React.FC = () => {
  const [profile, setProfile] = useState<CompanyProfile>(StorageService.getCompanyProfile());
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 500000) { // 500kb limit
        setMessage({ type: 'error', text: 'Image size too large. Max 500KB.' });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfile({ ...profile, logoUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      StorageService.saveCompanyProfile(profile);
      setMessage({ type: 'success', text: 'Settings saved successfully!' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to save settings.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header>
        <h2 className="text-2xl font-bold text-gray-800">Settings</h2>
        <p className="text-gray-500">Manage company details and invoice branding.</p>
      </header>

      {message && (
        <div className={`p-4 rounded-lg ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Company Details */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold mb-4 text-orange-600 border-b pb-2">Company Profile</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
              <input required name="name" value={profile.name} onChange={handleChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input required name="email" value={profile.email} onChange={handleChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input required name="address" value={profile.address} onChange={handleChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
              <input required name="city" value={profile.city} onChange={handleChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
              <input required name="country" value={profile.country} onChange={handleChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" />
            </div>
             <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone (Optional)</label>
              <input name="phone" value={profile.phone} onChange={handleChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" />
            </div>
             <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">TRN (Tax ID)</label>
              <input name="trn" value={profile.trn} onChange={handleChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" />
            </div>
          </div>
        </div>

        {/* Logo Upload */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold mb-4 text-orange-600 border-b pb-2">Branding</h3>
          
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">Company Logo</label>
              <p className="text-xs text-gray-500 mb-4">Upload a PNG or JPG file. This will appear on the top left of your invoices.</p>
              
              <div className="relative">
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden" 
                  id="logo-upload"
                />
                <label 
                  htmlFor="logo-upload"
                  className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 cursor-pointer"
                >
                  <Upload size={16} className="mr-2" />
                  Choose File
                </label>
              </div>
            </div>

            <div className="w-full md:w-64 flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-200 rounded-lg bg-gray-50 h-40">
              {profile.logoUrl ? (
                <img src={profile.logoUrl} alt="Logo Preview" className="max-h-full max-w-full object-contain" />
              ) : (
                <span className="text-gray-400 text-sm">No logo uploaded</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button 
            type="submit" 
            disabled={loading}
            className="flex items-center space-x-2 bg-orange-600 text-white px-8 py-3 rounded-lg hover:bg-orange-700 transition shadow-md font-medium disabled:opacity-50"
          >
            <Save size={20} />
            <span>{loading ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
