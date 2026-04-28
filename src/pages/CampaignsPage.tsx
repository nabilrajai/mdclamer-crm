import React from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { motion } from 'motion/react';
import { clsx } from 'clsx';
import CreateCampaignModal from '../components/Campaigns/CreateCampaignModal';

const CampaignsPage = () => {
  const [campaigns, setCampaigns] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [activePlatform, setActivePlatform] = React.useState('toutes');
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const navigate = useNavigate();

  const fetchCampaigns = async () => {
    setLoading(true);
    try {
      const res = await api.get('/campaigns');
      setCampaigns(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchCampaigns();
  }, []);

  const handleSyncLeads = async (id: number) => {
    try {
      await api.post(`/campaigns/${id}/sync-leads`);
      alert('Synchronisation des leads terminée !');
    } catch (err) {
      console.error(err);
    }
  };

  const handleSyncAds = async (id: number) => {
    try {
      await api.post(`/campaigns/${id}/sync-ads`);
      alert('Synchronisation des publicités terminée !');
    } catch (err) {
      console.error(err);
    }
  };

  const getPlatformIcon = (source: string) => {
    const s = source.toLowerCase();
    if (s.includes('meta') || s.includes('facebook') || s.includes('instagram')) return 'ti-brand-meta text-blue-600';
    if (s.includes('tiktok')) return 'ti-brand-tiktok text-pink-600';
    if (s.includes('snapchat')) return 'ti-brand-snapchat text-yellow-500';
    if (s.includes('google')) return 'ti-brand-google text-red-500';
    return 'ti-world text-slate-400';
  };

  const filteredCampaigns = campaigns.filter(camp => {
    const matchesSearch = camp.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         camp.company_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPlatform = activePlatform === 'toutes' || camp.source.toLowerCase() === activePlatform.toLowerCase();
    return matchesSearch && matchesPlatform;
  });

  if (loading) return <div className="p-10 animate-pulse text-slate-400 font-bold uppercase tracking-[3px] text-xs">Chargement des données...</div>;

  return (
    <div className="p-4 md:p-10 space-y-6 md:space-y-10 max-w-[1400px] mx-auto animate-entry">
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 md:gap-8">
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-black text-navy tracking-tight">Campagnes</h1>
          <p className="text-slate-400 font-medium">Pilotage des flux d'acquisition et budgets marketing.</p>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-4 flex-1 max-w-4xl">
           <div className="relative flex-1 w-full">
              <i className="ti ti-search absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 text-xl"></i>
              <input 
                type="text" 
                placeholder="Rechercher..." 
                className="w-full bg-white border border-slate-100 rounded-2xl py-3 md:py-4 pl-14 pr-6 shadow-sm outline-none focus:ring-4 focus:ring-blue-600/5 focus:border-blue-600 transition-all font-semibold"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
           </div>
           
           <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-slate-100 overflow-x-auto w-full md:w-auto">
              {['toutes', 'meta', 'tiktok', 'website'].map((p) => (
                <button
                  key={p}
                  onClick={() => setActivePlatform(p)}
                  className={clsx(
                    "px-4 md:px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap",
                    activePlatform === p ? "bg-navy text-white shadow-lg" : "text-slate-400 hover:text-navy"
                  )}
                >
                  {p}
                </button>
              ))}
           </div>
        </div>

        <button 
          onClick={() => setIsModalOpen(true)}
          className="btn-primary flex items-center justify-center gap-2 h-14 px-8 shadow-xl shadow-blue-600/20 w-full xl:w-auto"
        >
          <i className="ti ti-plus text-xl"></i> Nouvelle Campagne
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        {filteredCampaigns.map((camp) => (
          <motion.div 
            key={camp.id}
            whileHover={{ y: -5, scale: 1.02 }}
            onClick={() => navigate(`/campaigns/${camp.id}`)}
            className="glass-card overflow-hidden flex flex-col group transition-all cursor-pointer"
          >
            <div className="p-8 flex-1">
              <div className="flex justify-between items-start mb-6">
                <div className={clsx(
                  "w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-2xl shadow-sm transition-transform group-hover:rotate-6",
                )}>
                  <i className={clsx("ti", getPlatformIcon(camp.source))}></i>
                </div>
                <div className="flex items-center gap-2">
                  {camp.is_active ? 
                    <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 shadow-sm">
                       <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Actif
                    </span> :
                    <span className="bg-slate-100 text-slate-400 px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest">Désactivé</span>
                  }
                </div>
              </div>

              <h3 className="text-xl font-black text-navy mb-1 tracking-tight">{camp.name}</h3>
              <p className="text-sm text-slate-400 font-semibold mb-6 flex items-center gap-2">
                 <i className="ti ti-building"></i> {camp.company_name}
              </p>

              <div className="grid grid-cols-2 gap-4 pt-6 border-t border-slate-50">
                <div className="bg-slate-50/50 p-4 rounded-2xl">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Plateforme</p>
                  <p className="text-sm font-bold text-navy flex items-center gap-2">
                     <span className="capitalize">{camp.source}</span>
                  </p>
                </div>
                <div className="bg-slate-50/50 p-4 rounded-2xl">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Budget</p>
                  <p className="text-sm font-bold text-navy">{camp.daily_budget} DH <span className="text-[10px] font-medium text-slate-400">/ jour</span></p>
                </div>
              </div>
            </div>

            <div className="bg-slate-50/80 p-6 grid grid-cols-2 gap-4 border-t border-slate-100 backdrop-blur-sm">
              <button 
                onClick={(e) => { e.stopPropagation(); handleSyncLeads(camp.id); }}
                className="py-3 rounded-xl bg-white border border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-blue-600 hover:shadow-lg transition-all"
              >
                Sync Leads
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); handleSyncAds(camp.id); }}
                className="py-3 rounded-xl bg-white border border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-amber-500 hover:shadow-lg transition-all"
              >
                Sync Ads
              </button>
            </div>
          </motion.div>
        ))}

        {filteredCampaigns.length === 0 && (
          <div className="col-span-full py-20 text-center">
             <i className="ti ti-search-off text-6xl text-slate-200 mb-4 block"></i>
             <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Aucune campagne ne correspond à votre recherche</p>
          </div>
        )}

        <button 
          onClick={() => setIsModalOpen(true)}
          className="border-4 border-dashed border-slate-100 rounded-[2rem] flex flex-col items-center justify-center p-12 text-slate-300 hover:border-blue-600 hover:text-blue-600 transition-all group animate-pulse hover:animate-none min-h-[300px]"
        >
            <div className="w-16 h-16 rounded-3xl border-4 border-dashed border-slate-100 flex items-center justify-center mb-4 group-hover:border-blue-600 transition-all">
               <i className="ti ti-plus text-3xl"></i>
            </div>
            <p className="text-xs font-black uppercase tracking-[3px]">Nouvelle Campagne</p>
        </button>
      </div>

      <CreateCampaignModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchCampaigns}
      />
    </div>
  );
};

export default CampaignsPage;
