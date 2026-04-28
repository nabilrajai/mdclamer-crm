import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import api from '../api/axios';
import { motion, AnimatePresence } from 'motion/react';
import { clsx } from 'clsx';
import LeadDrawer from '../components/Leads/LeadDrawer';
import CreateLeadModal from '../components/Leads/CreateLeadModal';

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

const LeadCard = ({ lead, onClick, index }: any) => (
  <Draggable draggableId={String(lead.id)} index={index}>
    {(provided) => (
      <div
        ref={provided.innerRef}
        {...provided.draggableProps}
        {...provided.dragHandleProps}
        onClick={() => onClick(lead)}
        className="bg-white border border-slate-100 p-5 rounded-[1.5rem] shadow-sm mb-4 hover:shadow-xl hover:shadow-slate-200/50 transition-all cursor-grab active:cursor-grabbing group"
      >
        <div className="flex justify-between items-start mb-4">
          <span className={clsx(
            "text-[9px] font-black px-2 py-1 rounded-lg uppercase tracking-wider",
            lead.source === 'meta' ? "bg-blue-50 text-blue-600" : "bg-slate-50 text-slate-400"
          )}>
            {lead.source}
          </span>
          <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <i className="ti ti-dots-vertical text-slate-400"></i>
          </div>
        </div>
        
        <h4 className="font-bold text-navy text-[15px] leading-tight mb-2">{lead.full_name}</h4>
        <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold mb-4">
          <i className="ti ti-phone-call"></i>
          <span>{lead.phone_number}</span>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-50">
          <div className="flex items-center gap-2">
            <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${lead.full_name}`} className="w-6 h-6 rounded-lg object-cover" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight truncate max-w-[80px]">Agent</span>
          </div>
          <div className="flex items-center gap-1 text-[9px] font-black text-slate-300 uppercase tracking-widest">
             <i className="ti ti-calendar-event"></i>
             <span>{new Date(lead.created_at).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    )}
  </Draggable>
);

const LeadsPage = () => {
  const [leads, setLeads] = useState<any[]>([]);
  const [view, setView] = useState<'kanban' | 'list'>('kanban');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLead, setSelectedLead] = useState<any>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [activeFilters, setActiveFilters] = useState<any>({
    campaign_id: '',
    source: '',
    assigned_to: '',
    status: ''
  });

  // Pagination for list view performance
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 30;

  useEffect(() => {
    fetchLeads();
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

  const openDrawer = (lead: any) => {
    setSelectedLead(lead);
    setDrawerOpen(true);
  };

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const res = await api.get('/leads', { params: activeFilters });
      setLeads(res.data.data || res.data);
      setCurrentPage(1); // Reset page on filter change
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const onDragEnd = async (result: any) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId) return;

    const updatedLeads = leads.map(l => 
      String(l.id) === draggableId ? { ...l, status: destination.droppableId } : l
    );
    setLeads(updatedLeads);

    try {
      await api.patch(`/leads/${draggableId}/status`, { 
        status: destination.droppableId,
        note: `Changement de statut via Kanban vers ${destination.droppableId}`
      });
    } catch (err) {
      console.error(err);
      fetchLeads();
    }
  };

  const filteredLeads = leads.filter(l => 
    (l.full_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    l.phone_number.includes(searchTerm))
  );

  const totalPages = Math.ceil(filteredLeads.length / itemsPerPage);
  const paginatedLeads = filteredLeads.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  if (loading && leads.length === 0) return <div className="p-10 animate-pulse text-slate-400 font-black uppercase tracking-[3px] text-xs">Synchronisation des leads...</div>;

  return (
    <div className="p-4 md:p-10 space-y-6 md:space-y-10 h-screen md:h-[calc(100vh-80px)] flex flex-col overflow-hidden animate-entry">
      {/* Search & Actions Bar */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-2 md:gap-4 bg-white p-2 rounded-[1.5rem] shadow-sm border border-slate-100 w-fit shrink-0">
            <button 
              onClick={() => setView('kanban')}
              className={clsx(
                "px-4 md:px-6 py-2.5 rounded-xl text-[10px] md:text-xs font-black uppercase tracking-widest flex items-center gap-2 transition-all",
                view === 'kanban' ? "bg-navy text-white shadow-xl" : "text-slate-400 hover:text-navy"
              )}
            >
              <i className="ti ti-layout-kanban text-lg"></i> <span>Kanban</span>
            </button>
            <button 
              onClick={() => setView('list')}
              className={clsx(
                "px-4 md:px-6 py-2.5 rounded-xl text-[10px] md:text-xs font-black uppercase tracking-widest flex items-center gap-2 transition-all",
                view === 'list' ? "bg-navy text-white shadow-xl" : "text-slate-400 hover:text-navy"
              )}
            >
              <i className="ti ti-list text-lg"></i> <span>Liste</span>
            </button>
          </div>

          <div className="flex-1 lg:max-w-xl relative group">
            <i className="ti ti-search absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 text-xl group-focus-within:text-blue-600 transition-colors"></i>
            <input 
              type="text" 
              placeholder="Rechercher un lead par nom ou téléphone..." 
              className="w-full bg-white border border-slate-200 rounded-[1.5rem] py-4 pl-14 pr-6 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all font-medium text-sm md:text-base"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setCreateModalOpen(true)}
              className="flex-1 sm:flex-none btn-primary flex items-center justify-center gap-3 px-8 h-14 whitespace-nowrap">
              <i className="ti ti-plus text-xl"></i> <span>Nouveau Lead</span>
            </button>
            <button 
              onClick={fetchLeads}
              className="w-12 h-12 md:w-14 md:h-14 shrink-0 rounded-2xl bg-slate-900 text-white flex items-center justify-center hover:bg-navy transition-all"
            >
              <i className={clsx("ti ti-refresh text-xl", loading && "animate-spin")}></i>
            </button>
          </div>
        </div>

        {/* Filters bar - Wrapping on mobile */}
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
             value={activeFilters.assigned_to}
             onChange={e => setActiveFilters({...activeFilters, assigned_to: e.target.value})}
           >
              <option value="">Tous les Agents</option>
              <option value="1">Agent Amine</option>
              <option value="2">Agent Sarah</option>
           </select>
           <select 
             className="flex-1 min-w-[150px] bg-white text-[10px] font-black uppercase tracking-widest px-6 py-3 rounded-xl outline-none border border-slate-200 shadow-sm"
             value={activeFilters.status}
             onChange={e => setActiveFilters({...activeFilters, status: e.target.value})}
           >
              <option value="">Tous Statuts</option>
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

      {/* Kanban / List Board */}
      {view === 'kanban' ? (
        <div className="flex-1 overflow-x-auto pb-6 custom-scrollbar">
          <DragDropContext onDragEnd={onDragEnd}>
            <div className="inline-flex gap-6 min-h-full">
              {STATUSES.map((status) => (
                <Droppable key={status.id} droppableId={status.id}>
                  {(provided, snapshot) => (
                    <div 
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      className={clsx(
                        "w-[340px] flex flex-col bg-slate-50/50 border border-slate-100 rounded-[2rem] p-5 transition-colors",
                        snapshot.isDraggingOver && "bg-slate-100"
                      )}
                    >
                      <div className="flex items-center justify-between mb-8 px-2 pt-2">
                        <div className="flex items-center gap-3">
                           <div className={clsx("w-2.5 h-2.5 rounded-full", status.color)} />
                           <h3 className="font-black text-navy text-[11px] uppercase tracking-[2px]">{status.label}</h3>
                        </div>
                        <span className="bg-white px-3 py-1 rounded-xl text-[10px] font-black text-slate-400 shadow-sm border border-slate-50">
                          {leads.filter(l => l.status === status.id).length}
                        </span>
                      </div>
                      
                      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                        {filteredLeads
                          .filter(l => l.status === status.id)
                          .map((lead, index) => (
                           <LeadCard key={lead.id} lead={lead} onClick={openDrawer} index={index} />
                          ))}
                        {provided.placeholder}
                      </div>
                    </div>
                  )}
                </Droppable>
              ))}
            </div>
          </DragDropContext>
        </div>
      ) : (
        <div className="flex-1 glass-card overflow-hidden flex flex-col">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-50">
                  <th className="px-8 py-6 micro-label">ID</th>
                  <th className="px-8 py-6 micro-label">Identité</th>
                  <th className="px-8 py-6 micro-label">Téléphone</th>
                  <th className="px-8 py-6 micro-label">Status</th>
                  <th className="px-8 py-6 micro-label">Source</th>
                  <th className="px-8 py-6 micro-label">Date</th>
                  <th className="px-8 py-6 text-right micro-label pr-12">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {paginatedLeads.map((lead) => (
                  <tr 
                    key={lead.id} 
                    className="hover:bg-slate-50/50 transition-all cursor-pointer group"
                    onClick={() => openDrawer(lead)}
                  >
                    <td className="px-8 py-6 text-xs text-slate-400 font-black">#{lead.id}</td>
                    <td className="px-8 py-6">
                       <div className="flex items-center gap-3">
                         <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${lead.full_name}`} className="w-9 h-9 rounded-xl shadow-sm" />
                         <span className="font-bold text-navy">{lead.full_name}</span>
                       </div>
                    </td>
                    <td className="px-8 py-6 text-sm font-semibold text-slate-600">{lead.phone_number}</td>
                    <td className="px-8 py-6">
                      <span className={clsx(
                        "px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest text-white shadow-lg",
                        STATUSES.find(s => s.id === lead.status)?.color
                      )}>
                        {lead.status}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{lead.source}</span>
                    </td>
                    <td className="px-8 py-6 text-xs font-bold text-slate-400">
                      {new Date(lead.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-8 py-6 text-right pr-12">
                      <button className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-white hover:shadow-xl transition-all text-slate-300 hover:text-navy">
                        <i className="ti ti-dots-vertical text-xl"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-6 bg-slate-50/50 border-t border-slate-50 flex items-center justify-between">
             <p className="micro-label opacity-40">Affichage de {paginatedLeads.length} sur {filteredLeads.length} leads</p>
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
      )}

      <LeadDrawer 
        isOpen={drawerOpen} 
        lead={selectedLead} 
        onClose={() => setDrawerOpen(false)} 
        onStatusUpdate={fetchLeads}
      />
      <CreateLeadModal 
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSuccess={fetchLeads}
        campaigns={campaigns}
      />
    </div>
  );
};

export default LeadsPage;
