import React, { useState } from 'react';
import { User, Bell, Lock, Building, Save, AlertCircle, CheckCircle } from 'lucide-react';

export function Settings({ user, setUser }: { user: any, setUser: (u: any) => void }) {
  const [fullName, setFullName] = useState(user.fullName);
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await fetch('http://localhost:3000/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          username: user.username, 
          fullName, 
          newPassword: newPassword || undefined 
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setUser(data.user); // Update global state
      setNewPassword(''); // Clear password field
      setMessage({ type: 'success', text: 'Profil berhasil diperbarui!' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#2b3674] mb-2">System Settings</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sidebar Settings Menu */}
        <div className="bg-white rounded-[24px] p-4 shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-gray-100 h-fit">
          <nav className="space-y-1">
            <button className="w-full flex items-center px-4 py-3 rounded-xl text-sm font-bold bg-blue-50 text-blue-600">
              <User size={18} className="mr-3" /> Profile Settings
            </button>
            <button className="w-full flex items-center px-4 py-3 rounded-xl text-sm font-semibold text-gray-500 hover:bg-gray-50 hover:text-gray-900">
              <Building size={18} className="mr-3 text-gray-400" /> Company Info
            </button>
            <button className="w-full flex items-center px-4 py-3 rounded-xl text-sm font-semibold text-gray-500 hover:bg-gray-50 hover:text-gray-900">
              <Bell size={18} className="mr-3 text-gray-400" /> Notifications
            </button>
            <button className="w-full flex items-center px-4 py-3 rounded-xl text-sm font-semibold text-gray-500 hover:bg-gray-50 hover:text-gray-900">
              <Lock size={18} className="mr-3 text-gray-400" /> Security
            </button>
          </nav>
        </div>

        {/* Form Content */}
        <div className="lg:col-span-2 bg-white rounded-[24px] p-8 shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-gray-100">
          <h2 className="text-xl font-bold text-[#2b3674] mb-6">Profile Settings</h2>
          
          <div className="flex items-center gap-6 mb-8">
            <div className="w-24 h-24 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-3xl shadow-lg">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <div>
              <button className="bg-white border border-gray-200 text-gray-700 font-bold py-2 px-4 rounded-xl text-sm hover:bg-gray-50 shadow-sm transition-colors">
                Upload New Photo
              </button>
              <p className="text-xs text-gray-400 font-medium mt-2">JPG, GIF or PNG. Max size of 800K</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {message.text && (
              <div className={`flex items-start gap-3 p-4 rounded-xl text-sm font-medium ${message.type === 'error' ? 'bg-red-50 border border-red-100 text-red-600' : 'bg-green-50 border border-green-100 text-green-600'}`}>
                {message.type === 'error' ? <AlertCircle size={18} className="mt-0.5 shrink-0" /> : <CheckCircle size={18} className="mt-0.5 shrink-0" />}
                <p>{message.text}</p>
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide">FULL NAME</label>
              <input 
                type="text" 
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-gray-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm font-medium" 
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide">NEW PASSWORD</label>
              <input 
                type="password" 
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Biarkan kosong jika tidak ingin mengubah password"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-gray-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm font-medium" 
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide">USERNAME (READ ONLY)</label>
                <input type="text" value={user.username} disabled className="w-full bg-gray-100 border border-gray-200 rounded-xl p-3 text-gray-500 text-sm font-medium cursor-not-allowed" />
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide">ROLE (READ ONLY)</label>
                <input type="text" value={user.role} disabled className="w-full bg-gray-100 border border-gray-200 rounded-xl p-3 text-gray-500 text-sm font-medium cursor-not-allowed" />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button 
                type="submit" 
                disabled={loading}
                className="flex items-center bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-3 px-8 rounded-xl transition-colors shadow-[0_4px_12px_rgba(59,130,246,0.3)] text-sm"
              >
                <Save size={16} className="mr-2" /> 
                {loading ? 'Menyimpan...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
}
