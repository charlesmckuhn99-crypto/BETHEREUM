import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import {
  LayoutDashboard,
  ArrowLeftRight,
  Shield,
  Users,
  LogOut,
  Menu,
  X,
  Building2,
  FileText,
  Send,
  ShoppingCart,
  Wallet,
  FileWarning,
  DollarSign,
  Globe
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function DashboardLayout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/account', icon: Wallet, label: 'Account' },
    { path: '/transactions', icon: ArrowLeftRight, label: 'Transactions' },
    { path: '/collateral', icon: Shield, label: 'Exempt Securities' },
    { path: '/marketplace', icon: ShoppingCart, label: 'Trading' },
    { path: '/documents', icon: FileText, label: 'Documents' },
  ];

  if (user?.role === 'admin') {
    navItems.push({ path: '/users', icon: Users, label: 'Users' });
    navItems.push({ path: '/admin/transfer', icon: Send, label: 'Transfer' });
  }
  
  navItems.push({ path: '/membership', icon: DollarSign, label: 'Membership' });
  navItems.push({ path: '/treasury', icon: Flag, label: 'Treasury Direct' });
  navItems.push({ path: '/routing', icon: Globe, label: 'Bank Routing' });
  navItems.push({ path: '/email-verification', icon: Mail, label: 'Encrypted Email' });
  navItems.push({ path: '/frb-circulars', icon: FileText, label: 'FRB Circulars' });
  navItems.push({ path: '/legal-terms', icon: FileWarning, label: 'Legal Terms' });

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#09090b' }}>
      {/* Top bar */}
      <div
        className="fixed top-0 left-0 right-0 h-16 border-b flex items-center justify-between px-6 z-20"
        style={{
          backgroundColor: '#121214',
          borderColor: '#27272a'
        }}
      >
        <div className="flex items-center gap-4">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-zinc-400 hover:text-zinc-200 transition-colors"
            data-testid="sidebar-toggle"
          >
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <div className="flex items-center gap-2">
            <Building2 className="text-blue-500" size={28} />
            <h1 className="text-xl font-semibold" style={{ fontFamily: 'Manrope' }}>
              RepoFlow
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-sm font-medium text-zinc-200">{user?.full_name}</div>
            <div className="text-xs text-zinc-500 uppercase tracking-wider">{user?.role}</div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="text-zinc-400 hover:text-zinc-200"
            data-testid="logout-button"
          >
            <LogOut size={18} />
          </Button>
        </div>
      </div>

      {/* Sidebar */}
      <div
        className={`fixed left-0 top-16 bottom-0 w-64 border-r transition-transform duration-300 z-10 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{
          backgroundColor: '#121214',
          borderColor: '#27272a'
        }}
        data-testid="sidebar"
      >
        <nav className="p-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-md transition-colors ${
                  isActive
                    ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                    : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'
                }`}
                data-testid={`nav-${item.label.toLowerCase()}`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Main content */}
      <div
        className={`pt-16 transition-all duration-300 ${
          sidebarOpen ? 'ml-64' : 'ml-0'
        }`}
      >
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}