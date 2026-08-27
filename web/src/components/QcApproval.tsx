import React, { useState, useEffect } from 'react';
import type { InventoryItem } from '../types';

const API_BASE_URL = 'http://localhost:3000/api/inventory';
const QC_API_URL = 'http://localhost:3000/api/qc/approve';

export function QcApproval({ onSuccess }: { onSuccess: () => void }) {
  const [batches, setBatches] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBatches = () => {
    setLoading(true);
    fetch(API_BASE_URL)
      .then(res => res.json())
      .then(data => {
        setBatches(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  const handleQc = async (batchNumber: string, status: 'Approved' | 'Rejected') => {
    try {
      const res = await fetch(QC_API_URL, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ batchNumber, status })
      });
      if (res.ok) {
        fetchBatches(); 
        onSuccess();
      }
    } catch (err) {
      alert('Failed to update QC status');
    }
  };

  const quarantinedBatches = batches.filter(b => b.qcStatus === 'Quarantined');

  return (
    <div className="bg-white rounded-[24px] p-8 shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-gray-100">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-[#2b3674] flex items-center gap-3">
          Quality Control Pending
        </h2>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="pb-4 text-xs font-bold text-gray-400 uppercase tracking-wide pl-2">KODE BATCH</th>
              <th className="pb-4 text-xs font-bold text-gray-400 uppercase tracking-wide">NAMA MATERIAL</th>
              <th className="pb-4 text-xs font-bold text-gray-400 uppercase tracking-wide text-right">JUMLAH</th>
              <th className="pb-4 text-xs font-bold text-gray-400 uppercase tracking-wide text-center">STATUS</th>
              <th className="pb-4 text-xs font-bold text-gray-400 uppercase tracking-wide text-right pr-4">TINDAKAN QC</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {quarantinedBatches.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-gray-500 font-medium">Tidak ada batch yang menunggu QC.</td></tr>
            ) : (
              quarantinedBatches.map(batch => (
                <tr key={batch.batchNumber} className="hover:bg-gray-50 transition-colors">
                  <td className="py-4 pl-2 font-bold text-[#2b3674]">{batch.batchNumber}</td>
                  <td className="py-4 font-semibold text-gray-700">{batch.name}</td>
                  <td className="py-4 text-right">
                    <div className="font-bold text-gray-900">
                      {batch.currentQty} <span className="text-sm text-gray-500">{batch.uom}</span>
                    </div>
                  </td>
                  <td className="py-4 text-center">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-600 border border-amber-100">
                      Quarantined
                    </span>
                  </td>
                  <td className="py-4 text-right pr-4 space-x-3">
                    <button onClick={() => handleQc(batch.batchNumber, 'Approved')} className="bg-emerald-50 hover:bg-emerald-100 text-emerald-600 px-4 py-2 rounded-xl text-sm font-bold transition-colors">
                      Lolos (Approve)
                    </button>
                    <button onClick={() => handleQc(batch.batchNumber, 'Rejected')} className="bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-xl text-sm font-bold transition-colors">
                      Tolak
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
