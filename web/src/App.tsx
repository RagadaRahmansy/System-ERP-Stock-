import React, { useState, useEffect } from 'react';
import { Search, Bell, LogOut, ShieldAlert } from 'lucide-react';
import { Navigation } from './components/Navigation';
import { Dashboard } from './components/Dashboard';
import { ReceiveForm } from './components/ReceiveForm';
import { QcApproval } from './components/QcApproval';
import { IssueForm } from './components/IssueForm';
import { ProductForm } from './components/ProductForm';
import { Reports } from './components/Reports';
import { Settings } from './components/Settings';
import { Login } from './components/Login';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard'); // sidebar tabs
  const [topTab, setTopTab] = useState('dashboard'); // top nav tabs
  const [user, setUser] = useState<any | null>(null);

  // Restore session from localStorage on load
  useEffect(() => {
    const savedUser = localStorage.getItem('erp_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (userData: any) => {
    setUser(userData);
    localStorage.setItem('erp_user', JSON.stringify(userData));
    setActiveTab('dashboard');
    setTopTab('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('erp_user');
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  // RBAC Checking Component
  const ProtectedRoute = ({ allowedRoles, children }: { allowedRoles: string[], children: React.ReactNode }) => {
    if (!allowedRoles.includes(user.role) && !allowedRoles.includes('All')) {
      return (
        <div className="flex flex-col items-center justify-center h-96 text-center bg-white rounded-[24px] shadow-sm border border-gray-100 p-8">
          <ShieldAlert size={64} className="text-red-400 mb-4" />
          <h2 className="text-2xl font-bold text-[#2b3674]">Akses Ditolak</h2>
          <p className="text-gray-500 mt-2 font-medium">Role Anda ({user.role}) tidak memiliki izin untuk mengakses modul ini.</p>
          <button onClick={() => setActiveTab('dashboard')} className="mt-6 bg-blue-50 text-blue-600 font-bold py-2.5 px-6 rounded-xl hover:bg-blue-100 transition-colors">
            Kembali ke Dashboard
          </button>
        </div>
      );
    }
    return <>{children}</>;
  };

  const renderContent = () => {
    if (topTab === 'reports') return <ProtectedRoute allowedRoles={['Manager']}><Reports /></ProtectedRoute>;
    if (topTab === 'settings') return <ProtectedRoute allowedRoles={['All']}><Settings user={user} setUser={handleLogin} /></ProtectedRoute>;

    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'receive': return <ProtectedRoute allowedRoles={['Manager', 'Operator']}><ReceiveForm onSuccess={() => setActiveTab('dashboard')} /></ProtectedRoute>;
      case 'qc': return <ProtectedRoute allowedRoles={['Manager', 'QC']}><QcApproval /></ProtectedRoute>;
      case 'issue': return <ProtectedRoute allowedRoles={['Manager', 'Operator']}><IssueForm onSuccess={() => setActiveTab('dashboard')} /></ProtectedRoute>;
      case 'products': return <ProtectedRoute allowedRoles={['Manager']}><ProductForm onSuccess={() => setActiveTab('dashboard')} /></ProtectedRoute>;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="h-screen flex overflow-hidden bg-[#f4f7fe] font-sans">
      <Navigation 
        activeTab={topTab === 'dashboard' ? activeTab : ('' as any)} 
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setTopTab('dashboard'); // Reset top tab when sidebar is clicked
        }} 
        userRole={user.role}
      />

      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* FoxManager Style Topbar */}
        <header className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-8 z-10 shrink-0">
          <div className="flex space-x-8 text-sm font-semibold text-gray-500">
            <span 
              onClick={() => setTopTab('dashboard')}
              className={`cursor-pointer ${topTab === 'dashboard' ? 'text-[#2b3674] border-b-2 border-blue-500 pb-1' : 'hover:text-gray-900'}`}
            >
              Dashboard View
            </span>
            {user.role === 'Manager' && (
              <span 
                onClick={() => setTopTab('reports')}
                className={`cursor-pointer ${topTab === 'reports' ? 'text-[#2b3674] border-b-2 border-blue-500 pb-1' : 'hover:text-gray-900'}`}
              >
                Reports
              </span>
            )}
            <span 
              onClick={() => setTopTab('settings')}
              className={`cursor-pointer ${topTab === 'settings' ? 'text-[#2b3674] border-b-2 border-blue-500 pb-1' : 'hover:text-gray-900'}`}
            >
              Settings
            </span>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input type="text" placeholder="Search..." className="bg-[#f4f7fe] rounded-full pl-10 pr-4 py-2.5 text-sm w-56 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow" />
            </div>
            <div className="text-right hidden sm:block">
              <div className="text-sm font-bold text-[#2b3674] leading-tight">{user.fullName}</div>
              <div className="text-xs font-semibold text-blue-500">{user.role}</div>
            </div>
            
            <div className="flex items-center gap-4 border-l border-gray-100 pl-4 ml-2">
              <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold shadow-md">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-2 text-gray-400 hover:text-red-500 transition-colors p-2 rounded-xl hover:bg-red-50"
                title="Keluar (Logout)"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-8">
          <div className="max-w-[1600px] mx-auto">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
}
