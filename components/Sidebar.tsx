
import React from 'react';
import { UserRole } from '../types';

interface SidebarProps {
  role: UserRole;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ role, activeTab, setActiveTab, onLogout }) => {
  const menuItems = [
    { 
      id: 'DASHBOARD', 
      label: 'Ana Panel', 
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>, 
      roles: ['SATINALMA', 'MUTFAK'] 
    },
    { 
      id: 'URUN_EKLE', 
      label: 'Ürün Ekle', 
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>, 
      roles: ['SATINALMA', 'MUTFAK'] 
    },
    { 
      id: 'TEDARIKCI_EKLE', 
      label: 'Tedarikçi Ekle', 
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>, 
      roles: ['SATINALMA', 'MUTFAK'] 
    },
    { 
      id: 'TALEP_EKRANI', 
      label: 'Talep Ekranı', 
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"/></svg>, 
      roles: ['SATINALMA', 'MUTFAK'] 
    },
    { 
      id: 'FIYAT_ONERI', 
      label: 'Fiyat Öneri Paneli', 
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>, 
      roles: ['SATINALMA'] 
    },
    { 
      id: 'FIYAT_TEKLIFLERI', 
      label: 'Fiyat Teklifleri', 
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>, 
      roles: ['SATINALMA'] 
    },
  ];

  return (
    <aside className="w-80 bg-white border-r border-slate-100 flex flex-col shadow-sm">
      <div className="p-8 border-b border-slate-50 flex items-center space-x-3">
        <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white text-xl font-bold">
          D
        </div>
        <span className="text-2xl font-black text-slate-900 tracking-tight">DURU</span>
      </div>

      <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto">
        {menuItems.filter(item => item.roles.includes(role)).map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center space-x-4 px-6 py-5 rounded-2xl transition-all group ${
              activeTab === item.id 
              ? 'bg-slate-900 text-white shadow-lg shadow-slate-200 scale-105' 
              : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <span className={`${activeTab === item.id ? 'text-white' : 'text-slate-400 group-hover:text-slate-900'}`}>
              {item.icon}
            </span>
            <span className="font-bold text-lg">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-6 border-t border-slate-100">
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center space-x-3 px-6 py-4 text-red-500 hover:bg-red-50 rounded-2xl transition-all font-bold"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
          <span>Sistemden Çıkış</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
