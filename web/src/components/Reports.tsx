import React, { useState, useEffect } from 'react';
import { Download } from 'lucide-react';

const API_BASE_URL = 'http://localhost:3000/api/inventory';

export function Reports() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE_URL}/transactions`)
      .then(res => res.json())
      .then(data => {
        setTransactions(data);
        setLoading(false);
      })
      .catch(console.error);
  }, []);

  return (
    <div className="bg-white rounded-[24px] p-8 shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-gray-100">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-bold text-[#2b3674]">Transaction History & Audit Trail</h2>
          <p className="text-sm text-gray-500 mt-1">Laporan mutasi barang masuk (IN) dan keluar (OUT) dari sistem ERP.</p>
        </div>
        <button className="flex items-center text-sm font-bold text-white bg-blue-600 px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors shadow-[0_4px_12px_rgba(59,130,246,0.3)]">
          <Download size={16} className="mr-2" /> Export to CSV
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/50">
              <th className="py-4 pl-4 text-xs font-bold text-gray-400 uppercase tracking-wide">ID TRANSAKSI</th>
              <th className="py-4 text-xs font-bold text-gray-400 uppercase tracking-wide">WAKTU (DATE)</th>
              <th className="py-4 text-xs font-bold text-gray-400 uppercase tracking-wide">TIPE</th>
              <th className="py-4 text-xs font-bold text-gray-400 uppercase tracking-wide">KODE BATCH</th>
              <th className="py-4 text-xs font-bold text-gray-400 uppercase tracking-wide">MATERIAL</th>
              <th className="py-4 text-xs font-bold text-gray-400 uppercase tracking-wide text-right">JUMLAH (QTY)</th>
              <th className="py-4 pr-4 text-xs font-bold text-gray-400 uppercase tracking-wide text-right">OPERATOR</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr><td colSpan={7} className="py-8 text-center text-gray-500 font-medium">Memuat data laporan...</td></tr>
            ) : transactions.length === 0 ? (
              <tr><td colSpan={7} className="py-8 text-center text-gray-500 font-medium">Belum ada transaksi mutasi.</td></tr>
            ) : (
              transactions.map(trx => (
                <tr key={trx.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-4 pl-4 font-bold text-gray-400">#TRX-{trx.id.toString().padStart(5, '0')}</td>
                  <td className="py-4 font-medium text-gray-600">
                    {new Date(trx.date).toLocaleString('id-ID')}
                  </td>
                  <td className="py-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold ${
                      trx.type === 'IN' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-blue-50 text-blue-600 border border-blue-100'
                    }`}>
                      {trx.type === 'IN' ? 'RECEIVE (IN)' : 'ISSUE (OUT)'}
                    </span>
                  </td>
                  <td className="py-4 font-bold text-[#2b3674]">{trx.batchNumber}</td>
                  <td className="py-4 font-semibold text-gray-700">{trx.itemName}</td>
                  <td className="py-4 text-right font-bold text-gray-900">
                    {trx.type === 'IN' ? '+' : '-'}{trx.qty}
                  </td>
                  <td className="py-4 pr-4 text-right font-medium text-gray-500">
                    {trx.operator}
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
