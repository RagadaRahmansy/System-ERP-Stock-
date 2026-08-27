import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import type { InventoryItem } from '../types';
import { Plus, TrendingUp, TrendingDown, DollarSign, Package, AlertCircle, CheckCircle2 } from 'lucide-react';

const API_BASE_URL = 'http://localhost:3000/api/inventory';

export function Dashboard() {
  const [batches, setBatches] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(API_BASE_URL)
      .then(res => res.json())
      .then(data => {
        setBatches(data);
        setLoading(false);
      })
      .catch(console.error);
  }, []);

  // Compute metrics
  const totalQty = batches.reduce((sum, b) => sum + b.currentQty, 0);
  const totalValue = batches.reduce((sum, b) => sum + (b.currentQty * (b.price || 0)), 0);
  const activeBatchesCount = batches.length;
  const pendingQcCount = batches.filter(b => b.qcStatus === 'Quarantined').length;
  const rejectedCount = batches.filter(b => b.qcStatus === 'Rejected').length;

  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
  
  const expiringBatches = batches.filter(b => new Date(b.expDate) <= thirtyDaysFromNow);

  const catCounts = {
    Resin: batches.filter(b => b.category === 'Resin').length,
    Pigment: batches.filter(b => b.category === 'Pigment').length,
    Solvent: batches.filter(b => b.category === 'Solvent').length,
    Additive: batches.filter(b => b.category === 'Additive').length,
  };

  // Fake chart data
  const barData = [
    { name: 'Sun', value: 1200 },
    { name: 'Mon', value: 1800 },
    { name: 'Tue', value: 2100 },
    { name: 'Wed', value: 2000 },
    { name: 'Thu', value: 2800 },
    { name: 'Fri', value: 2100 },
    { name: 'Sat', value: 1600 },
  ];

  const pieData = [
    { name: 'Resin', value: totalQty * 0.45 },
    { name: 'Pigment', value: totalQty * 0.25 },
    { name: 'Solvent', value: totalQty * 0.20 },
    { name: 'Additive', value: totalQty * 0.10 },
  ];
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];

  const CardHeader = ({ title, value, icon, colorClass, trend, trendVal }: any) => (
    <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-gray-100 flex flex-col justify-between h-[160px]">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-gray-500 font-semibold text-sm mb-3">{title}</h3>
          <button className="flex items-center text-xs font-bold text-blue-500 bg-blue-50 px-3 py-1 rounded-full hover:bg-blue-100 transition-colors">
            <Plus size={14} className="mr-1" /> Add new
          </button>
        </div>
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${colorClass}`}>
          {icon}
        </div>
      </div>
      <div className="flex justify-between items-end">
        <h2 className="text-[28px] font-bold text-[#2b3674] tracking-tight">{value}</h2>
        <div className="flex items-center text-sm font-bold pb-1 gap-1">
          {trend === 'up' ? <TrendingUp size={16} className="text-emerald-500" /> : <TrendingDown size={16} className="text-red-500" />}
          <span className={trend === 'up' ? 'text-emerald-500' : 'text-red-500'}>{trendVal}</span>
          <span className="text-gray-400 font-medium ml-1">This Week</span>
        </div>
      </div>
    </div>
  );

  const SmallCard = ({ title, value, iconColor }: any) => (
    <div className="bg-white rounded-[20px] p-4 shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-gray-100 flex justify-between items-center">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-gray-50 border border-gray-100 ${iconColor}`}>
          <Package size={24} />
        </div>
        <div>
          <h3 className="text-gray-800 font-bold text-[15px]">{title}</h3>
          <button className="flex items-center text-[11px] font-bold text-blue-500 bg-blue-50 px-2 py-0.5 rounded-full mt-1">
            <Plus size={12} className="mr-1" /> Add new
          </button>
        </div>
      </div>
      <h2 className="text-2xl font-bold text-[#2b3674]">{value}</h2>
    </div>
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#2b3674] mb-2">Dashboard</h1>
      
      {/* Row 1: Main Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <CardHeader 
          title="Total Inventory Value" 
          value={`Rp ${(totalValue / 1000000).toFixed(1)}M`} 
          icon={<DollarSign size={24} className="text-pink-500" />} 
          colorClass="bg-pink-50" trend="up" trendVal="6.9%" 
        />
        <CardHeader 
          title="Active Stock Batches" 
          value={loading ? '...' : activeBatchesCount} 
          icon={<Package size={24} className="text-amber-500" />} 
          colorClass="bg-amber-50" trend="down" trendVal="3.0%" 
        />
        <CardHeader 
          title="Pending QC Approval" 
          value={loading ? '...' : pendingQcCount} 
          icon={<AlertCircle size={24} className="text-emerald-500" />} 
          colorClass="bg-emerald-50" trend="up" trendVal="6.9%" 
        />
        <CardHeader 
          title="Rejected Material" 
          value={loading ? '...' : rejectedCount} 
          icon={<CheckCircle2 size={24} className="text-purple-500" />} 
          colorClass="bg-purple-50" trend="down" trendVal="5.2%" 
        />
      </div>

      {/* Row 2: Small Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        <SmallCard title="Resin Products" value={catCounts.Resin} iconColor="text-red-400" />
        <SmallCard title="Pigment Stock" value={catCounts.Pigment} iconColor="text-emerald-400" />
        <SmallCard title="Solvent Volume" value={catCounts.Solvent} iconColor="text-blue-400" />
        <SmallCard title="Additives Count" value={catCounts.Additive} iconColor="text-purple-400" />
      </div>

      {/* Row 3: Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-[24px] p-6 shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-gray-100">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-xl font-bold text-[#2b3674]">Material Flow Volume</h2>
            <div className="flex bg-gray-50 rounded-lg p-1">
              <button className="px-4 py-1.5 text-xs font-bold text-white bg-blue-600 rounded-md">Weekly</button>
              <button className="px-4 py-1.5 text-xs font-bold text-gray-500 hover:text-gray-800">Monthly</button>
              <button className="px-4 py-1.5 text-xs font-bold text-gray-500 hover:text-gray-800">Yearly</button>
            </div>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} barSize={24}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#a3aed0', fontSize: 13, fontWeight: 600}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#a3aed0', fontSize: 13, fontWeight: 600}} dx={-10} />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)'}} />
                <Bar dataKey="value" radius={[6, 6, 6, 6]}>
                  {barData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#0ea5e9', '#f97316'][index % 7]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donut Chart */}
        <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-gray-100 flex flex-col">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-xl font-bold text-[#2b3674]">Category Split</h2>
            <button className="px-3 py-1.5 text-xs font-bold text-white bg-blue-600 rounded-md flex items-center">
              Today <svg className="w-3 h-3 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
            </button>
          </div>
          <div className="flex-1 flex justify-center items-center h-[200px] mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={70} outerRadius={90} paddingAngle={2} dataKey="value" stroke="none">
                  {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-6">
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-blue-500"></div><span className="text-xs font-bold text-gray-500">Resin</span></div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-emerald-500"></div><span className="text-xs font-bold text-gray-500">Pigment</span></div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-amber-500"></div><span className="text-xs font-bold text-gray-500">Solvent</span></div>
          </div>
        </div>

      </div>

      {/* Row 4: Near Expiry Alerts */}
      <div className="bg-white rounded-[24px] p-8 shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-gray-100">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-bold text-[#2b3674] flex items-center gap-2">
              <AlertCircle size={24} className="text-red-500" /> Peringatan Kedaluwarsa (FEFO)
            </h2>
            <p className="text-sm text-gray-400 mt-1 font-medium">Daftar batch material yang akan kedaluwarsa dalam 30 hari ke depan atau sudah kedaluwarsa.</p>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 bg-red-50/30">
                <th className="py-4 pl-4 text-xs font-bold text-gray-400 uppercase tracking-wide">KODE BATCH</th>
                <th className="py-4 text-xs font-bold text-gray-400 uppercase tracking-wide">NAMA MATERIAL</th>
                <th className="py-4 text-xs font-bold text-gray-400 uppercase tracking-wide">TANGGAL EXP</th>
                <th className="py-4 text-xs font-bold text-gray-400 uppercase tracking-wide text-right">SISA STOK</th>
                <th className="py-4 pr-4 text-xs font-bold text-gray-400 uppercase tracking-wide text-right">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {expiringBatches.length === 0 ? (
                <tr><td colSpan={5} className="py-8 text-center text-gray-500 font-medium">Semua stok material dalam kondisi aman.</td></tr>
              ) : (
                expiringBatches.map((batch, idx) => {
                  const expDate = new Date(batch.expDate);
                  const isExpired = expDate < new Date();
                  const daysRemaining = Math.ceil((expDate.getTime() - new Date().getTime()) / (1000 * 3600 * 24));
                  
                  return (
                    <tr key={`${batch.batchNumber}-${idx}`} className="hover:bg-red-50/50 transition-colors">
                      <td className="py-4 pl-4 font-bold text-[#2b3674]">{batch.batchNumber}</td>
                      <td className="py-4 font-semibold text-gray-700">{batch.name}</td>
                      <td className="py-4 font-bold text-gray-900">
                        {expDate.toLocaleDateString('id-ID')}
                      </td>
                      <td className="py-4 text-right font-bold text-gray-900">
                        {batch.currentQty} <span className="text-sm text-gray-500">{batch.uom}</span>
                      </td>
                      <td className="py-4 pr-4 text-right">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${
                          isExpired 
                            ? 'bg-red-50 text-red-600 border-red-100' 
                            : 'bg-amber-50 text-amber-600 border-amber-100'
                        }`}>
                          {isExpired ? 'Kedaluwarsa' : `${daysRemaining} Hari Lagi`}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      
    </div>
  );
}
