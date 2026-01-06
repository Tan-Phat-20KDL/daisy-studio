import React, { useState } from 'react';
import axios from 'axios';
import { DaisyLogo } from '../components/Icons';
import { Input, Button } from '../components/UI';

export default function Login({ onLogin }: { onLogin: (user: any) => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await axios.post('/api/auth/login', { username, password });
      if (res.data.success) {
        localStorage.setItem('user', JSON.stringify(res.data.data));
        onLogin(res.data.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Đăng nhập thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-orange-50 flex items-center justify-center p-4">
      <div className="bg-white/80 backdrop-blur-xl p-8 rounded-2xl shadow-xl border border-white w-full max-w-md animate-in fade-in zoom-in-95 duration-500">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-gradient-to-tr from-amber-100 to-rose-100 p-4 rounded-full shadow-inner mb-4">
            <DaisyLogo className="w-12 h-12 text-amber-500" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Daisy Studio</h1>
          <p className="text-slate-500 text-sm mt-1">Hệ thống quản trị nội dung chuyên nghiệp</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <Input
            label="Tên đăng nhập"
            placeholder="Ví dụ: admin"
            value={username}
            onChange={(e: any) => setUsername(e.target.value)}
            className="bg-white"
          />
          <Input
            label="Mật khẩu"
            type="password"
            placeholder="••••••"
            value={password}
            onChange={(e: any) => setPassword(e.target.value)}
            className="bg-white"
          />
          
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 text-rose-600 text-sm font-medium border border-rose-100 flex items-center">
              ⚠️ {error}
            </div>
          )}

          <Button 
            className="w-full bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 text-white shadow-lg shadow-rose-200 py-2.5" 
            isLoading={loading}
          >
            Đăng Nhập
          </Button>

          <div className="text-center text-xs text-slate-400 mt-4">
            © 2026 Daisy Studio. Designed for Daisy & Ayumi.
          </div>
        </form>
      </div>
    </div>
  );
}