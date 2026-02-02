
import React, { useEffect, useState } from 'react';
import { supabase } from '../supabase';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    products: 0,
    suppliers: 0,
    pending: 0,
    ordered: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const { count: pCount } = await supabase.from('products').select('*', { count: 'exact', head: true });
    const { count: sCount } = await supabase.from('suppliers').select('*', { count: 'exact', head: true });
    const { count: reqCount } = await supabase.from('purchase_requests').select('*', { count: 'exact', head: true }).eq('status', 'Beklemede');
    const { count: ordCount } = await supabase.from('purchase_requests').select('*', { count: 'exact', head: true }).eq('status', 'Sipariş Verildi');

    setStats({
      products: pCount || 0,
      suppliers: sCount || 0,
      pending: reqCount || 0,
      ordered: ordCount || 0
    });
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Toplam Ürün" 
          value={stats.products} 
          icon={<svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>} 
          color="bg-blue-50 text-blue-600" 
        />
        <StatCard 
          title="Tedarikçi" 
          value={stats.suppliers} 
          icon={<svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>} 
          color="bg-purple-50 text-purple-600" 
        />
        <StatCard 
          title="Bekleyen Talepler" 
          value={stats.pending} 
          icon={<svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>} 
          color="bg-amber-50 text-amber-600" 
        />
        <StatCard 
          title="Siparişi Verilenler" 
          value={stats.ordered} 
          icon={<svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1m-4 0h1m-2 4h12"/></svg>} 
          color="bg-emerald-50 text-emerald-600" 
        />
      </div>

      <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
        <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center space-x-3">
          <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"/></svg>
          <span>Aktif Sipariş Takibi</span>
        </h3>
        <div className="text-slate-400 italic text-center py-10">
          Sipariş durumları Talep Ekranı üzerinden anlık güncellenmektedir.
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: number; icon: React.ReactNode; color: string }> = ({ title, value, icon, color }) => (
  <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex items-center space-x-6">
    <div className={`w-16 h-16 rounded-2xl ${color} flex items-center justify-center shadow-inner`}>
      {icon}
    </div>
    <div>
      <p className="text-slate-500 font-bold text-sm uppercase tracking-wider">{title}</p>
      <p className="text-4xl font-black text-slate-900">{value}</p>
    </div>
  </div>
);

export default Dashboard;
