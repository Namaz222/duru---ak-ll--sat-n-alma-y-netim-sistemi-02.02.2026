
import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Supplier } from '../types';

const SupplierManagement: React.FC = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [formData, setFormData] = useState({
    name: '', phone: '', contact: '', email: '', address: '', other: ''
  });
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  const serviceOptions = [
    'taze sebze meyve', 'kuru baklıyat', 'donuk gıda', 'et ürünleri', 
    'pastacılık', 'unlu mamulleri', 'temizlik', 'kahvaltılık ürünleri', 'Diğer'
  ];

  useEffect(() => { fetchSuppliers(); }, []);

  const fetchSuppliers = async () => {
    const { data } = await supabase.from('suppliers').select('*').order('name');
    if (data) setSuppliers(data);
  };

  const toggleService = (service: string) => {
    setSelectedServices(prev => 
      prev.includes(service) ? prev.filter(s => s !== service) : [...prev, service]
    );
  };

  const handleSave = async () => {
    if (!formData.name) return;
    const payload = {
      name: formData.name,
      phone: formData.phone,
      contact_person: formData.contact,
      email: formData.email,
      address: formData.address,
      service_areas: selectedServices,
      other_description: selectedServices.includes('Diğer') ? formData.other : null
    };

    if (editingId) {
      await supabase.from('suppliers').update(payload).eq('id', editingId);
    } else {
      await supabase.from('suppliers').insert([payload]);
    }

    setFormData({ name: '', phone: '', contact: '', email: '', address: '', other: '' });
    setSelectedServices([]);
    setEditingId(null);
    fetchSuppliers();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tedarikçiyi silmek istediğinize emin misiniz?')) {
      await supabase.from('suppliers').delete().eq('id', id);
      fetchSuppliers();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1 bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
        <h3 className="text-xl font-bold mb-6 text-slate-800">Tedarikçi Kaydı</h3>
        <div className="space-y-4">
          <input className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl" placeholder="Firma Adı" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          <input className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl" placeholder="Telefon" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
          <input className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl" placeholder="Muhatap Kişi" value={formData.contact} onChange={e => setFormData({...formData, contact: e.target.value})} />
          <input className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl" placeholder="E-posta" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
          <textarea className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl h-24" placeholder="Açık Adres" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
          
          <div className="space-y-2">
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wide">Hizmet Alanları</p>
            <div className="grid grid-cols-2 gap-2">
              {serviceOptions.map(s => (
                <button 
                  key={s} 
                  onClick={() => toggleService(s)}
                  className={`px-3 py-2 text-xs font-bold rounded-lg border transition-all ${selectedServices.includes(s) ? 'bg-slate-900 border-slate-900 text-white' : 'bg-white border-slate-200 text-slate-500'}`}
                >
                  {s}
                </button>
              ))}
            </div>
            {selectedServices.includes('Diğer') && (
              <input className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl mt-2" placeholder="Diğer Açıklama" value={formData.other} onChange={e => setFormData({...formData, other: e.target.value})} />
            )}
          </div>

          <button onClick={handleSave} className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-slate-800 shadow-lg transition-all">
            {editingId ? 'Güncelle' : 'Tedarikçiyi Kaydet'}
          </button>
        </div>
      </div>

      <div className="lg:col-span-2 space-y-4">
        {suppliers.map(s => (
          <div key={s.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex justify-between items-center group hover:border-indigo-200 transition-all">
            <div>
              <h4 className="font-black text-xl text-slate-900">{s.name}</h4>
              <p className="text-slate-500 font-medium">{s.contact_person} • {s.phone}</p>
              <div className="flex flex-wrap gap-1 mt-2">
                {s.service_areas.map(sa => (
                  <span key={sa} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md text-[10px] font-bold uppercase tracking-tighter">{sa}</span>
                ))}
              </div>
            </div>
            <div className="flex space-x-2">
              <button onClick={() => { 
                setEditingId(s.id); 
                setFormData({name: s.name, phone: s.phone, contact: s.contact_person, email: s.email, address: s.address, other: s.other_description || ''});
                setSelectedServices(s.service_areas);
              }} className="p-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
              </button>
              <button onClick={() => handleDelete(s.id)} className="p-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SupplierManagement;
