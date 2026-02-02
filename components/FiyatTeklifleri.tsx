
import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Product, PriceOffer, Supplier } from '../types';

const FiyatTeklifleri: React.FC = () => {
  const [offers, setOffers] = useState<PriceOffer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [form, setForm] = useState({ productId: '', supplier: '', price: 0, note: '' });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [expandedSuppliers, setExpandedSuppliers] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const { data: p } = await supabase.from('products').select('*').order('name');
    const { data: s } = await supabase.from('suppliers').select('*').order('name');
    const { data: o } = await supabase.from('price_offers').select('*, product:products(*)').order('created_at', { ascending: false });
    
    if (p) setProducts(p);
    if (s) setSuppliers(s);
    if (o) setOffers(o);
  };

  const toggleSupplier = (name: string) => {
    const newSet = new Set(expandedSuppliers);
    if (newSet.has(name)) newSet.delete(name); else newSet.add(name);
    setExpandedSuppliers(newSet);
  };

  const handleSave = async () => {
    if (!form.productId || !form.supplier) return;

    const payload = {
      product_id: form.productId,
      supplier_name: form.supplier,
      price: form.price,
      note: form.note
    };

    if (editingId) {
      await supabase.from('price_offers').update(payload).eq('id', editingId);
    } else {
      await supabase.from('price_offers').insert([payload]);
    }

    setForm({ productId: '', supplier: '', price: 0, note: '' });
    setEditingId(null);
    fetchData();
  };

  const handleEdit = (offer: PriceOffer) => {
    setEditingId(offer.id);
    setForm({
      productId: offer.product_id,
      supplier: offer.supplier_name,
      price: offer.price,
      note: offer.note || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm({ productId: '', supplier: '', price: 0, note: '' });
  };

  // Logic to group offers by supplier
  const groupedBySupplier = offers.reduce((acc, offer) => {
    const sName = offer.supplier_name;
    if (!acc[sName]) {
      const sInfo = suppliers.find(s => s.name === sName);
      acc[sName] = {
        name: sName,
        phone: sInfo?.phone || '-',
        email: sInfo?.email || '-',
        items: []
      };
    }
    acc[sName].items.push(offer);
    return acc;
  }, {} as Record<string, any>);

  // Helper to find market context for a product
  const getProductContext = (productId: string, currentOfferId: string) => {
    const allForProduct = offers
      .filter(o => o.product_id === productId)
      .sort((a, b) => a.price - b.price);
    
    const isCheapest = allForProduct[0]?.id === currentOfferId;
    const nextBest = isCheapest ? allForProduct[1] : allForProduct[0];

    return { isCheapest, nextBest };
  };

  return (
    <div className="space-y-8">
      {/* Input Form */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
        <h3 className="text-xl font-bold mb-6 text-slate-800">
          {editingId ? 'Teklifi Düzenle' : 'Yeni Dış Fiyat Teklifi Gir'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          <div className="lg:col-span-1">
            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Ürün Seçin</label>
            <select className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none" 
              value={form.productId} onChange={e => setForm({...form, productId: e.target.value})}>
              <option value="">Ürün Seçiniz...</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="lg:col-span-1">
            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Firma Seçin</label>
            <select 
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
              value={form.supplier} 
              onChange={e => setForm({...form, supplier: e.target.value})}
            >
              <option value="">Firma Seçiniz...</option>
              {suppliers.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Teklif Fiyatı (Birim)</label>
            <input type="number" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" placeholder="0.00"
              value={form.price} onChange={e => setForm({...form, price: Number(e.target.value)})}/>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Açıklama</label>
            <input className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" placeholder="Notlar"
              value={form.note} onChange={e => setForm({...form, note: e.target.value})}/>
          </div>
          <div className="flex flex-col space-y-2 lg:space-y-0">
            <button onClick={handleSave} className="bg-slate-900 text-white font-bold py-3 px-6 rounded-xl hover:bg-slate-800 transition-all shadow-sm">
              {editingId ? 'Güncelle' : 'Teklifi Kaydet'}
            </button>
            {editingId && (
              <button onClick={handleCancel} className="text-slate-500 font-bold text-xs hover:text-slate-800 transition-colors py-1">
                İptal Et
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Accordion List Grouped by Supplier */}
      <div className="space-y-3">
        {Object.values(groupedBySupplier).map((group: any) => (
          <div key={group.name} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <button 
              onClick={() => toggleSupplier(group.name)}
              className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors text-left"
            >
              <div className="flex items-center space-x-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${expandedSuppliers.has(group.name) ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                  <svg className={`w-5 h-5 transition-transform ${expandedSuppliers.has(group.name) ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7"/></svg>
                </div>
                <div>
                  <h4 className="text-lg font-black text-slate-800 uppercase tracking-tight">{group.name}</h4>
                  <div className="flex items-center space-x-3 text-[11px] font-bold text-slate-400 uppercase mt-0.5">
                    <span className="flex items-center"><svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z"/></svg>{group.phone}</span>
                    <span className="flex items-center"><svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/></svg>{group.email}</span>
                  </div>
                </div>
              </div>
              <div className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-lg text-[10px] font-black uppercase">
                {group.items.length} Ürün Teklifi
              </div>
            </button>

            {expandedSuppliers.has(group.name) && (
              <div className="p-3 bg-slate-50/30 border-t border-slate-50 space-y-2 animate-in slide-in-from-top-1 duration-200">
                {group.items.map((offer: PriceOffer) => {
                  const { isCheapest, nextBest } = getProductContext(offer.product_id, offer.id);
                  return (
                    <div key={offer.id} className="bg-white p-3 rounded-xl border border-slate-100 flex items-center justify-between group hover:border-indigo-200 transition-all shadow-sm">
                      <div className="flex items-center space-x-3">
                        {isCheapest && (
                          <div className="w-6 h-6 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center" title="En Uygun Fiyat">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"/></svg>
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-black text-slate-800">{offer.product?.name}</p>
                          {nextBest && (
                            <p className="text-[10px] text-slate-400 font-medium">
                              Bir sonraki en ucuz: <span className="font-bold text-slate-500">{nextBest.price.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}</span> ({nextBest.supplier_name})
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-6">
                        <div className="text-right">
                          <p className="text-lg font-black text-indigo-600">{offer.price.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}</p>
                          <p className="text-[9px] text-slate-300 italic">{offer.note || 'Not yok'}</p>
                        </div>
                        <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleEdit(offer)} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                          </button>
                          <button onClick={async () => { if(confirm('Silinsin mi?')) { await supabase.from('price_offers').delete().eq('id', offer.id); fetchData(); }}} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
        {Object.keys(groupedBySupplier).length === 0 && (
          <div className="bg-white p-12 rounded-3xl border border-dashed border-slate-200 text-center text-slate-400 italic">
            Henüz kayıtlı fiyat teklifi bulunmuyor.
          </div>
        )}
      </div>
    </div>
  );
};

export default FiyatTeklifleri;
