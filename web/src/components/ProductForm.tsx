import React, { useState, useEffect } from 'react';
import { Edit2, X } from 'lucide-react';

const API_BASE_URL = 'http://localhost:3000/api/inventory';

export function ProductForm({ onSuccess }: { onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<any[]>([]);
  const [editingItem, setEditingItem] = useState<any | null>(null);

  const fetchItems = () => {
    fetch(`${API_BASE_URL}/items`)
      .then(res => res.json())
      .then(data => setItems(data))
      .catch(console.error);
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    const formData = new FormData(e.currentTarget);
    const payload = {
      itemCode: formData.get('itemCode'),
      name: formData.get('name'),
      category: formData.get('category'),
      uom: formData.get('uom'),
      safetyStock: Number(formData.get('safetyStock')),
      price: Number(formData.get('price'))
    };

    try {
      const url = editingItem ? `${API_BASE_URL}/item/${editingItem.itemCode}` : `${API_BASE_URL}/item`;
      const method = editingItem ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || `Failed to ${editingItem ? 'update' : 'create'} product`);
      }
      
      fetchItems();
      setEditingItem(null);
      (e.target as HTMLFormElement).reset();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Form Section */}
      <div className="bg-white rounded-[24px] p-8 shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-gray-100">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-xl font-bold text-[#2b3674] mb-1">
              {editingItem ? 'Edit Data Produk' : 'Tambah Master Data Produk'}
            </h2>
            <p className="text-sm text-gray-500">
              {editingItem ? 'Perbarui informasi material yang sudah ada.' : 'Tambahkan jenis produk beserta informasi harga satuan.'}
            </p>
          </div>
          {editingItem && (
            <button 
              onClick={() => setEditingItem(null)} 
              className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
              title="Cancel Edit"
            >
              <X size={20} />
            </button>
          )}
        </div>
        
        <form key={editingItem ? editingItem.itemCode : 'new'} onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-100 p-4 rounded-xl text-sm text-red-600 font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide">KODE MATERIAL</label>
              <input type="text" name="itemCode" required placeholder="Contoh: Z-001" defaultValue={editingItem?.itemCode || ''} disabled={!!editingItem}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-gray-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm font-medium disabled:opacity-60" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide">NAMA MATERIAL LENGKAP</label>
              <input type="text" name="name" required placeholder="Contoh: Zinc Oxide Grade A" defaultValue={editingItem?.name || ''}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-gray-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm font-medium" />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide">KATEGORI</label>
              <select name="category" required defaultValue={editingItem?.category || ''} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-gray-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm font-medium">
                <option value="">Pilih Kategori...</option>
                <option value="Resin">Resin</option>
                <option value="Pigment">Pigment</option>
                <option value="Solvent">Solvent</option>
                <option value="Additive">Additive</option>
                <option value="Packaging">Packaging</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide">SATUAN (UOM)</label>
              <select name="uom" required defaultValue={editingItem?.uom || ''} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-gray-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm font-medium">
                <option value="Kg">Kg</option>
                <option value="L">Liter</option>
                <option value="Pcs">Pcs</option>
                <option value="Drum">Drum</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide">MIN. STOK</label>
              <input type="number" name="safetyStock" required placeholder="100" defaultValue={editingItem?.safetyStock || ''}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-gray-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm font-medium" />
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide">HARGA SATUAN (Rp)</label>
              <input type="number" name="price" required placeholder="50000" defaultValue={editingItem?.price || ''}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-gray-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm font-medium" />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            {editingItem && (
              <button type="button" onClick={() => setEditingItem(null)} className="bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold py-3.5 px-6 rounded-xl transition-colors text-sm">
                BATAL
              </button>
            )}
            <button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-8 rounded-xl transition-colors shadow-[0_4px_12px_rgba(59,130,246,0.3)] disabled:opacity-50 text-sm">
              {loading ? 'MENYIMPAN...' : (editingItem ? 'UPDATE PRODUK' : 'TAMBAH PRODUK BARU')}
            </button>
          </div>
        </form>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-[24px] p-8 shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-gray-100">
        <h2 className="text-xl font-bold text-[#2b3674] mb-6">Daftar Master Data & Harga</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="py-4 pl-4 text-xs font-bold text-gray-400 uppercase tracking-wide">KODE</th>
                <th className="py-4 text-xs font-bold text-gray-400 uppercase tracking-wide">NAMA MATERIAL</th>
                <th className="py-4 text-xs font-bold text-gray-400 uppercase tracking-wide">KATEGORI</th>
                <th className="py-4 text-xs font-bold text-gray-400 uppercase tracking-wide text-right">SAFETY STOCK</th>
                <th className="py-4 text-xs font-bold text-gray-400 uppercase tracking-wide text-right">HARGA SATUAN</th>
                <th className="py-4 pr-4 text-xs font-bold text-gray-400 uppercase tracking-wide text-center">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {items.map(item => (
                <tr key={item.itemCode} className="hover:bg-gray-50 transition-colors">
                  <td className="py-4 pl-4 font-bold text-gray-400">{item.itemCode}</td>
                  <td className="py-4 font-bold text-[#2b3674]">{item.name}</td>
                  <td className="py-4">
                    <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs font-bold border border-gray-200">
                      {item.category}
                    </span>
                  </td>
                  <td className="py-4 text-right font-semibold text-gray-600">
                    {item.safetyStock} <span className="text-sm font-medium text-gray-400">{item.uom}</span>
                  </td>
                  <td className="py-4 text-right font-bold text-gray-900">
                    Rp {item.price ? item.price.toLocaleString('id-ID') : '0'} <span className="text-sm font-medium text-gray-400">/{item.uom}</span>
                  </td>
                  <td className="py-4 pr-4 text-center">
                    <button 
                      onClick={() => {
                        setEditingItem(item);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="text-blue-500 hover:text-blue-700 hover:bg-blue-50 p-2 rounded-lg transition-colors"
                      title="Edit Product"
                    >
                      <Edit2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr><td colSpan={6} className="py-8 text-center text-gray-500 font-medium">Belum ada data produk.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
