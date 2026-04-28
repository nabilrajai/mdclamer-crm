import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { motion, AnimatePresence } from 'motion/react';
import { clsx } from 'clsx';
import LeadDrawer from '../components/Leads/LeadDrawer';

const STATUSES = [
  { id: 'nouveau', label: 'Nouveau', color: 'bg-slate-400' },
  { id: 'doublon', label: 'Doublon', color: 'bg-amber-400' },
  { id: 'confirmé', label: 'Confirmé', color: 'bg-indigo-500' },
  { id: 'injoignable', label: 'Injoignable', color: 'bg-rose-500' },
  { id: 'rappel', label: 'Rappel', color: 'bg-orange-400' },
  { id: 'annulé', label: 'Annulé', color: 'bg-red-600' },
  { id: 'livraison', label: 'Livraison', color: 'bg-blue-600' },
  { id: 'retourné', label: 'Retourné', color: 'bg-fuchsia-600' },
  { id: 'client', label: 'Client', color: 'bg-emerald-600' },
];

const ClientsPage = () => {
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClient, setSelectedClient] = useState<any>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [activeFilters, setActiveFilters] = useState<any>({
    campaign_id: '',
    source: '',
    status: 'client' // Default to client status in CRM
  });

  // Pagination for list view performance
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 30;

  useEffect(() => {
    fetchClients();
    fetchCampaigns();
  }, [activeFilters]);

  const fetchCampaigns = async () => {
    try {
      const res = await api.get('/campaigns');
      setCampaigns(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchClients = async () => {
    setLoading(true);
    try {
      const res = await api.get('/leads', { params: activeFilters });
      setClients(res.data.data || res.data);
      setCurrentPage(1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openDrawer = (client: any) => {
    setSelectedClient(client);
    setDrawerOpen(true);
  };

  const filteredClients = clients.filter(c => 
    (c.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.phone_number?.includes(searchTerm))
  );

  const totalPages = Math.ceil(filteredClients.length / itemsPerPage);
  const paginatedClients = filteredClients.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="p-4 md:p-10 space-y-6 md:space-y-10 h-screen md:h-[calc(100vh-80px)] flex flex-col overflow-hidden animate-entry">
      {/* Header & Search Bar */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-navy tracking-tight">Clients CRM</h1>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Gestion de la Relation Client & Fidélisation</p>
          </div>

          <div className="flex-1 lg:max-w-xl relative group">
            <i className="ti ti-search absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 text-xl group-focus-within:text-emerald-500 transition-colors"></i>
            <input 
              type="text" 
              placeholder="Rechercher un client..." 
              className="w-full bg-white border border-slate-200 rounded-[1.5rem] py-4 pl-14 pr-6 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all font-medium text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-4">
             <button 
              onClick={fetchClients}
              className="w-12 h-12 md:w-14 md:h-14 shrink-0 rounded-2xl bg-white border border-slate-100 text-navy flex items-center justify-center hover:shadow-xl transition-all"
            >
              <i className={clsx("ti ti-refresh text-xl", loading && "animate-spin")}></i>
            </button>
            <button className="btn-primary bg-emerald-600 hover:bg-emerald-700 flex items-center gap-3 px-8 h-14 whitespace-nowrap shadow-emerald-600/20">
               <i className="ti ti-download text-xl"></i> <span>Exporter Liste</span>
            </button>
          </div>
        </div>

        {/* Filters bar */}
        <div className="flex flex-wrap items-center gap-4 bg-slate-50/50 p-2 rounded-[2rem] border border-slate-100">
           <select 
             className="flex-1 min-w-[150px] bg-white text-[10px] font-black uppercase tracking-widest px-6 py-3 rounded-xl outline-none border border-slate-200 shadow-sm"
             value={activeFilters.campaign_id}
             onChange={e => setActiveFilters({...activeFilters, campaign_id: e.target.value})}
           >
              <option value="">Toutes Campagnes</option>
              {campaigns.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
           </select>
           <select 
             className="flex-1 min-w-[150px] bg-white text-[10px] font-black uppercase tracking-widest px-6 py-3 rounded-xl outline-none border border-slate-200 shadow-sm"
             value={activeFilters.status}
             onChange={e => setActiveFilters({...activeFilters, status: e.target.value})}
           >
              <option value="">Tous les Clients</option>
              {STATUSES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
           </select>
           <select 
             className="flex-1 min-w-[150px] bg-white text-[10px] font-black uppercase tracking-widest px-6 py-3 rounded-xl outline-none border border-slate-200 shadow-sm"
             value={activeFilters.source}
             onChange={e => setActiveFilters({...activeFilters, source: e.target.value})}
           >
              <option value="">Toutes Sources</option>
              <option value="meta">Meta Ads</option>
              <option value="manuelle">Manuelle</option>
           </select>
        </div>
      </div>

      {/* Clients Table */}
      <div className="flex-1 glass-card overflow-hidden flex flex-col">
          <div className="overflow-x-auto h-full">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-50 sticky top-0 bg-white z-10">
                  <th className="px-8 py-6 micro-label">ID</th>
                  <th className="px-8 py-6 micro-label">Identité</th>
                  <th className="px-8 py-6 micro-label">Coordonnées</th>
                  <th className="px-8 py-6 micro-label">Localisation</th>
                  <th className="px-8 py-6 micro-label text-center">Status Actuel</th>
                  <th className="px-8 py-6 micro-label text-right pr-12">Dernière Interaction</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? (
                   [1,2,3,4,5].map(i => (
                     <tr key={i} className="animate-pulse">
                        <td colSpan={6} className="px-8 py-8"><div className="h-4 bg-slate-100 rounded-full w-full"></div></td>
                     </tr>
                   ))
                ) : paginatedClients.length > 0 ? paginatedClients.map((client) => (
                  <tr 
                    key={client.id} 
                    className="hover:bg-slate-50/50 transition-all cursor-pointer group"
                    onClick={() => openDrawer(client)}
                  >
                    <td className="px-8 py-6 text-xs text-slate-400 font-black">#{client.id}</td>
                    <td className="px-8 py-6">
                       <div className="flex items-center gap-4">
                         <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${client.full_name}`} className="w-10 h-10 rounded-xl shadow-sm md:w-12 md:h-12" />
                         <div>
                            <span className="font-black text-navy block text-sm md:text-base leading-tight">{client.full_name}</span>
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{client.campaign?.name || 'Direct'}</span>
                         </div>
                       </div>
                    </td>
                    <td className="px-8 py-6">
                       <p className="text-sm font-bold text-navy">{client.phone_number}</p>
                       <p className="text-xs text-slate-400 font-medium">{client.email || 'Pas d\'email'}</p>
                    </td>
                    <td className="px-8 py-6">
                       <p className="text-xs font-black text-slate-600 uppercase tracking-tight">{client.wilaya}</p>
                       <p className="text-[10px] text-slate-400 font-bold uppercase">{client.commune}</p>
                    </td>
                    <td className="px-8 py-6 text-center">
                      <span className={clsx(
                        "px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-[2px] text-white shadow-lg shadow-slate-200/50",
                        STATUSES.find(s => s.id === client.status)?.color || 'bg-slate-400'
                      )}>
                        {client.status}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right pr-12">
                       <p className="text-xs font-black text-navy">{new Date(client.created_at).toLocaleDateString()}</p>
                       <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Inscrit sur CRM</p>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={6} className="py-20 text-center">
                       <i className="ti ti-users text-4xl text-slate-200 mb-4 inline-block"></i>
                       <p className="micro-label text-slate-400 font-black">Aucun client trouvé avec ces filtres</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          
          <div className="p-6 bg-slate-50/50 border-t border-slate-50 flex items-center justify-between">
             <p className="micro-label opacity-40">Affichage de {paginatedClients.length} sur {filteredClients.length} clients</p>
             <div className="flex items-center gap-2">
                <button 
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => prev - 1)}
                  className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-navy disabled:opacity-30"
                >
                   <i className="ti ti-chevron-left"></i>
                </button>
                <div className="flex items-center gap-1 font-black text-xs text-navy px-4">
                   <span className="text-blue-600">{currentPage}</span>
                   <span className="opacity-20 mx-1">/</span>
                   <span>{totalPages || 1}</span>
                </div>
                <button 
                  disabled={currentPage === totalPages || totalPages === 0}
                  onClick={() => setCurrentPage(prev => prev + 1)}
                  className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-navy disabled:opacity-30"
                >
                   <i className="ti ti-chevron-right"></i>
                </button>
             </div>
          </div>
      </div>

      <LeadDrawer 
        isOpen={drawerOpen} 
        lead={selectedClient} 
        onClose={() => setDrawerOpen(false)} 
        onStatusUpdate={fetchClients}
      />
    </div>
  );
};

export default ClientsPage;

