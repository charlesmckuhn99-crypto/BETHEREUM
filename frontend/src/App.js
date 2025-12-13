import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Dashboard from '@/pages/Dashboard';
import Transactions from '@/pages/Transactions';
import TransactionDetail from '@/pages/TransactionDetail';
import CreateTransaction from '@/pages/CreateTransaction';
import Collateral from '@/pages/Collateral';
import Users from '@/pages/Users';
import Documents from '@/pages/Documents';
import DocumentDetail from '@/pages/DocumentDetail';
import PaymentSuccess from '@/pages/PaymentSuccess';
import AdminTransfer from '@/pages/AdminTransfer';
import LegalTerms from '@/pages/LegalTerms';
import AccountDashboard from '@/pages/AccountDashboard';
import Marketplace from '@/pages/Marketplace';
import FeeStructure from '@/pages/FeeStructure';
import BankRouting from '@/pages/BankRouting';
import Membership from '@/pages/Membership';
import TreasuryDirect from '@/pages/TreasuryDirect';
import FRBCirculars from '@/pages/FRBCirculars';
import EmailVerification from '@/pages/EmailVerification';
import DashboardLayout from '@/components/DashboardLayout';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import '@/App.css';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#09090b' }}>
        <div className="text-zinc-400">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/transactions" element={<Transactions />} />
                    <Route path="/transactions/new" element={<CreateTransaction />} />
                    <Route path="/transactions/:id" element={<TransactionDetail />} />
                    <Route path="/collateral" element={<Collateral />} />
                    <Route path="/users" element={<Users />} />
                    <Route path="/documents" element={<Documents />} />
                    <Route path="/documents/:id" element={<DocumentDetail />} />
                    <Route path="/payment-success" element={<PaymentSuccess />} />
                    <Route path="/admin/transfer" element={<AdminTransfer />} />
                    <Route path="/legal-terms" element={<LegalTerms />} />
                    <Route path="/account" element={<AccountDashboard />} />
                    <Route path="/marketplace" element={<Marketplace />} />
                    <Route path="/fees" element={<FeeStructure />} />
                    <Route path="/routing" element={<BankRouting />} />
                    <Route path="/membership" element={<Membership />} />
                    <Route path="/treasury" element={<TreasuryDirect />} />
                    <Route path="/frb-circulars" element={<FRBCirculars />} />
                    <Route path="/email-verification" element={<EmailVerification />} />
                  </Routes>
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
        </Routes>
        <Toaster position="top-right" theme="dark" />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;