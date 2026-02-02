
import React, { useState } from 'react';
import { UserRole } from '../types';
import { supabase } from '../supabase';

interface LoginProps {
  onLogin: (role: UserRole) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 6) {
      setError('Lütfen 6 haneli şifrenizi girin.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { data, error: fetchError } = await supabase
        .from('app_settings')
        .select('role, pin')
        .eq('pin', pin)
        .single();

      if (fetchError || !data) {
        setError('Geçersiz şifre! Lütfen tekrar deneyin.');
      } else {
        onLogin(data.role as UserRole);
      }
    } catch (err) {
      setError('Bir bağlantı hatası oluştu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-10 space-y-8 text-center border border-slate-100">
        <div>
          <h1 className="text-6xl font-black text-slate-900 tracking-tighter mb-4">DURU</h1>
          <div className="flex justify-center mb-6">
            <div className="p-5 bg-indigo-50 rounded-3xl text-indigo-600">
              <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
            </div>
          </div>
          <p className="text-slate-500 font-medium">Lütfen 6 haneli erişim kodunuzu girin</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <input
            type="password"
            maxLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
            className="w-full text-center text-4xl tracking-[1em] font-bold py-4 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:border-indigo-500 focus:outline-none transition-all"
            placeholder="••••••"
          />

          {error && <p className="text-red-500 text-sm font-semibold">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl hover:bg-slate-800 transition-colors flex items-center justify-center space-x-3 disabled:opacity-50 shadow-lg"
          >
            {loading ? (
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            ) : null}
            <span>{loading ? 'Giriş Yapılıyor...' : 'Sisteme Giriş'}</span>
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100">
          <button className="text-slate-400 text-sm hover:text-indigo-600 font-medium transition-colors">
            Şifremi Değiştir
          </button>
        </div>
      </div>
      
      <p className="mt-8 text-slate-400 text-xs font-bold uppercase tracking-widest">
        Kitchen & Procurement Intelligence System
      </p>
    </div>
  );
};

export default Login;
