import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx } from 'clsx';
import api from '../../api/axios';

interface LeadDrawerProps {
  lead: any;
  isOpen: boolean;
  onClose: () => void;
  onStatusUpdate?: () => void;
}

const STATUSES = [
  { id: 'nouveau', label: 'Nouveau' },
  { id: 'doublon', label: 'Doublon' },
  { id: 'confirmé', label: 'Confirmé' },
  { id: 'injoignable', label: 'Injoignable' },
  { id: 'rappel', label: 'Rappel' },
  { id: 'annulé', label: 'Annulé' },
  { id: 'livraison', label: 'Livraison' },
  { id: 'retourné', label: 'Retourné' },
  { id: 'client', label: 'Client' },
];

const LeadDrawer: React.FC<LeadDrawerProps> = ({ lead, isOpen, onClose, onStatusUpdate }) => {
  const [activeTab, setActiveTab] = React.useState('info');
  const [history, setHistory] = React.useState<any[]>([]);
  const [ordersHistory, setOrdersHistory] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [formData, setFormData] = React.useState<any>({});
  const [newStatus, setNewStatus] = React.useState('');
  const [statusNote, setStatusNote] = React.useState('');
  const [purchaseData, setPurchaseData] = React.useState({
    product_name: '',
    quantity: 1,
    unit_price: 0,
    total_price: 0,
    acompte: 0,
    payment_method: 'cash'
  });

  React.useEffect(() => {
    if (lead) {
      setFormData({
        full_name: lead.full_name,
        phone_number: lead.phone_number,
        wilaya: lead.wilaya || '',
        commune: lead.commune || '',
        address: lead.address || '',
        note: lead.note || ''
      });
      setNewStatus(lead.status);
    }
  }, [lead]);

  React.useEffect(() => {
    if (isOpen && lead?.id && activeTab === 'history') {
      api.get(`/leads/${lead.id}/history`).then(res => setHistory(res.data));
    }
    if (isOpen && lead?.id && activeTab === 'purchase') {
      api.get(`/leads/${lead.id}/purchases`).then(res => setOrdersHistory(res.data)).catch(() => setOrdersHistory([]));
    }
  }, [isOpen, lead?.id, activeTab]);

  if (!lead) return null;

  const handleUpdateInfo = async () => {
    setLoading(true);
    try {
      await api.patch(`/leads/${lead.id}`, formData);
      onStatusUpdate?.();
      alert('Informations mises à jour');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (newStatus === lead.status && !statusNote) return;
    setLoading(true);
    try {
      await api.patch(`/leads/${lead.id}/status`, {
        status: newStatus,
        note: statusNote
      });
      onStatusUpdate?.();
      setStatusNote('');
      setActiveTab('history');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterPurchase = async () => {
    setLoading(true);
    try {
      await api.post(`/leads/${lead.id}/purchase`, {
        acompte: purchaseData.acompte,
        payment_method: purchaseData.payment_method,
        items: [
          {
            product_name: purchaseData.product_name,
            quantity: purchaseData.quantity,
            unit_price: purchaseData.unit_price,
            is_machine: false
          }
        ]
      });
      onStatusUpdate?.();
      setActiveTab('info');
      alert('Vente enregistrée !');
    } catch (err) {
      console.error(err);
      alert('Erreur lors de l\'enregistrement de la vente');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'info', label: 'Info Client', icon: 'ti-user' },
    { id: 'history', label: 'Historique', icon: 'ti-history' },
    { id: 'purchase', label: 'Achat', icon: 'ti-shopping-cart' },
    { id: 'ads', label: 'Données Ads', icon: 'ti-brand-meta' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-navy/20 backdrop-blur-md z-[100]"
          />
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ type: 'spring', damping: 30, stiffness: 300, mass: 0.8 }}
            className="fixed inset-0 bg-white z-[101] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-6 md:p-10 lg:p-12 bg-white border-b border-slate-50 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-4 md:gap-8">
                <div className="relative shrink-0">
                   <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${lead.full_name}`} className="w-14 h-14 md:w-20 md:h-20 rounded-2xl md:rounded-[2rem] shadow-2xl shadow-slate-200" />
                   <div className="absolute -bottom-1 -right-1 w-4 h-4 md:w-6 md:h-6 bg-emerald-500 border-2 md:border-4 border-white rounded-full"></div>
                </div>
                <div className="min-w-0">
                  <h2 className="text-xl md:text-3xl font-black text-navy tracking-tight truncate">{lead.full_name}</h2>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-1 md:mt-2">
                    <p className="micro-label text-blue-600 flex items-center gap-2 whitespace-nowrap">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
                      ID: #{lead.id}
                    </p>
                    <span className="hidden md:block w-1 h-1 bg-slate-200 rounded-full"></span>
                    <p className="micro-label text-slate-400 font-bold uppercase tracking-widest leading-none bg-slate-100 px-3 py-1 rounded-lg truncate max-w-[150px] md:max-w-none">
                      {lead.campaign?.name || 'Campagne Directe'}
                    </p>
                  </div>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="w-12 h-12 md:w-16 md:h-16 flex items-center justify-center rounded-2xl bg-slate-50 text-slate-400 hover:text-navy hover:bg-white hover:shadow-xl transition-all border border-transparent hover:border-slate-100 group shrink-0"
              >
                <i className="ti ti-x text-2xl md:text-3xl group-hover:rotate-90 transition-transform"></i>
              </button>
            </div>

            {/* Tabs */}
            <div className="px-6 md:px-10 lg:px-12 pt-4 bg-white shrink-0">
              <div className="flex bg-slate-50/50 p-1.5 md:p-2 rounded-xl md:rounded-[1.5rem] border border-slate-100 overflow-x-auto scrollbar-hide no-scrollbar">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={clsx(
                      "flex-1 flex items-center justify-center gap-2 py-2.5 md:py-3 px-3 md:px-4 text-[9px] md:text-[10px] font-black uppercase tracking-widest transition-all rounded-lg md:rounded-xl whitespace-nowrap min-w-[100px] md:min-w-0",
                      activeTab === tab.id 
                        ? "bg-white text-blue-600 shadow-sm border border-slate-100" 
                        : "text-slate-400 hover:text-navy"
                    )}
                  >
                    <i className={clsx("ti text-lg", tab.icon)}></i>
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-6 md:p-10 custom-scrollbar">
              {activeTab === 'info' && (
                <div className="space-y-8 md:space-y-10">
                  <div className="flex flex-col md:flex-row bg-blue-50 p-5 md:p-6 rounded-2xl md:rounded-[2rem] border border-blue-100 gap-4 md:gap-6">
                     <div className="flex-1 space-y-2">
                        <label className="micro-label text-blue-600 ml-2">Statut</label>
                        <select 
                          className="w-full bg-white border border-blue-200 rounded-xl md:rounded-2xl py-3 px-4 outline-none font-bold text-navy text-sm shadow-sm"
                          value={newStatus}
                          onChange={e => setNewStatus(e.target.value)}
                        >
                           {STATUSES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                        </select>
                     </div>
                     <div className="flex-[2] space-y-2">
                        <label className="micro-label text-blue-600 ml-2">Note de suivi</label>
                        <div className="flex gap-2">
                           <input 
                            type="text" 
                            placeholder="Note..."
                            className="flex-1 bg-white border border-blue-200 rounded-xl md:rounded-2xl py-3 px-4 outline-none font-medium text-sm shadow-sm"
                            value={statusNote}
                            onChange={e => setStatusNote(e.target.value)}
                           />
                           <button 
                            disabled={loading}
                            onClick={handleUpdateStatus}
                            className="bg-blue-600 text-white px-4 md:px-6 rounded-xl md:rounded-2xl font-black uppercase tracking-widest text-[9px] shadow-lg shadow-blue-600/20 disabled:opacity-50"
                           >OK</button>
                        </div>
                     </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                    <div className="space-y-2">
                      <label className="micro-label ml-2">Identité</label>
                      <input type="text" value={formData.full_name} onChange={e => setFormData({...formData, full_name: e.target.value})} className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 md:py-4 px-6 outline-none focus:bg-white focus:border-blue-600 transition-all font-semibold" />
                    </div>
                    <div className="space-y-2">
                      <label className="micro-label ml-2">Téléphone</label>
                      <input type="text" value={formData.phone_number} onChange={e => setFormData({...formData, phone_number: e.target.value})} className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 md:py-4 px-6 outline-none focus:bg-white focus:border-blue-600 transition-all font-semibold" />
                    </div>
                  </div>

                  <div className="p-6 md:p-8 rounded-2xl md:rounded-[2rem] border border-slate-100 bg-slate-50/50 space-y-6 md:space-y-8">
                    <h4 className="micro-label text-navy flex items-center gap-2">
                       <i className="ti ti-map-pin text-lg text-blue-600"></i> Localisation
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
                       <div className="space-y-2">
                          <p className="micro-label pb-1 opacity-50">Wilaya</p>
                          <input type="text" value={formData.wilaya} onChange={e => setFormData({...formData, wilaya: e.target.value})} className="w-full bg-white border border-slate-100 rounded-xl py-2.5 px-4 shadow-sm font-bold text-navy text-sm uppercase" />
                       </div>
                       <div className="space-y-2">
                          <p className="micro-label pb-1 opacity-50">Commune</p>
                          <input type="text" value={formData.commune} onChange={e => setFormData({...formData, commune: e.target.value})} className="w-full bg-white border border-slate-100 rounded-xl py-2.5 px-4 shadow-sm font-bold text-navy text-sm uppercase" />
                       </div>
                       <div className="md:col-span-2 space-y-2">
                          <p className="micro-label pb-1 opacity-50">Adresse / Commentaire</p>
                          <textarea 
                            className="w-full bg-white border border-slate-100 rounded-2xl py-4 px-6 outline-none shadow-sm text-sm font-semibold text-slate-500 italic min-h-[100px]"
                            value={formData.note}
                            onChange={e => setFormData({...formData, note: e.target.value})}
                          />
                       </div>
                    </div>
                  </div>

                  {lead.extra_data && Object.keys(lead.extra_data).length > 0 && (
                    <div className="p-6 md:p-8 rounded-2xl md:rounded-[2rem] border border-slate-100 bg-amber-50/30 space-y-6">
                      <h4 className="micro-label text-amber-600 flex items-center gap-2">
                         <i className="ti ti-database text-lg"></i> Champs Personnalisés
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {Object.entries(lead.extra_data).map(([key, value]: [string, any]) => (
                          <div key={key} className="space-y-1">
                            <p className="micro-label opacity-40 capitalize">{key.replace(/_/g, ' ')}</p>
                            <p className="text-sm font-black text-navy">{String(value)}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div className="pt-4">
                     <button 
                      onClick={handleUpdateInfo}
                      disabled={loading}
                      className="w-full py-4 rounded-2xl bg-white border border-slate-200 text-blue-600 font-black uppercase tracking-widest text-[9px] md:text-[10px] shadow-sm hover:shadow-xl transition-all"
                     >Mettre à jour les informations</button>
                  </div>
                </div>
              )}

              {activeTab === 'history' && (
                <div className="space-y-8">
                  {history.map((item, i) => (
                    <div key={item.id} className="flex gap-6 relative group">
                       {i !== history.length - 1 && <div className="absolute left-[27px] top-14 bottom-0 w-1 bg-slate-100 rounded-full" />}
                       <div className="w-14 h-14 rounded-2xl bg-white border border-slate-100 shadow-xl flex items-center justify-center z-10 transition-transform group-hover:scale-110">
                          <i className="ti ti-dots-vertical text-slate-300"></i>
                       </div>
                       <div className="flex-1 pb-10">
                          <div className="flex items-center justify-between mb-2">
                             <h4 className="text-sm font-black text-navy">{item.old_status} → {item.new_status}</h4>
                             <span className="micro-label text-slate-300">{new Date(item.created_at).toLocaleString()}</span>
                          </div>
                          <div className="bg-slate-50 p-5 rounded-[1.5rem] border border-slate-100">
                             <p className="text-sm font-semibold text-slate-600 italic">"{item.note || 'Pas de note'}"</p>
                             <div className="flex items-center gap-2 mt-4">
                                <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${item.user?.name}`} className="w-5 h-5 rounded-lg" />
                                <span className="micro-label text-[8px] text-slate-400">Agent {item.user?.name}</span>
                             </div>
                          </div>
                       </div>
                    </div>
                  ))}
                  {history.length === 0 && (
                    <div className="text-center py-10">
                       <p className="micro-label text-slate-400 font-black">Aucun historique disponible</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'purchase' && (
                <div className="space-y-10">
                   <div className="text-center py-6">
                      <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-3xl mb-4 mx-auto shadow-sm">
                         <i className="ti ti-shopping-cart"></i>
                      </div>
                      <h3 className="text-xl font-black text-navy uppercase tracking-widest text-[11px]">Enregistrer une confirmation de vente</h3>
                   </div>

                   <div className="bg-slate-50/50 p-8 rounded-[2rem] border border-slate-100 space-y-6">
                      <div className="space-y-2">
                         <label className="micro-label ml-2">Produit</label>
                         <input type="text" className="w-full bg-white border border-slate-200 rounded-2xl py-4 px-6 outline-none shadow-sm font-semibold" value={purchaseData.product_name} onChange={e => setPurchaseData({...purchaseData, product_name: e.target.value})} />
                      </div>
                      <div className="grid grid-cols-2 gap-6">
                         <div className="space-y-2">
                            <label className="micro-label ml-2">Quantité</label>
                            <input type="number" className="w-full bg-white border border-slate-200 rounded-2xl py-4 px-6 outline-none shadow-sm font-semibold" value={purchaseData.quantity} onChange={e => setPurchaseData({...purchaseData, quantity: Number(e.target.value)})} />
                         </div>
                         <div className="space-y-2">
                            <label className="micro-label ml-2">Prix Unitaire (DH)</label>
                            <input type="number" className="w-full bg-white border border-slate-200 rounded-2xl py-4 px-6 outline-none shadow-sm font-semibold" value={purchaseData.unit_price} onChange={e => setPurchaseData({...purchaseData, unit_price: Number(e.target.value)})} />
                         </div>
                      </div>
                      <div className="grid grid-cols-2 gap-6">
                         <div className="space-y-2">
                            <label className="micro-label ml-2">Acompte (DH)</label>
                            <input type="number" className="w-full bg-white border border-slate-200 rounded-2xl py-4 px-6 outline-none shadow-sm font-semibold" value={purchaseData.acompte} onChange={e => setPurchaseData({...purchaseData, acompte: Number(e.target.value)})} />
                         </div>
                         <div className="space-y-2">
                            <label className="micro-label ml-2">Méthode de Paiement</label>
                            <select 
                             className="w-full bg-white border border-slate-200 rounded-2xl py-4 px-6 outline-none shadow-sm font-semibold"
                             value={purchaseData.payment_method}
                             onChange={e => setPurchaseData({...purchaseData, payment_method: e.target.value})}
                            >
                               <option value="cash">Espèces</option>
                               <option value="virement">Virement</option>
                               <option value="check">Chèque</option>
                            </select>
                         </div>
                      </div>
                      <div className="p-6 bg-navy text-white rounded-2xl flex justify-between items-center shadow-xl shadow-navy/20">
                         <span className="micro-label text-slate-400">Total à encaisser</span>
                         <span className="text-2xl font-black">{purchaseData.quantity * purchaseData.unit_price} DH</span>
                      </div>
                      <button 
                        onClick={handleRegisterPurchase}
                        disabled={loading || !purchaseData.product_name}
                        className="w-full btn-primary py-4 shadow-blue-600/20 disabled:opacity-50"
                      >
                         Valider la Vente
                      </button>
                   </div>

                   {/* Orders History Section */}
                   <div className="space-y-6">
                      <div className="flex items-center justify-between border-b border-slate-50 pb-4">
                         <h4 className="micro-label text-navy flex items-center gap-2">
                            <i className="ti ti-history text-lg"></i> Historique des Commandes
                         </h4>
                         <span className="bg-slate-100 text-slate-400 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest">{ordersHistory.length} commande(s)</span>
                      </div>
                      
                      <div className="space-y-4">
                         {ordersHistory.length > 0 ? ordersHistory.map((order, idx) => (
                           <div key={idx} className="p-6 bg-white border border-slate-100 rounded-[1.5rem] shadow-sm hover:shadow-xl transition-all">
                              <div className="flex justify-between items-start mb-4">
                                 <div>
                                    <p className="text-xs font-black text-navy uppercase tracking-widest leading-none">Commande #{order.id}</p>
                                    <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase">{new Date(order.purchase_date).toLocaleDateString()}</p>
                                 </div>
                                 <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[9px] font-black uppercase tracking-widest">{order.payment_method}</span>
                              </div>
                              
                              <div className="space-y-2 mb-4">
                                 {order.items?.map((item: any, i: number) => (
                                   <div key={i} className="flex justify-between items-center text-xs">
                                      <span className="font-bold text-slate-600">{item.quantity}x {item.product_name}</span>
                                      <span className="font-black text-navy">{item.total_price} DH</span>
                                   </div>
                                 ))}
                              </div>
                              
                              <div className="pt-4 border-t border-slate-50 flex justify-between items-center">
                                 <div className="flex flex-col">
                                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Acompte payé</span>
                                    <span className="text-xs font-bold text-emerald-600">{order.acompte} DH</span>
                                 </div>
                                 <div className="text-right">
                                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Valeur Totale</span>
                                    <p className="text-lg font-black text-navy">{order.total_value} DH</p>
                                 </div>
                              </div>
                           </div>
                         )) : (
                           <div className="py-12 bg-slate-50/50 border border-dashed border-slate-100 rounded-[2rem] text-center">
                              <i className="ti ti-shopping-cart-off text-3xl text-slate-200 mb-2 inline-block"></i>
                              <p className="micro-label text-slate-400 font-black">Aucune commande passée</p>
                           </div>
                         )}
                      </div>
                   </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="p-10 border-t border-slate-50 bg-slate-50/50 backdrop-blur-sm flex items-center gap-6">
              <button onClick={onClose} className="flex-1 px-8 py-4 rounded-2xl bg-white border border-slate-100 text-xs font-black uppercase tracking-widest text-slate-400 hover:text-navy hover:shadow-xl transition-all">
                Fermer
              </button>
              <button className="flex-[2] btn-primary flex items-center justify-center gap-3 py-4 shadow-2xl shadow-blue-600/20">
                <i className="ti ti-device-floppy text-xl"></i>
                <span className="uppercase tracking-[2px] text-xs font-black">Sauvegarder</span>
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default LeadDrawer;
