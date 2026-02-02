
import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Product, Supplier, PurchaseRequest, RequestStatus } from '../types';

const TalepEkrani: React.FC = () => {
  const [requests, setRequests] = useState<any[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedReq, setSelectedReq] = useState<PurchaseRequest | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Accordion states
  const [expandedDates, setExpandedDates] = useState<Set<string>>(new Set());
  const [expandedSuppliers, setExpandedSuppliers] = useState<Set<string>>(new Set());

  const [form, setForm] = useState({ productId: '', qty: 0, brand: '', feature: '', note: '' });
  const [receivedForm, setReceivedForm] = useState({ supplierId: '', unitPrice: 0, vat: 1 });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const { data: p } = await supabase.from('products').select('*').order('name');
    const { data: s } = await supabase.from('suppliers').select('*').order('name');
    // Join with orders details to calculate totals in hierarchy
    const { data: r } = await supabase.from('purchase_requests')
      .select('*, product:products(*), orders(*, supplier:suppliers(name))')
      .order('created_at', { ascending: false });
    
    if (p) setProducts(p);
    if (s) setSuppliers(s);
    if (r) setRequests(r);
  };

  const handleSubmitRequest = async () => {
    if (!form.productId || form.qty <= 0) return;

    const payload = {
      product_id: form.productId,
      quantity: form.qty,
      brand: form.brand,
      feature: form.feature,
      note: form.note,
    };

    if (editingId) {
      await supabase.from('purchase_requests').update(payload).eq('id', editingId);
    } else {
      await supabase.from('purchase_requests').insert([{ ...payload, status: 'Beklemede' }]);
    }

    setForm({ productId: '', qty: 0, brand: '', feature: '', note: '' });
    setEditingId(null);
    fetchData();
  };

  const handleEdit = (req: PurchaseRequest) => {
    setEditingId(req.id);
    setForm({
      productId: req.product_id,
      qty: req.quantity,
      brand: req.brand || '',
      feature: req.feature || '',
      note: req.note || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateStatus = async (id: string, newStatus: RequestStatus) => {
    if (newStatus === 'Teslim Alındı') {
      const req = requests.find(r => r.id === id);
      if (req) {
        setSelectedReq(req);
        setIsModalOpen(true);
      }
      return;
    }
    await supabase.from('purchase_requests').update({ status: newStatus }).eq('id', id);
    fetchData();
  };

  const handleFinalizeReceived = async () => {
    if (!selectedReq || !receivedForm.supplierId) return;

    const totalPrice = (receivedForm.unitPrice * selectedReq.quantity) * (1 + receivedForm.vat / 100);

    await supabase.from('orders').insert([{
      request_id: selectedReq.id,
      product_id: selectedReq.product_id,
      supplier_id: receivedForm.supplierId,
      unit_price: receivedForm.unitPrice,
      vat_rate: receivedForm.vat,
      total_price: totalPrice
    }]);

    await supabase.from('purchase_requests').update({ status: 'Teslim Alındı' }).eq('id', selectedReq.id);

    setIsModalOpen(false);
    setSelectedReq(null);
    setReceivedForm({ supplierId: '', unitPrice: 0, vat: 1 });
    fetchData();
  };

  const toggleDate = (date: string) => {
    const newSet = new Set(expandedDates);
    if (newSet.has(date)) newSet.delete(date); else newSet.add(date);
    setExpandedDates(newSet);
  };

  const toggleSupplier = (key: string) => {
    const newSet = new Set(expandedSuppliers);
    if (newSet.has(key)) newSet.delete(key); else newSet.add(key);
    setExpandedSuppliers(newSet);
  };

  // Grouping and Calculation logic for "Teslim Alındı"
  const activeRequests = requests.filter(r => r.status !== 'Teslim Alındı');
  const completedRequests = requests.filter(r => r.status === 'Teslim Alındı');

  const groupedData = completedRequests.reduce((acc, req) => {
    const date = new Date(req.created_at).toLocaleDateString('tr-TR');
    const order = req.orders?.[0];
    const supplierName = order?.supplier?.name || 'Belirsiz Tedarikçi';
    const amount = order?.total_price || 0;

    if (!acc[date]) {
      acc[date] = { 
        suppliers: {}, 
        totalAmount: 0, 
        supplierCount: 0, 
        itemCount: 0 
      };
    }

    if (!acc[date].suppliers[supplierName]) {
      acc[date].suppliers[supplierName] = { 
        items: [], 
        totalAmount: 0, 
        itemCount: 0 
      };
      acc[date].supplierCount++;
    }

    acc[date].suppliers[supplierName].items.push(req);
    acc[date].suppliers[supplierName].totalAmount += amount;
    acc[date].suppliers[supplierName].itemCount++;
    acc[date].totalAmount += amount;
    acc[date].itemCount++;

    return acc;
  }, {} as Record<string, any>);

  return (
    <div className="space-y-8">
      {/* Form Section */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
        <h3 className="text-xl font-bold mb-6 text-slate-800">
          {editingId ? 'Talebi Düzenle' : 'Yeni Malzeme Talebi Oluştur'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 items-end">
          <div className="lg:col-span-2">
            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Ürün Seçin</label>
            <select className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none" 
              value={form.productId} onChange={e => setForm({...form, productId: e.target.value})}>
              <option value="">Ürün/Birim Seçiniz...</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.unit})</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Miktar</label>
            <input type="number" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" placeholder="Miktar"
              value={form.qty} onChange={e => setForm({...form, qty: Number(e.target.value)})}/>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Marka</label>
            <input className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" placeholder="Marka"
              value={form.brand} onChange={e => setForm({...form, brand: e.target.value})}/>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Not</label>
            <input className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" placeholder="Not"
              value={form.note} onChange={e => setForm({...form, note: e.target.value})}/>
          </div>
          <div className="flex flex-col space-y-2">
            <button onClick={handleSubmitRequest} className="bg-indigo-600 text-white font-bold py-3 px-6 rounded-xl hover:bg-indigo-700 transition-all shadow-lg flex items-center justify-center space-x-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg>
              <span>{editingId ? 'Güncelle' : 'Talebi Gönder'}</span>
            </button>
            {editingId && (
              <button onClick={() => { setEditingId(null); setForm({ productId: '', qty: 0, brand: '', feature: '', note: '' }); }} className="text-slate-400 text-xs font-bold hover:text-slate-600">İptal Et</button>
            )}
          </div>
        </div>
      </div>

      {/* Active Requests List */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 bg-slate-50/50 border-b border-slate-100 flex items-center space-x-2">
          <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div>
          <h4 className="font-bold text-slate-700 uppercase text-xs tracking-widest">Aktif İşlemler</h4>
        </div>
        <table className="w-full text-left">
          <thead className="bg-slate-50/30 border-b">
            <tr>
              <th className="p-6 font-bold text-slate-500 text-xs uppercase">Tarih</th>
              <th className="p-6 font-bold text-slate-500 text-xs uppercase">Ürün / Miktar</th>
              <th className="p-6 font-bold text-slate-500 text-xs uppercase">Detaylar</th>
              <th className="p-6 font-bold text-slate-500 text-xs uppercase">Durum</th>
              <th className="p-6 font-bold text-slate-500 text-xs uppercase text-right">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {activeRequests.map(req => (
              <tr key={req.id} className="hover:bg-slate-50 transition-colors">
                <td className="p-6 text-slate-400 text-xs">{new Date(req.created_at).toLocaleString('tr-TR')}</td>
                <td className="p-6">
                  <p className="font-black text-slate-800">{req.product?.name}</p>
                  <p className="text-indigo-600 font-bold text-sm">{req.quantity} {req.product?.unit}</p>
                </td>
                <td className="p-6">
                  <p className="text-xs text-slate-500 font-bold uppercase">{req.brand || '-'}</p>
                  <p className="text-xs text-slate-400">{req.note || ''}</p>
                </td>
                <td className="p-6">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                    req.status === 'Beklemede' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                  }`}>
                    {req.status}
                  </span>
                </td>
                <td className="p-6 text-right space-x-2">
                  <div className="flex items-center justify-end space-x-2">
                    {req.status === 'Beklemede' && (
                      <button onClick={() => handleUpdateStatus(req.id, 'Sipariş Verildi')} className="px-3 py-1 text-[10px] font-bold bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors border border-blue-100">SİPARİŞ VER</button>
                    )}
                    {req.status === 'Sipariş Verildi' && (
                      <button onClick={() => handleUpdateStatus(req.id, 'Teslim Alındı')} className="px-3 py-1 text-[10px] font-bold bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors border border-emerald-100">TESLİM AL</button>
                    )}
                    <button onClick={() => handleEdit(req)} className="p-1 text-slate-300 hover:text-blue-500 transition-colors">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                    </button>
                    <button onClick={async () => { if(confirm('Silinsin mi?')) { await supabase.from('purchase_requests').delete().eq('id', req.id); fetchData(); }}} className="p-1 text-red-300 hover:text-red-600">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Grouped Completed Requests (Archive Section) */}
      <div className="space-y-4">
        <div className="px-2 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"/></svg>
            <h4 className="font-bold text-slate-500 uppercase text-xs tracking-widest">Teslimat Arşivi</h4>
          </div>
        </div>

        {/* Use explicit cast to [string, any] to avoid 'unknown' type error in some environments */}
        {Object.entries(groupedData).map(([date, dateData]: [string, any]) => (
          <div key={date} className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
            {/* 1. SEVİYE: TARİH SATIRI (Özet Bilgili) */}
            <button 
              onClick={() => toggleDate(date)}
              className="w-full flex items-center justify-between p-5 hover:bg-slate-50 transition-colors border-b border-slate-50"
            >
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center font-bold text-xs uppercase tracking-tighter leading-none text-center p-1">
                  {date.split('.').slice(0,2).join('\n')}
                </div>
                <div className="text-left">
                  <p className="font-black text-slate-800 text-lg">{date}</p>
                  <div className="flex items-center space-x-3 mt-0.5">
                    {/* Fixed 'unknown' type error by relying on cast to 'any' for dateData */}
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{dateData.supplierCount} TEDARİKÇİ</span>
                    <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{dateData.itemCount} ÜRÜN</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-6">
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 font-bold uppercase mb-0.5">Toplam Alım</p>
                  <p className="text-xl font-black text-slate-900">{dateData.totalAmount.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}</p>
                </div>
                <svg className={`w-6 h-6 text-slate-300 transition-transform duration-300 ${expandedDates.has(date) ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"/></svg>
              </div>
            </button>

            {expandedDates.has(date) && (
              <div className="p-4 space-y-3 bg-slate-50/30">
                {/* Fixed 'unknown' type error for dateData.suppliers by relying on cast to 'any' */}
                {Object.entries(dateData.suppliers).map(([supplierName, supplierInfo]: [string, any]) => {
                  const supplierKey = `${date}-${supplierName}`;
                  return (
                    <div key={supplierKey} className="bg-white rounded-xl border border-slate-100 shadow-sm">
                      {/* 2. SEVİYE: TEDARİKÇİ SATIRI (Özet Bilgili) */}
                      <button 
                        onClick={() => toggleSupplier(supplierKey)}
                        className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
                          </div>
                          <div className="text-left">
                            <p className="font-bold text-slate-700">{supplierName}</p>
                            {/* Fixed 'unknown' type error for supplierInfo */}
                            <p className="text-[10px] text-slate-400 font-bold uppercase">{supplierInfo.itemCount} ÜRÜN KALEMİ</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-4">
                          <p className="font-black text-emerald-600">{supplierInfo.totalAmount.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}</p>
                          <svg className={`w-4 h-4 text-slate-300 transition-transform ${expandedSuppliers.has(supplierKey) ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"/></svg>
                        </div>
                      </button>

                      {expandedSuppliers.has(supplierKey) && (
                        <div className="p-4 pt-0 border-t border-slate-50">
                          <table className="w-full text-left text-sm">
                            <thead>
                              <tr className="text-slate-400 font-bold uppercase text-[10px] tracking-widest border-b border-slate-50">
                                <th className="py-3 px-2">Ürün Adı</th>
                                <th className="py-3 px-2">Miktar</th>
                                <th className="py-3 px-2">Not/Marka</th>
                                <th className="py-3 px-2 text-right">Toplam Tutar</th>
                                <th className="py-3 px-2 text-right">İşlem</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                              {(supplierInfo as any).items.map((item: any) => (
                                <tr key={item.id} className="text-slate-600 hover:bg-slate-50/50 transition-colors">
                                  <td className="py-3 px-2 font-black text-slate-800">{item.product?.name}</td>
                                  <td className="py-3 px-2 font-bold text-slate-500">{item.quantity} {item.product?.unit}</td>
                                  <td className="py-3 px-2 italic text-slate-400 text-xs">{item.brand || '-'} {item.note ? `(${item.note})` : ''}</td>
                                  <td className="py-3 px-2 text-right font-black text-indigo-600">
                                    {(item.orders?.[0]?.total_price || 0).toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
                                  </td>
                                  <td className="py-3 px-2 text-right space-x-2">
                                    <div className="flex items-center justify-end space-x-1">
                                      <button onClick={() => handleEdit(item)} className="p-1.5 text-slate-300 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all" title="Güncelle">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                                      </button>
                                      <button onClick={async () => { if(confirm('Bu kaydı silmek istediğinize emin misiniz?')) { await supabase.from('purchase_requests').delete().eq('id', item.id); fetchData(); }}} className="p-1.5 text-red-200 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all" title="Sil">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
        {Object.keys(groupedData).length === 0 && (
          <div className="p-12 text-center text-slate-400 bg-white rounded-3xl border-2 border-dashed border-slate-100 italic">
            Arşiv henüz boş. Teslim alınan ürünler burada kronolojik olarak gruplanacaktır.
          </div>
        )}
      </div>

      {/* Receive Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl animate-in zoom-in duration-300 border border-slate-100">
            <h2 className="text-2xl font-black text-slate-800 mb-2 flex items-center space-x-3">
              <svg className="w-8 h-8 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>
              <span>Teslimat Detayları</span>
            </h2>
            <p className="text-slate-500 mb-6 font-medium">Bu işlem ürünü kesinleşmiş bir alım olarak kaydeder.</p>
            
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">Tedarikçi Seçimi</label>
                <select className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:border-indigo-500" 
                  value={receivedForm.supplierId} onChange={e => setReceivedForm({...receivedForm, supplierId: e.target.value})}>
                  <option value="">Tedarikçi seçin...</option>
                  {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">Birim Fiyat (KDV Hariç)</label>
                  <input type="number" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:border-indigo-500" placeholder="0.00"
                    value={receivedForm.unitPrice} onChange={e => setReceivedForm({...receivedForm, unitPrice: Number(e.target.value)})}/>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">KDV (%)</label>
                  <input type="number" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:border-indigo-500"
                    value={receivedForm.vat} onChange={e => setReceivedForm({...receivedForm, vat: Number(e.target.value)})}/>
                </div>
              </div>

              <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100 flex justify-between items-center">
                <div>
                  <p className="text-emerald-800 font-bold text-sm">Hesaplanan Toplam</p>
                  <p className="text-slate-500 text-xs">Miktar: {selectedReq?.quantity} {selectedReq?.product?.unit}</p>
                </div>
                <p className="text-2xl font-black text-emerald-700">
                  {((receivedForm.unitPrice * (selectedReq?.quantity || 0)) * (1 + receivedForm.vat / 100)).toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
                </p>
              </div>

              <div className="flex space-x-4 pt-4">
                <button onClick={() => setIsModalOpen(false)} className="flex-1 py-4 font-bold text-slate-500 hover:bg-slate-50 rounded-2xl transition-colors">Vazgeç</button>
                <button onClick={handleFinalizeReceived} className="flex-1 py-4 font-bold bg-slate-900 text-white rounded-2xl shadow-lg hover:bg-slate-800 transition-colors">Onayla</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TalepEkrani;
