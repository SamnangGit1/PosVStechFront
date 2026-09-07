import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainContent from './layouts/MainContent';
const Dashboard = lazy(() => import('./page/Dashboard'));
const Login = lazy(() => import('../src/auth/Login'));
import ProtectedRoute from '../src/auth/ProtectedRoute';
const Brands = lazy(() => import('./page/Brands'));
const Categories = lazy(() => import('./page/Category'));
const Customers = lazy(() => import('./page/Customer'));
const SaleTransactionApp = lazy(() => import('./page/Transaction'));
const ProductManagement = lazy(() => import('./page/Product'));
const PurchaseManagement = lazy(() => import('./page/Purchase'));
const StaffManagement = lazy(() => import('./page/Staff'));
const VendorForm = lazy(() => import('./page/Vendor'));
const SettingsPage = lazy(() => import('./page/setting'));
const UserManagement = lazy(() => import('./page/User'));
const UserPermissionsPage = lazy(() => import('./page/UserPermissions'));
const PromotionApp = lazy(() => import('./page/Promotion'));
const ReportDashboard = lazy(() => import('./page/ReportDashboard'));
import authService from './auth/authService';
import { LanguageProvider } from './context/LanguageContext';
import { ToastProvider } from './context/ToastContext';

function App() {
  const isAuthenticated = () => authService.isAuthenticated();

  return (
    <LanguageProvider>
      <ToastProvider>
      <BrowserRouter>
        <Suspense fallback={<div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', fontFamily: 'sans-serif' }}>Loading…</div>}>
        <Routes>
        <Route
          path="/login"
          element={
            isAuthenticated() ? (
              <Navigate to="/MainContent/Dashboard" replace />
            ) : (
              <Login />
            )
          }
        />

        <Route
          path="/"
          element={<Navigate to={isAuthenticated() ? '/MainContent/Dashboard' : '/login'} replace />}
        />

        <Route
          path="/MainContent"
          element={
            <ProtectedRoute>
              <MainContent />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="Dashboard" replace />} />
          <Route path="Dashboard" element={<Dashboard />} />
          <Route path="Brands" element={<Brands />} />
          <Route path="Categories" element={<Categories />} />
          <Route path="Customers" element={<Customers />} />
          <Route path="Transaction" element={<SaleTransactionApp />} />
          <Route path="Products" element={<ProductManagement />} />
          <Route path="Purchase" element={<PurchaseManagement />} />
          <Route path="Staff" element={<StaffManagement />} />
          <Route path="Vendors" element={<VendorForm />} />
          <Route path="Settings" element={<SettingsPage />} />
          <Route path="Users" element={<UserManagement />} />
          <Route path="UserPermissions" element={<UserPermissionsPage />} />
          <Route path="Promotions" element={<PromotionApp />} />
          <Route path="Reports" element={<ReportDashboard />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
        </Suspense>
      </BrowserRouter>
      </ToastProvider>
    </LanguageProvider>
  );
}

export default App;
