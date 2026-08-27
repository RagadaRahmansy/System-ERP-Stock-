import React, { useState, useEffect } from 'react';
import type { InventoryItem } from '../types';

const API_BASE_URL = 'http://localhost:3000/api/inventory';

export function IssueForm({ onSuccess }: { onSuccess: () => void }) {
  const [batches, setBatches] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(API_BASE_URL)
      .then(res => res.json())
      .then(data => setBatches(data.filter((b: InventoryItem) => b.qcStatus === 'Approved')))
      .catch(console.error);
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    const formData = new FormData(e.currentTarget);
    const payload = {
      batchNumber: formData.get('batchNumber'),
      qty: Number(formData.get('qty')),
      operatorId: 'OP-PROD-01'
    };

    try {
      const res = await fetch(`${API_BASE_URL}/issue`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to issue stock');
      }
      onSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-[24px] p-8 shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-gray-100 max-w-2xl mx-auto">
      <h2 className="text-xl font-bold text-[#2b3674] flex items-center gap-3 mb-6">
        Form Pengeluaran Produksi
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-100 p-4 rounded-xl text-sm text-red-600 font-medium">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide">PILIH BATCH (STATUS: APPROVED)</label>
          <select name="batchNumber" required className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-gray-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm font-medium">
            <option value="">Pilih Batch...</option>
            {batches.map(b => (
              <option key={b.batchNumber} value={b.batchNumber}>
                {b.batchNumber} — {b.name} (Tersedia: {b.currentQty} {b.uom})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide">JUMLAH DIAMBIL</label>
          <input type="number" step="0.1" name="qty" required 
            className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-gray-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm font-medium" />
        </div>

        <div className="pt-4 flex justify-end">
          <button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-8 rounded-xl transition-colors shadow-[0_4px_12px_rgba(59,130,246,0.3)] disabled:opacity-50 text-sm">
            {loading ? 'MEMPROSES...' : 'KELUARKAN BARANG'}
          </button>
        </div>
      </form>
    </div>
  );
}
