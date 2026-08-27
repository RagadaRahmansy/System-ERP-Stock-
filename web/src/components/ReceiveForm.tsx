import React, { useState, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:3000/api/inventory';

export function ReceiveForm({ onSuccess }: { onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/items`)
      .then(res => res.json())
      .then(data => setItems(data))
      .catch(err => console.error("Failed to load items", err));
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    const formData = new FormData(e.currentTarget);
    const payload = {
      itemCode: formData.get('itemCode'),
      batchNumber: formData.get('batchNumber'),
      mfgDate: formData.get('mfgDate'),
      expDate: formData.get('expDate'),
      qty: Number(formData.get('qty')),
      operatorId: 'OP-001'
    };

    try {
      const res = await fetch(`${API_BASE_URL}/receive`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to submit data');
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
        Form Penerimaan Bahan Baku
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-100 p-4 rounded-xl text-sm text-red-600 font-medium">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide">KODE MATERIAL</label>
          <select name="itemCode" required className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-gray-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm font-medium">
            <option value="">Pilih Material...</option>
            {items.map(item => (
              <option key={item.itemCode} value={item.itemCode}>
                {item.itemCode} - {item.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide">NOMOR BATCH (LOT)</label>
          <input type="text" name="batchNumber" required placeholder="Contoh: B-R001-02" 
            className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-gray-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm font-medium placeholder-gray-400" />
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide">TANGGAL PRODUKSI</label>
            <input type="date" name="mfgDate" required 
              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-gray-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm font-medium" />
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide">KEDALUWARSA (EXP)</label>
            <input type="date" name="expDate" required 
              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-gray-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm font-medium" />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide">JUMLAH (QTY)</label>
          <input type="number" step="0.1" name="qty" required 
            className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-gray-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm font-medium" placeholder="0.0" />
        </div>

        <div className="pt-4 flex justify-end">
          <button 
            type="submit" 
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-8 rounded-xl transition-colors shadow-[0_4px_12px_rgba(59,130,246,0.3)] disabled:opacity-50 text-sm"
          >
            {loading ? 'MEMPROSES...' : 'SIMPAN KE GUDANG'}
          </button>
        </div>
      </form>
    </div>
  );
}
