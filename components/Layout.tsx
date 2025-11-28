
import React from 'react';
import { LayoutDashboard, PlusCircle, List, Upload, FileText, Settings } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const NavItem = ({ to, icon: Icon, label, active }: { to: string, icon: any, label: string, active: boolean }) => (
  <Link
    to={to}
    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
      active 
        ? 'bg-orange-600 text-white' 
        : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600'
    }`}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </Link>
);

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-lg fixed h-full z-10 hidden md:block">
        <div className="p-6 border-b">
          <h1 className="text-2xl font-bold text-orange-600 flex items-center">
            <FileText className="mr-2" />
            TrendyInvoice
          </h1>
          <p className="text-xs text-gray-500 mt-1">UAE VAT Compliant</p>
        </div>
        <nav className="p-4 space-y-2">
          <NavItem to="/" icon={LayoutDashboard} label="Dashboard" active={location.pathname === '/'} />
          <NavItem to="/new-order" icon={PlusCircle} label="New Order" active={location.pathname === '/new-order'} />
          <NavItem to="/orders" icon={List} label="Order History" active={location.pathname === '/orders'} />
          <NavItem to="/import" icon={Upload} label="Import Excel" active={location.pathname === '/import'} />
        </nav>
        <div className="absolute bottom-0 w-full p-4 border-t">
          <Link to="/settings" className={`flex items-center space-x-3 px-4 py-2 rounded-lg transition-colors ${location.pathname === '/settings' ? 'text-orange-600 bg-orange-50' : 'text-gray-500 hover:text-orange-600'}`}>
            <Settings size={18} />
            <span className="text-sm">Settings</span>
          </Link>
        </div>
      </aside>

      {/* Mobile Header (visible on small screens) */}
      <div className="md:hidden fixed top-0 w-full bg-white shadow-sm z-20 p-4 flex justify-between items-center">
        <span className="font-bold text-orange-600">TrendyInvoice</span>
        {/* Simple hamburger placeholder */}
        <Link to="/settings">
          <Settings size={20} className="text-gray-600" />
        </Link>
      </div>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-4 md:p-8 pt-20 md:pt-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
};
