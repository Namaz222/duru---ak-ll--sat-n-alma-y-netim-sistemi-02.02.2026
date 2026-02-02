
import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from './supabase';
import { UserRole } from './types';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ProductManagement from './components/ProductManagement';
import SupplierManagement from './components/SupplierManagement';
import TalepEkrani from './components/TalepEkrani';
import FiyatOneriPaneli from './components/FiyatOneriPaneli';
import FiyatTeklifleri from './components/FiyatTeklifleri';
import Login from './components/Login';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState<UserRole | null>(null);
  const [activeTab, setActiveTab] = useState('DASHBOARD');

  useEffect(() => {
    const savedSession = localStorage.getItem('duru_session');
    if (savedSession) {
      const { role: savedRole } = JSON.parse(savedSession);
      setRole(savedRole as UserRole);
      setIsLoggedIn(true);
    }
  }, []);

  const handleLogin = (selectedRole: UserRole) => {
    setRole(selectedRole);
    setIsLoggedIn(true);
    localStorage.setItem('duru_session', JSON.stringify({ role: selectedRole, timestamp: Date.now() }));
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setRole(null);
    localStorage.removeItem('duru_session');
  };

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'DASHBOARD': return <Dashboard />;
      case 'URUN_EKLE': return <ProductManagement />;
      case 'TEDARIKCI_EKLE': return <SupplierManagement />;
      case 'TALEP_EKRANI': return <TalepEkrani />;
      case 'FIYAT_ONERI': return role === 'SATINALMA' ? <FiyatOneriPaneli /> : <Dashboard />;
      case 'FIYAT_TEKLIFLERI': return role === 'SATINALMA' ? <FiyatTeklifleri /> : <Dashboard />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-white overflow-hidden">
      <Sidebar 
        role={role!} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onLogout={handleLogout} 
      />
      
      <main className="flex-1 overflow-y-auto p-8 relative">
        <header className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">DURU</h1>
            <p className="text-slate-500 font-medium">Akıllı Satın Alma ve Mutfak Yönetim Paneli</p>
          </div>
          <div className="flex items-center space-x-4">
            <span className={`px-4 py-1 rounded-full text-sm font-bold ${role === 'SATINALMA' ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'}`}>
              {role} MODU
            </span>
          </div>
        </header>

        <div className="animate-in fade-in duration-500">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
