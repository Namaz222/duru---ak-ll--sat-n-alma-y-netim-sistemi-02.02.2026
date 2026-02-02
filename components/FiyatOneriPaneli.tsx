
import React, { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { MonthlyBestPrice, PurchaseRequest } from '../types';

const FiyatOneriPaneli: React.FC = () => {
  const [suggestions, setSuggestions] = useState<MonthlyBestPrice[]>([]);
  const [pendingProducts, setPendingProducts] = useState<PurchaseRequest[]>([]);
  const [expandedSuppliers, setExpandedSuppliers] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchIntelligence();
  }, []);

  const fetchIntelligence = async () => {
    setLoading(true);
    const { data: reqs } = await supabase.from('purchase_requests').select('*, product:products(*)').eq('status', 'Beklemede');
    if (reqs) setPendingProducts(reqs as PurchaseRequest[]);

    const { data: bests } = await supabase.from('monthly_best_prices').select('*');
    if (bests) setSuggestions(bests);
    setLoading(false);
  };

  const toggleSupplier = (name: string) => {
    const newSet = new Set(expandedSuppliers);
    if (newSet.has(name)) newSet.delete(name); else newSet.add(name);
    setExpandedSuppliers(newSet);
  };

  // Group matches by supplier and calculate totals
  const groupedBySupplier = pendingProducts.reduce((acc, req) => {
    // Find the best suggestion for this product
    const best = suggestions.find(s => s.product_id === req.product_id);
    if (best) {
      const sName = best.supplier_name;
      const itemTotal = best.best_price * req.quantity;

      if (!acc[sName]) {
        acc[sName] = {
          name: sName,
          contact: best.supplier_contact,
          email: best.supplier_email,
          sourceTypes: new Set<string>(),
          totalSupplierAmount: 0,
          items: []
        };
      }
      
      // Ensure we only add the best/latest price for this product in this supplier group
      const existingItem = acc[sName].items.find((i: any) => i.req.product_id === req.product_id);
      if (!existingItem) {
        acc[sName].items.push({ req, best, itemTotal });
        acc[sName].totalSupplierAmount += itemTotal;
        acc[sName].sourceTypes.add(best.source_type);
      }
    }
    return acc;
  }, {} as Record<string, any>);

  // Products with no match
  const noMatchProducts = pendingProducts.filter(req => !suggestions.some(s => s.product_id === req.product_id));

  return (
    <div className="space-y-6">
      <div className="bg-indigo-900 text-white p-8 rounded-[2.5rem] shadow-xl relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-3xl font-black mb-1 flex items-center space-x-3">
            <svg className="w-8 h-8 text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
            <span>Akıllı Fiyat Önerileri</span>
          </h2>
          <p className="text-indigo-200 text-sm font-medium max-w-2xl">
            Tedarikçi bazlı analiz: Satırlara tıklayarak ürün detaylarını görebilir ve merkezi birim fiyatları inceleyebilirsiniz.
          </p>
        </div>
        <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/20 rounded-full -mr-16 -mt-16 blur-2xl"></div>
      </div>

      <div className="space-y-3">
        {pendingProducts.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl border-2 border-dashed border-slate-100 text-center">
            <p className="text-slate-400 font-bold italic">Bekleyen talep bulunmadığı için analiz yapılamıyor.</p>
          </div>
        ) : (
          <>
            {Object.values(groupedBySupplier).map((group: any) => (
              <div key={group.name} className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                {/* Accordion Header / Supplier Row */}
                <button 
                  onClick={() => toggleSupplier(group.name)}
                  className="w-full text-left bg-slate-50/50 hover:bg-slate-50 transition-colors border-b border-slate-100 p-5 flex flex-wrap items-center justify-between"
                >
                  <div className="flex items-center space-x-4">
                    <div className={`p-2 rounded-xl ${expandedSuppliers.has(group.name) ? 'bg-indigo-600 text-white' : 'bg-white text-slate-400 border border-slate-200'}`}>
                      <svg className={`w-5 h-5 transition-transform ${expandedSuppliers.has(group.name) ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"/></svg>
                    </div>
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">{group.name}</h3>
                        <div className="flex space-x-1">
                          {Array.from(group.sourceTypes).map((type: any) => (
                            <span key={type} className={`text-[9px] font-black px-2 py-0.5 rounded-md ${type === 'INTERNAL' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                              {type === 'INTERNAL' ? 'İÇ KAYNAK' : 'DIŞ TEKLİF'}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center space-x-4 text-slate-600 font-bold">
                        <span className="text-base flex items-center">
                          <svg className="w-4 h-4 mr-1 text-indigo-500" fill="currentColor" viewBox="0 0 20 20"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z"/></svg>
                          {group.contact || 'No Phone'}
                        </span>
                        <span className="text-base flex items-center">
                          <svg className="w-4 h-4 mr-1 text-indigo-500" fill="currentColor" viewBox="0 0 20 20"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/></svg>
                          {group.email || 'No Email'}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right mt-4 sm:mt-0">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Tedarikçi Toplamı</p>
                    <p className="text-2xl font-black text-indigo-600">
                      {group.totalSupplierAmount.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
                    </p>
                    <p className="text-[10px] text-slate-400 font-medium">{group.items.length} Ürün Kalemi</p>
                  </div>
                </button>
                
                {/* Accordion Content / Product List */}
                {expandedSuppliers.has(group.name) && (
                  <div className="p-3 bg-slate-50/30 space-y-2 animate-in slide-in-from-top-2 duration-300">
                    {group.items.map(({ req, best, itemTotal }: any, idx: number) => (
                      <div key={idx} className="grid grid-cols-3 items-center p-4 bg-white border border-slate-100 rounded-2xl hover:border-indigo-200 transition-all shadow-sm">
                        {/* Sol: Ürün Bilgisi */}
                        <div className="flex flex-col">
                          <div className="flex items-center space-x-2">
                            <p className="text-sm font-black text-slate-800">{req.product?.name}</p>
                            {best.source_type === 'EXTERNAL' && (
                              <span className="text-[8px] font-black bg-amber-50 text-amber-600 border border-amber-100 px-1.5 py-0.5 rounded uppercase">DIŞ TEKLİF</span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">TALEP: {req.quantity} {req.product?.unit}</p>
                        </div>

                        {/* Orta: Birim Fiyat (Satırın tam ortasında ve renkli) */}
                        <div className="text-center">
                          <p className="text-[10px] text-slate-400 font-bold uppercase leading-none mb-1">Birim Fiyat</p>
                          <p className="text-xl font-black text-indigo-600 tracking-tight">
                            {best.best_price.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
                          </p>
                        </div>

                        {/* Sağ: Kalem Toplamı */}
                        <div className="text-right">
                          <p className="text-[10px] text-slate-400 font-bold uppercase leading-none mb-1">Kalem Toplamı</p>
                          <p className="text-lg font-black text-slate-900">
                            {itemTotal.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* No Match Section */}
            {noMatchProducts.length > 0 && (
              <div className="mt-10">
                <div className="px-4 mb-3 flex items-center space-x-2">
                  <div className="w-1.5 h-1.5 bg-slate-300 rounded-full"></div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Fiyat Verisi Bulunmayan Talepler</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  {noMatchProducts.map(req => (
                    <div key={req.id} className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                      <p className="font-bold text-slate-600 text-sm">{req.product?.name}</p>
                      <p className="text-[10px] text-slate-400 uppercase mt-1">Miktar: {req.quantity} {req.product?.unit}</p>
                      <p className="text-[9px] text-slate-300 italic mt-2">Son 30 güne ait teklif veya alım kaydı yok.</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default FiyatOneriPaneli;
