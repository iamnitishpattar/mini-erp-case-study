import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';

import AppLayout from './components/Layout/AppLayout';
import ProtectedRoute from './components/Layout/ProtectedRoute';

import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';

import CustomerListPage from './pages/customers/CustomerListPage';
import CustomerFormPage from './pages/customers/CustomerFormPage';
import CustomerDetailPage from './pages/customers/CustomerDetailPage';

import ProductListPage from './pages/products/ProductListPage';
import ProductFormPage from './pages/products/ProductFormPage';
import ProductDetailPage from './pages/products/ProductDetailPage';

import ChallanListPage from './pages/challans/ChallanListPage';
import ChallanCreatePage from './pages/challans/ChallanCreatePage';
import ChallanDetailPage from './pages/challans/ChallanDetailPage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          
          <Route path="/" element={<AppLayout />}>
            <Route index element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            } />
            
            {/* Customers */}
            <Route path="customers" element={
              <ProtectedRoute>
                <CustomerListPage />
              </ProtectedRoute>
            } />
            <Route path="customers/new" element={
              <ProtectedRoute roles={['ADMIN', 'SALES']}>
                <CustomerFormPage />
              </ProtectedRoute>
            } />
            <Route path="customers/:id/edit" element={
              <ProtectedRoute roles={['ADMIN', 'SALES']}>
                <CustomerFormPage />
              </ProtectedRoute>
            } />
            <Route path="customers/:id" element={
              <ProtectedRoute>
                <CustomerDetailPage />
              </ProtectedRoute>
            } />

            {/* Products */}
            <Route path="products" element={
              <ProtectedRoute>
                <ProductListPage />
              </ProtectedRoute>
            } />
            <Route path="products/low-stock" element={
              <ProtectedRoute>
                <ProductListPage />
              </ProtectedRoute>
            } />
            <Route path="products/new" element={
              <ProtectedRoute roles={['ADMIN', 'WAREHOUSE']}>
                <ProductFormPage />
              </ProtectedRoute>
            } />
            <Route path="products/:id/edit" element={
              <ProtectedRoute roles={['ADMIN', 'WAREHOUSE']}>
                <ProductFormPage />
              </ProtectedRoute>
            } />
            <Route path="products/:id" element={
              <ProtectedRoute>
                <ProductDetailPage />
              </ProtectedRoute>
            } />

            {/* Challans */}
            <Route path="challans" element={
              <ProtectedRoute>
                <ChallanListPage />
              </ProtectedRoute>
            } />
            <Route path="challans/new" element={
              <ProtectedRoute roles={['ADMIN', 'SALES']}>
                <ChallanCreatePage />
              </ProtectedRoute>
            } />
            <Route path="challans/:id" element={
              <ProtectedRoute>
                <ChallanDetailPage />
              </ProtectedRoute>
            } />
          </Route>
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
