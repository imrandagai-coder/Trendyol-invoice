
import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { OrderForm } from './components/OrderForm';
import { OrderList } from './components/OrderList';
import { FileUpload } from './components/FileUpload';
import { Settings } from './components/Settings';

// Simple Not Found Component
const NotFound = () => (
  <div className="text-center py-20">
    <h2 className="text-2xl font-bold text-gray-700">404 - Page Not Found</h2>
    <p className="text-gray-500">The page you are looking for doesn't exist.</p>
  </div>
);

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/new-order" element={<OrderForm />} />
          <Route path="/orders" element={<OrderList />} />
          <Route path="/import" element={<FileUpload />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
