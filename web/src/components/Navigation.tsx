import React from 'react';
import { LayoutDashboard, FileDown, ShieldCheck, FileUp, Database } from 'lucide-react';

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userRole: string;
}

export function Navigation({ activeTab, setActiveTab, userRole }: NavigationProps) {
  const menuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['Manager', 'QC', 'Operator'] },
    { id: 'products', icon: Database, label: 'Master Produk', roles: ['Manager'] },
    { id: 'receive', icon: FileDown, label: 'Penerimaan (IN)', roles: ['Manager', 'Operator'] },
    { id: 'qc', icon: ShieldCheck, label: 'QC Approval', roles: ['Manager', 'QC'] },
    { id: 'issue', icon: FileUp, label: 'Pengeluaran (OUT)', roles: ['Manager', 'Operator'] },
  ];

  const filteredTabs = menuItems.filter(item => item.roles.includes(userRole));

  return (
    <aside className="w-[280px] bg-white border-r border-gray-100 flex flex-col hidden lg:flex h-full shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-20">
      <div className="h-24 flex items-center px-8">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center">
            <span className="text-white font-bold text-lg leading-none">P</span>
          </div>
          <span className="font-bold text-xl text-[#2b3674] tracking-tight">Paint<span className="text-blue-500">ERP</span></span>
        </div>
      </div>
      
      <div className="px-6 mb-6">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>
          <input type="text" placeholder="Search menu..." className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-xl leading-5 bg-gray-50 text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-colors" />
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto py-2">
        <nav className="px-4 space-y-1">
          {filteredTabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full flex items-center px-4 py-3.5 rounded-2xl text-sm font-semibold transition-all ${
                  activeTab === tab.id 
                    ? 'bg-blue-50 text-blue-600 shadow-[0_4px_12px_rgba(59,130,246,0.1)]' 
                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <span className={`mr-4 ${activeTab === tab.id ? 'text-blue-600' : 'text-gray-400'}`}>
                  <Icon size={20} />
                </span>
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
