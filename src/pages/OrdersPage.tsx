import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { motion } from 'motion/react';
import { clsx } from 'clsx';
import LeadDrawer from '../components/Leads/LeadDrawer';

const OrdersPage = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLead, setSelectedLead] = useState<any>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      // Fetching from /orders (assuming backend provides this)
      // If /orders doesn't exist yet, we fallback gracefully
      const res = await api.get('/orders').catch(() => ({ data: [] }));
      setOrders(res.data.data || res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openDrawer = (lead: any) => {
    setSelectedLead(lead);
    setDrawerOpen(true);
  };

  const filteredOrders = orders.filter(o => 
    o.lead?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.lead?.phone_number?.includes(searchTerm) ||
    o.items?.some((i: any) => i.product_name?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="p-4 md:p-10 space-y-6 md:space-y-10 animate-entry">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-navy tracking-tight">Gestion des Commandes</h1>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Suivi des ventes et transactions clients</p>
        </div>

        <div className="flex-1 lg:max-w-xl relative group">
          <i className="ti ti-search absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 text-xl group-focus-within:text-blue-600 transition-colors"></i>
          <input 
            type="text" 
            placeholder="Rechercher par client ou produit..." 
            className="w-full bg-white border border-slate-200 rounded-[1.5rem] py-4 pl-14 pr-6 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all font-medium text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <button onClick={fetchOrders} className="w-12 h-12 md:w-14 md:h-14 shrink-0 rounded-2xl bg-white border border-slate-100 text-navy flex items-center justify-center hover:shadow-xl transition-all">
          <i className={clsx("ti ti-refresh text-xl", loading && "animate-spin")}></i>
        </button>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-8 py-5 micro-label">Client</th>
                <th className="px-8 py-5 micro-label">Produits</th>
                <th className="px-8 py-5 micro-label text-center">Total</th>
                <th className="px-8 py-5 micro-label text-center">Acompte</th>
                <th className="px-8 py-5 micro-label text-center">Paiement</th>
                <th className="px-8 py-5 micro-label text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                [1,2,3,4,5].map(i => (
                  <tr key={i} className="animate-pulse">
                     <td colSpan={6} className="px-8 py-10"><div className="h-4 bg-slate-100 rounded-full w-full"></div></td>
                  </tr>
                ))
              ) : filteredOrders.length > 0 ? filteredOrders.map((order, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 transition-all cursor-pointer" onClick={() => openDrawer(order.lead)}>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-black">
                        {order.lead?.full_name?.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-navy leading-tight">{order.lead?.full_name}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase">{order.lead?.phone_number}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                     <div className="space-y-1">
                        {order.items?.map((item: any, i: number) => (
                          <p key={i} className="text-xs font-semibold text-slate-600">
                             {item.quantity}x {item.product_name}
                          </p>
                        ))}
                     </div>
                  </td>
                  <td className="px-8 py-6 text-center font-black text-navy">{order.total_value} DH</td>
                  <td className="px-8 py-6 text-center">
                    <span className="px-3 py-1 rounded-lg bg-emerald-50 text-emerald-600 font-bold text-[10px]">
                      {order.acompte} DH
                    </span>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <span className="px-3 py-1 rounded-lg bg-slate-100 text-slate-600 font-black text-[9px] uppercase tracking-widest">
                      {order.payment_method}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right pr-12">
                    <p className="text-xs font-bold text-navy">{new Date(order.purchase_date).toLocaleDateString()}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">{new Date(order.purchase_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} className="py-20 text-center">
                    <i className="ti ti-shopping-cart text-4xl text-slate-200 mb-4 inline-block"></i>
                    <p className="micro-label text-slate-400 font-black uppercase">Aucune commande enregistrée</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <LeadDrawer 
        isOpen={drawerOpen} 
        lead={selectedLead} 
        onClose={() => setDrawerOpen(false)} 
        onStatusUpdate={fetchOrders}
      />
    </div>
  );
};

export default OrdersPage;
