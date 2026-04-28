import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx } from 'clsx';
import api from '../api/axios';

interface ClientHistory {
  id: number;
  status: string;
  note: string;
  created_at: string;
}

interface Client {
  id: number;
  full_name: string;
  phone_number: string;
  email: string;
  wilaya: string;
  commune: string;
  current_status: string;
  created_at: string;
  history: ClientHistory[];
}

const ClientsPage = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    setLoading(true);
    try {
      // In a real app, this might be a specialized endpoint for CRM/history
      const res = await api.get('/leads');
      // For demo, we'll assume the lead history is available or we simulate it
      setClients(res.data.data || res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredClients = clients.filter(c => 
    c.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone_number?.includes(searchTerm)
  );

  return (
    <div className="p-4 md:p-10 space-y-8 animate-entry">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-black text-navy tracking-tight">Clients CRM</h1>
          <p className="text-slate-400 font-medium">Historique complet et gestion de la relation client.</p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <button className="flex-1 md:flex-none px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-[2px] shadow-xl shadow-slate-900/20 hover:bg-navy transition-all flex items-center justify-center gap-2">
            <i className="ti ti-download"></i> Export
          </button>
          <div className="relative w-full md:w-96">
            <i className="ti ti-search absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 text-xl"></i>
            <input 
              type="text" 
              placeholder="Rechercher un client..." 
              className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-14 pr-6 outline-none focus:border-blue-600 transition-all font-semibold"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* List View */}
        <div className="xl:col-span-2 space-y-4 overflow-y-auto max-h-[calc(100vh-250px)] pr-2 custom-scrollbar">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="h-24 bg-white rounded-3xl animate-pulse border border-slate-100" />
              ))}
            </div>
          ) : filteredClients.length === 0 ? (
            <div className="bg-white p-20 rounded-[3rem] text-center border-2 border-dashed border-slate-100">
               <i className="ti ti-users text-6xl text-slate-200 mb-4 inline-block"></i>
               <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Aucun client trouvé</p>
            </div>
          ) : (
            filteredClients.map(client => (
              <motion.div 
                key={client.id}
                layoutId={`client-${client.id}`}
                onClick={() => setSelectedClient(client)}
                className={clsx(
                  "p-6 bg-white rounded-[2rem] border transition-all cursor-pointer flex items-center justify-between group",
                  selectedClient?.id === client.id ? "border-blue-600 shadow-xl shadow-blue-600/5" : "border-slate-100 hover:border-slate-200"
                )}
              >
                <div className="flex items-center gap-6">
                   <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-blue-600 font-black text-xl">
                      {client.full_name?.charAt(0)}
                   </div>
                   <div>
                      <h4 className="text-lg font-black text-navy">{client.full_name}</h4>
                      <p className="text-sm font-semibold text-slate-400">{client.phone_number}</p>
                   </div>
                </div>
                <div className="flex items-center gap-6">
                   <div className="text-right hidden sm:block">
                      <p className="micro-label mb-1">Dernière Action</p>
                      <p className="text-[10px] font-black text-navy uppercase">{new Date(client.created_at).toLocaleDateString()}</p>
                   </div>
                   <div className={clsx(
                     "px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest",
                     client.current_status === 'confirmé' ? "bg-emerald-50 text-emerald-600" : "bg-blue-50 text-blue-600"
                   )}>
                      {client.current_status}
                   </div>
                   <i className="ti ti-chevron-right text-slate-300 group-hover:translate-x-1 transition-transform"></i>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* History / Detail Side Panel */}
        <div className="xl:col-span-1">
          <AnimatePresence mode="wait">
            {selectedClient ? (
              <motion.div 
                key={selectedClient.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="glass-card p-10 h-full flex flex-col sticky top-4"
              >
                <div className="border-b border-slate-50 pb-8 mb-8 flex items-center justify-between">
                   <h3 className="text-xl font-black text-navy tracking-tight">Historique Client</h3>
                   <button onClick={() => setSelectedClient(null)} className="p-2 text-slate-300 hover:text-navy"><i className="ti ti-x text-2xl"></i></button>
                </div>

                <div className="flex-1 space-y-8 overflow-y-auto pr-4 custom-scrollbar">
                   {/* Client Profile Summary */}
                   <div className="p-6 bg-slate-50 rounded-3xl space-y-4">
                      <div className="flex items-center gap-4">
                         <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-blue-600"><i className="ti ti-id"></i></div>
                         <p className="text-xs font-black text-navy uppercase tracking-widest">{selectedClient.wilaya} - {selectedClient.commune}</p>
                      </div>
                      <div className="flex items-center gap-4">
                         <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-blue-600"><i className="ti ti-mail"></i></div>
                         <p className="text-xs font-bold text-slate-500 truncate">{selectedClient.email || 'Email non fourni'}</p>
                      </div>
                   </div>

                   {/* Timeline */}
                   <div className="space-y-6">
                      <h4 className="micro-label text-blue-600">Timeline des Interactions</h4>
                      <div className="relative pl-8 space-y-8">
                         <div className="absolute left-[11px] top-4 bottom-4 w-0.5 bg-slate-100" />
                         
                         {/* We simulate a few history items if not present */}
                         {(selectedClient.history?.length || 0) > 0 ? selectedClient.history.map((h, i) => (
                           <div key={i} className="relative">
                              <div className="absolute -left-[27px] top-1.5 w-6 h-6 rounded-full bg-white border-4 border-blue-600 shadow-sm" />
                              <div className="space-y-1">
                                 <div className="flex items-center justify-between">
                                    <p className="text-[10px] font-black text-navy uppercase tracking-widest">{h.status}</p>
                                    <p className="text-[10px] font-bold text-slate-400">{new Date(h.created_at).toLocaleString()}</p>
                                 </div>
                                 <p className="text-xs text-slate-500 italic leading-relaxed">"{h.note || 'Aucune note disponible'}"</p>
                              </div>
                           </div>
                         )) : (
                           <>
                             <div className="relative">
                                <div className="absolute -left-[27px] top-1.5 w-6 h-6 rounded-full bg-white border-4 border-blue-600 shadow-sm" />
                                <div className="space-y-1">
                                   <div className="flex items-center justify-between">
                                      <p className="text-[10px] font-black text-navy uppercase tracking-widest">Lead Créé</p>
                                      <p className="text-[10px] font-bold text-slate-400">{new Date(selectedClient.created_at).toLocaleDateString()}</p>
                                   </div>
                                   <p className="text-xs text-slate-500 italic leading-relaxed">System automatiqu : Importation Meta Ads</p>
                                </div>
                             </div>
                             <div className="relative">
                                <div className="absolute -left-[27px] top-1.5 w-6 h-6 rounded-full bg-white border-4 border-slate-200 shadow-sm" />
                                <div className="space-y-1">
                                   <div className="flex items-center justify-between">
                                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">En attente</p>
                                      <p className="text-[10px] font-bold text-slate-400">Quelques minutes après</p>
                                   </div>
                                   <p className="text-xs text-slate-500 italic leading-relaxed">Assigné à la file d'attente globale</p>
                                </div>
                             </div>
                           </>
                         )}
                      </div>
                   </div>
                </div>

                <div className="pt-8 mt-8 border-t border-slate-50 flex gap-4">
                   <button className="flex-1 btn-primary py-4"><i className="ti ti-phone mr-2"></i> Appeler</button>
                   <button className="flex-1 bg-emerald-500 text-white rounded-2xl flex items-center justify-center hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/20"><i className="ti ti-brand-whatsapp text-2xl"></i></button>
                </div>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-10 bg-slate-50/50 rounded-[3rem] border border-dashed border-slate-200">
                 <div className="w-20 h-20 rounded-[2rem] bg-white shadow-xl flex items-center justify-center text-slate-200 text-4xl mb-6">
                    <i className="ti ti-click"></i>
                 </div>
                 <h3 className="text-navy font-black text-lg text-center tracking-tight">Sélectionnez un client</h3>
                 <p className="text-slate-400 text-sm text-center mt-2 max-w-[200px]">Cliquez sur un membre de la liste pour voir son historique complet.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default ClientsPage;
