
import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Product, UnitType } from '../types';

const ProductManagement: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [name, setName] = useState('');
  const [unit, setUnit] = useState<UnitType>('kg');
  const [editingId, setEditingId] = useState<string | null>(null);

  const units: UnitType[] = ['kg', 'gr', 'lt', 'adet', 'paket', 'kutu', 'koli', 'çuval', 'kova', 'kavanoz'];

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const { data } = await supabase.from('products').select('*').order('name');
    if (data) setProducts(data);
  };

  const handleSave = async () => {
    const normalizedName = name.trim();
    if (!normalizedName) return;
    
    const isDuplicate = products.some(p => 
      p.name.toLocaleLowerCase('tr-TR') === normalizedName.toLocaleLowerCase('tr-TR') && 
      p.id !== editingId
    );

    if (isDuplicate) {
      alert(`"${normalizedName}" isimli bir ürün sistemde zaten kayıtlıdır. Lütfen farklı bir isim giriniz.`);
      return;
    }
    
    if (editingId) {
      await supabase.from('products').update({ name: normalizedName, unit }).eq('id', editingId);
    } else {
      await supabase.from('products').insert([{ name: normalizedName, unit }]);
    }
    
    setName('');
    setUnit('kg');
    setEditingId(null);
    fetchProducts();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Bu ürünü silmek istediğinize emin misiniz?')) {
      await supabase.from('products').delete().eq('id', id);
      fetchProducts();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1 bg-white p-8 rounded-3xl shadow-sm border border-slate-100 h-fit sticky top-8">
        <h3 className="text-xl font-bold mb-6 text-slate-800">
          {editingId ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-500 mb-2 uppercase tracking-wide">Ürün Adı</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
              placeholder="Örn: Domates"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-500 mb-2 uppercase tracking-wide">Birim</label>
            <select 
              value={unit}
              onChange={(e) => setUnit(e.target.value as UnitType)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
            >
              {units.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          <button 
            onClick={handleSave}
            className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-slate-800 transition-all shadow-lg"
          >
            {editingId ? 'Güncelle' : 'Ürünü Kaydet'}
          </button>
          {editingId && (
            <button onClick={() => { setEditingId(null); setName(''); }} className="w-full text-slate-500 font-bold py-2">
              İptal
            </button>
          )}
        </div>
      </div>

      <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="px-6 py-4 font-bold text-slate-500 uppercase text-xs">Ürün Adı</th>
              <th className="px-6 py-4 font-bold text-slate-500 uppercase text-xs">Birim</th>
              <th className="px-6 py-4 font-bold text-slate-500 uppercase text-xs text-right">İşlemler</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {products.map(p => (
              <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-bold text-slate-800">{p.name}</td>
                <td className="px-6 py-4"><span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-sm font-bold">{p.unit}</span></td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button onClick={() => { setEditingId(p.id); setName(p.name); setUnit(p.unit); }} className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                  </button>
                  <button onClick={() => handleDelete(p.id)} className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProductManagement;
