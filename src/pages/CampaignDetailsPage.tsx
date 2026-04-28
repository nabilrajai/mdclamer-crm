import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { clsx } from 'clsx';
import api from '../api/axios';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import LeadDrawer from '../components/Leads/LeadDrawer';

interface Offer {
  id: number;
  campaign_id: number;
  offer_name: string;
  sheet_tab_name: string;
  lead_count?: number;
  conversion_rate?: number;
  created_at: string;
  updated_at: string;
}

interface CampaignDetails {
  id: number;
  name: string;
  company_name: string;
  source: string;
  objective: string;
  daily_budget: string;
  total_budget: string | null;
  leads_sheet_url: string;
  ads_sheet_url: string;
  leads_sync_interval_minutes: number;
  ads_sync_interval_hours: number;
  last_leads_sync_at: string | null;
  last_ads_sync_at: string | null;
  is_active: boolean;
  round_robin_index: number;
  created_at: string;
  updated_at: string;
  offers: Offer[];
  // Calculated or extra fields
  total_revenue?: number;
  total_spend?: number;
  total_leads?: number;
}

const CampaignDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState<CampaignDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });
  const [activeSubTab, setActiveSubTab] = useState<'offers' | 'overview' | 'ads' | 'access'>('offers');
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [newOfferName, setNewOfferName] = useState('');
  const [isLeadsModalOpen, setIsLeadsModalOpen] = useState(false);
  const [offerLeads, setOfferLeads] = useState<any[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [currentOfferName, setCurrentOfferName] = useState('');
  const [selectedLead, setSelectedLead] = useState<any>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  
  const leadFileInputRef = useRef<HTMLInputElement>(null);
  const adsFileInputRef = useRef<HTMLInputElement>(null);
  const [selectedOfferId, setSelectedOfferId] = useState<number | null>(null);

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const fetchDetails = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/campaigns/${id}`);
      const campaignData = res.data;
      
      // Attempt to fetch stats for each offer if not provided in the main object
      if (campaignData.offers && campaignData.offers.length > 0) {
        const offersWithStats = await Promise.all(campaignData.offers.map(async (offer: Offer) => {
          try {
            // Check if backend provides a specific stats endpoint, if not we keep original
            // This is a placeholder for where you'd call a specific stats endpoint if needed
            const statsRes = await api.get(`/offers/${offer.id}/stats`).catch(() => null);
            if (statsRes) {
              return { ...offer, ...statsRes.data };
            }
          } catch (e) {
            console.warn(`Could not fetch stats for offer ${offer.id}`);
          }
          return offer;
        }));
        campaignData.offers = offersWithStats;
      }

      setCampaign(campaignData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddOffer = async () => {
    if (!newOfferName) return;
    try {
      await api.post(`/campaigns/${id}/offers`, { name: newOfferName });
      setIsOfferModalOpen(false);
      setNewOfferName('');
      fetchDetails();
    } catch (err) {
      console.error(err);
      alert('Erreur lors de la création de l\'offre');
    }
  };

  const fetchOfferLeads = async (offerId: number, offerName: string) => {
    setLeadsLoading(true);
    setCurrentOfferName(offerName);
    setIsLeadsModalOpen(true);
    try {
      const res = await api.get(`/leads?offer_id=${offerId}`);
      setOfferLeads(res.data.data || res.data);
    } catch (err) {
      console.error(err);
      setOfferLeads([]);
    } finally {
      setLeadsLoading(false);
    }
  };

  const openLeadDetails = (lead: any) => {
    setSelectedLead(lead);
    setDrawerOpen(true);
  };

  const handleFileUpload = (file: File, type: 'leads' | 'ads', offerId?: number) => {
    const reader = new FileReader();
    setUploadLoading(true);
    setUploadProgress({ current: 0, total: 0 });

    reader.onload = async (e) => {
      const data = e.target?.result;
      let jsonData: any[] = [];

      try {
        if (file.name.endsWith('.csv')) {
          const result = Papa.parse(data as string, { header: true, skipEmptyLines: true });
          jsonData = result.data;
        } else if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
          const workbook = XLSX.read(data, { type: 'binary' });
          const sheetName = workbook.SheetNames[0];
          jsonData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
        }

        if (type === 'leads' && offerId) {
          setUploadProgress({ current: 0, total: jsonData.length });
          let successCount = 0;
          let duplicateCount = 0;
          let errorCount = 0;

          const standardKeys = [
            'full_name', 'phone_number', 'phone', 'name', 'Full Name', 'Nom complet', 
            'Phone Number', 'Téléphone', 'campaign_id', 'offer_id', 'source'
          ];

          for (let i = 0; i < jsonData.length; i++) {
            const row = jsonData[i];
            const fullName = row.full_name || row['Full Name'] || row['Nom complet'] || row['Name'] || row.name || row['full_name '];
            let phoneNumber = row.phone_number || row['Phone Number'] || row['Téléphone'] || row['Phone'] || row.phone || row['phone_number '];

            if (!fullName || !phoneNumber) {
              errorCount++;
              setUploadProgress(prev => ({ ...prev, current: i + 1 }));
              continue;
            }

            // Clean phone number (remove p: prefix or spaces)
            let cleanPhone = String(phoneNumber).trim();
            if (cleanPhone.startsWith('p:')) {
              cleanPhone = cleanPhone.replace('p:', '').trim();
            }

            // Extract all other fields into extra_data
            const extra_data: any = {};
            Object.keys(row).forEach(key => {
              const trimmedKey = key.trim();
              if (!standardKeys.includes(trimmedKey)) {
                extra_data[trimmedKey] = row[key];
              }
            });

            const payload = {
              campaign_id: parseInt(id!),
              offer_id: offerId,
              full_name: String(fullName).trim(),
              phone_number: cleanPhone,
              source: 'manuelle',
              extra_data: extra_data,
              force_creation: false
            };

            try {
              await api.post('/leads', payload);
              successCount++;
            } catch (err: any) {
              if (err.response?.status === 409) {
                duplicateCount++;
              } else {
                errorCount++;
              }
            }
            setUploadProgress(prev => ({ ...prev, current: i + 1 }));
          }

          alert(`Importation terminée !\n- Succès: ${successCount}\n- Doublons: ${duplicateCount}\n- Erreurs: ${errorCount}`);
        } else if (type === 'ads') {
          await api.post(`/campaigns/${id}/ads/import`, { ads: jsonData });
          alert(`${jsonData.length} données publicitaires importées.`);
        }

        fetchDetails();
      } catch (err) {
        console.error(err);
        alert('Erreur critique lors de l\'importation');
      } finally {
        setUploadLoading(false);
      }
    };

    if (file.name.endsWith('.csv')) {
      reader.readAsText(file);
    } else {
      reader.readAsBinaryString(file);
    }
  };

  if (loading) return <div className="p-10 animate-pulse text-slate-400 font-bold uppercase tracking-widest text-xs">Chargement des détails...</div>;
  if (!campaign) return <div className="p-10 text-center">Campagne non trouvée</div>;

  return (
    <div className="p-4 md:p-10 space-y-10 animate-entry">
      {/* Breadcrumb & Header */}
      <div className="flex flex-col space-y-6">
        <button 
          onClick={() => navigate('/campaigns')}
          className="flex items-center gap-2 text-slate-400 hover:text-navy font-bold text-xs uppercase tracking-widest transition-all"
        >
          <i className="ti ti-arrow-left"></i> Retour aux campagnes
        </button>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
           <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-[2rem] bg-navy text-white flex items-center justify-center text-3xl shadow-2xl">
                 <i className={clsx("ti", campaign.source.includes('meta') ? 'ti-brand-meta' : 'ti-megaphone')}></i>
              </div>
              <div>
                 <h1 className="text-3xl md:text-5xl font-black text-navy tracking-tight">{campaign.name}</h1>
                 <p className="text-slate-400 font-semibold mt-2 flex items-center gap-3">
                    <span className="bg-slate-100 px-3 py-1 rounded-xl text-[10px] uppercase tracking-widest text-navy">{campaign.source}</span>
                    <i className="ti ti-point-filled text-slate-200"></i>
                    {campaign.company_name}
                 </p>
              </div>
           </div>
           
           <div className="flex items-center gap-4">
              <button className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-[2px] shadow-xl shadow-slate-900/20 hover:bg-navy transition-all">
                 Éditer la Campagne
              </button>
              <div className={clsx(
                "px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-[1px]",
                campaign.is_active ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-500"
              )}>
                 {campaign.is_active ? 'Campagne Active' : 'Campagne En Pause'}
              </div>
           </div>
        </div>
      </div>

      {/* Main Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-10">
         <StatBox title="Revenue Total" value={campaign.total_revenue || 0} prefix="DH " color="text-blue-600" />
         <StatBox title="Dépenses Pub" value={campaign.total_spend || 0} prefix="DH " color="text-rose-500" />
         <StatBox title="Objectif Leads" value={campaign.objective} color="text-navy" />
         <StatBox 
          title="ROAS Global" 
          value={campaign.total_spend && campaign.total_spend > 0 ? ((campaign.total_revenue || 0) / campaign.total_spend).toFixed(2) : 0} 
          suffix="x" 
          color="text-emerald-500" 
         />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 flex items-center gap-6">
           <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 text-xl">
              <i className="ti ti-users-group"></i>
           </div>
           <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Leads</p>
              <h4 className="text-xl font-black text-navy">{campaign.offers?.reduce((acc, o) => acc + (o.leads_count || 0), 0) || 0}</h4>
           </div>
        </div>
        <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 flex items-center gap-6">
           <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 text-xl">
              <i className="ti ti-target"></i>
           </div>
           <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Confirmation</p>
              <h4 className="text-xl font-black text-navy">78%</h4>
           </div>
        </div>
        <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 flex items-center gap-6">
           <div className="w-14 h-14 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-600 text-xl">
              <i className="ti ti-chart-line"></i>
           </div>
           <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Dépenses Pub</p>
              <h4 className="text-xl font-black text-navy">{campaign.total_spend?.toLocaleString() || 0} DH</h4>
           </div>
        </div>
        <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 flex items-center gap-6">
           <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 text-xl">
              <i className="ti ti-activity"></i>
           </div>
           <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</p>
              <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-lg text-[9px] font-black uppercase tracking-widest">Active</span>
           </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-col space-y-8">
         <div className="flex bg-white p-2 rounded-[1.5rem] shadow-sm border border-slate-100 w-fit overflow-x-auto">
            {['offers', 'overview', 'ads', 'access'].map((tab: any) => (
               <button
                 key={tab}
                 onClick={() => setActiveSubTab(tab)}
                 className={clsx(
                   "px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap",
                   activeSubTab === tab ? "bg-navy text-white shadow-xl" : "text-slate-400 hover:text-navy"
                 )}
               >
                 {tab === 'offers' ? 'Offres & Leads' : tab === 'overview' ? 'Paramètres PIXEL' : tab === 'ads' ? 'Rapports Pubs' : 'Contrôle Accès'}
               </button>
            ))}
         </div>

         <div className="min-h-[500px]">
            {activeSubTab === 'offers' && (
               <div className="space-y-8">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                     <div>
                        <h3 className="text-2xl font-black text-navy tracking-tight">Gestion des Offres</h3>
                        <p className="text-slate-400 text-sm font-medium mt-1">Créez et gérez les offres spécifiques à cette campagne.</p>
                     </div>
                     <button 
                        onClick={() => setIsOfferModalOpen(true)}
                        className="btn-primary py-4 px-8 text-[11px]"
                     >
                        <i className="ti ti-plus mr-2 text-base"></i> Nouvelle Offre
                     </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                     {(campaign.offers?.length || 0) === 0 ? (
                       <div className="md:col-span-2 xl:col-span-3 py-20 bg-slate-50 border-2 border-dashed border-slate-100 rounded-[3rem] flex flex-col items-center justify-center text-center">
                          <div className="w-20 h-20 bg-white rounded-[2rem] shadow-xl flex items-center justify-center text-slate-200 text-4xl mb-6">
                             <i className="ti ti-package"></i>
                          </div>
                          <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Aucune offre active</p>
                          <button onClick={() => setIsOfferModalOpen(true)} className="mt-4 text-blue-600 font-black text-[10px] uppercase tracking-widest hover:underline">Créer la première offre</button>
                       </div>
                     ) : campaign.offers?.map((offer) => (
                        <motion.div 
                           key={offer.id} 
                           layout
                           whileHover={{ y: -5 }}
                           onClick={() => fetchOfferLeads(offer.id, offer.offer_name)}
                           className="glass-card p-8 group transition-all hover:border-blue-600/50 cursor-pointer"
                        >
                           <div className="flex justify-between items-start mb-6">
                              <div>
                                 <h4 className="text-lg font-black text-navy mb-1 group-hover:text-blue-600 transition-colors">{offer.offer_name}</h4>
                                 <p className="micro-label text-blue-600">{offer.lead_count || 0} Leads totalisés</p>
                              </div>
                              <div className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-xl text-[10px] font-black uppercase">
                                 {offer.conversion_rate || 0}% Conv.
                              </div>
                           </div>
                           
                           <div className="space-y-4 mb-8">
                              <div className="h-2 w-full bg-slate-50 rounded-full overflow-hidden">
                                 <div className="h-full bg-blue-600" style={{ width: `${offer.conversion_rate || 0}%` }} />
                              </div>
                              <div className="flex justify-between micro-label opacity-40 text-[9px]">
                                 <span>Onglet Sheet: {offer.sheet_tab_name}</span>
                                 <span>{offer.conversion_rate || 0}%</span>
                              </div>
                           </div>

                           <div className="pt-6 border-t border-slate-50 flex gap-4">
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedOfferId(offer.id);
                                  leadFileInputRef.current?.click();
                                }}
                                className="flex-1 py-4 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-navy transition-all shadow-lg shadow-slate-900/10"
                              >
                                 <i className="ti ti-upload mr-2 text-sm"></i> Uploader CSV/Excel
                              </button>
                           </div>
                        </motion.div>
                     ))}
                  </div>

                  <input 
                     type="file" 
                     ref={leadFileInputRef} 
                     className="hidden" 
                     accept=".csv,.xlsx,.xls"
                     onChange={(e) => {
                       if (e.target.files && selectedOfferId) {
                         handleFileUpload(e.target.files[0], 'leads', selectedOfferId);
                       }
                     }}
                  />
               </div>
            )}

            {activeSubTab === 'overview' && (
               <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
                  <div className="glass-card p-10 space-y-8">
                     <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-xl">
                           <i className="ti ti-settings"></i>
                        </div>
                        <h3 className="text-xl font-black text-navy tracking-tight">Sources de Données</h3>
                     </div>
                     <div className="space-y-4">
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col gap-2">
                           <p className="micro-label text-blue-600">Google Sheet Leads</p>
                           <a href={campaign.leads_sheet_url} target="_blank" rel="noreferrer" className="text-xs font-bold text-navy truncate flex items-center gap-2 hover:text-blue-600 transition-colors">
                              <i className="ti ti-link"></i> {campaign.leads_sheet_url}
                           </a>
                           <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mt-1">Sync toutes les {campaign.leads_sync_interval_minutes} min</p>
                        </div>

                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col gap-2">
                           <p className="micro-label text-amber-600">Google Sheet Ads</p>
                           <a href={campaign.ads_sheet_url} target="_blank" rel="noreferrer" className="text-xs font-bold text-navy truncate flex items-center gap-2 hover:text-blue-600 transition-colors">
                              <i className="ti ti-link"></i> {campaign.ads_sheet_url}
                           </a>
                           <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mt-1">Sync toutes les {campaign.ads_sync_interval_hours} h</p>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                           <ParamRow label="Dernière Sync Leads" value={campaign.last_leads_sync_at ? new Date(campaign.last_leads_sync_at).toLocaleTimeString() : 'Jamais'} />
                           <ParamRow label="Dernière Sync Ads" value={campaign.last_ads_sync_at ? new Date(campaign.last_ads_sync_at).toLocaleTimeString() : 'Jamais'} />
                        </div>
                     </div>
                  </div>
                  <div className="glass-card p-10 space-y-8">
                     <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center text-xl">
                           <i className="ti ti-bolt"></i>
                        </div>
                        <h3 className="text-xl font-black text-navy tracking-tight">Synchronisation & Flux</h3>
                     </div>
                     <div className="grid grid-cols-2 gap-6">
                        <button className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 flex flex-col items-center text-center gap-4 hover:bg-white hover:shadow-2xl transition-all group">
                           <div className="w-14 h-14 bg-white rounded-2xl shadow-sm flex items-center justify-center text-blue-600 transition-transform group-hover:rotate-180">
                              <i className="ti ti-refresh text-2xl"></i>
                           </div>
                           <span className="micro-label">Sync API META</span>
                        </button>
                        <button 
                          onClick={() => adsFileInputRef.current?.click()}
                          className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 flex flex-col items-center text-center gap-4 hover:bg-white hover:shadow-2xl transition-all group"
                        >
                           <div className="w-14 h-14 bg-white rounded-2xl shadow-sm flex items-center justify-center text-amber-500">
                              <i className="ti ti-upload text-2xl"></i>
                           </div>
                           <span className="micro-label">Import Ad spend</span>
                        </button>
                     </div>
                  </div>
               </div>
            )}

            {activeSubTab === 'ads' && (
               <div className="glass-card p-10 space-y-10">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                     <div>
                        <h3 className="text-2xl font-black text-navy tracking-tight">Rapports Publicitaires</h3>
                        <p className="text-slate-400 text-sm font-medium mt-1">Historique des importations de dépenses et performances.</p>
                     </div>
                     <button 
                      onClick={() => adsFileInputRef.current?.click()}
                      className="btn-primary py-4 px-8 text-[11px]"
                     >
                        <i className="ti ti-upload mr-2 text-base"></i> Importer Rapport
                     </button>
                  </div>

                  <div className="overflow-x-auto custom-scrollbar">
                     <table className="w-full min-w-[700px]">
                        <thead>
                           <tr className="text-left border-b border-slate-50">
                              <th className="py-6 micro-label">Date Import</th>
                              <th className="py-6 micro-label">Fichier / Source</th>
                              <th className="py-6 micro-label text-center">Volume Data</th>
                              <th className="py-6 micro-label text-center">Statut</th>
                              <th className="py-6 micro-label text-right pr-4">Action</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50/50">
                           {/* Real apps would map campaign.ad_imports here */}
                           <tr className="group hover:bg-slate-50/50 transition-all">
                              <td className="py-6">
                                 <div className="flex flex-col">
                                    <span className="text-sm font-black text-navy">28 Avril 2024</span>
                                    <span className="text-[10px] font-bold text-slate-400">Dernière mise à jour : 10:45</span>
                                 </div>
                              </td>
                              <td className="py-6">
                                 <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                                       <i className="ti ti-file-analytics text-lg"></i>
                                    </div>
                                    <div className="flex flex-col">
                                       <span className="text-sm font-bold text-navy">Report_Meta_Monthly.csv</span>
                                       <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Facebook Ads</span>
                                    </div>
                                 </div>
                              </td>
                              <td className="py-6 text-center">
                                 <span className="text-sm font-black text-navy">1,240</span>
                                 <p className="text-[9px] text-slate-400 font-bold uppercase">Lignes traitées</p>
                              </td>
                              <td className="py-6">
                                 <div className="flex justify-center">
                                    <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                                       <i className="ti ti-circle-check"></i> Traité
                                    </span>
                                 </div>
                              </td>
                              <td className="py-6 text-right pr-4">
                                 <button className="p-2 text-slate-300 hover:text-navy transition-all"><i className="ti ti-dots-vertical text-xl"></i></button>
                              </td>
                           </tr>
                        </tbody>
                     </table>
                  </div>
               </div>
            )}
            {activeSubTab === 'access' && (
               <div className="glass-card p-10 space-y-10">
                  <div className="flex items-center justify-between">
                     <div>
                        <h3 className="text-2xl font-black text-navy tracking-tight">Distribution & Accès</h3>
                        <p className="text-slate-400 text-sm font-medium mt-1">Gérez qui peut voir et traiter les leads de cette campagne.</p>
                     </div>
                     <div className="flex items-center gap-4">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Round Robin: <span className="text-blue-600">Activé</span></span>
                        <div className="w-12 h-6 bg-blue-600 rounded-full relative">
                           <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                        </div>
                     </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                     {/* Real agents would be fetched from campaign.agents */}
                     {[
                        { name: 'Amine R.', role: 'Superviseur', color: 'bg-blue-100 text-blue-600' },
                        { name: 'Sarah M.', role: 'Agent de vente', color: 'bg-emerald-100 text-emerald-600' },
                        { name: 'Karim T.', role: 'Agent de vente', color: 'bg-emerald-100 text-emerald-600' },
                     ].map((agent, i) => (
                        <div key={i} className="p-6 rounded-[2.5rem] bg-slate-50 border border-slate-100 flex flex-col items-center text-center gap-4">
                           <div className={clsx("w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-black", agent.color)}>
                              {agent.name.split(' ').map(n => n[0]).join('')}
                           </div>
                           <div>
                              <p className="text-sm font-black text-navy">{agent.name}</p>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{agent.role}</p>
                           </div>
                           <button className="text-[9px] font-black text-rose-500 uppercase tracking-widest hover:underline mt-2">Retirer l'accès</button>
                        </div>
                     ))}
                     <button className="p-6 rounded-[2.5rem] border-2 border-dashed border-slate-100 flex flex-col items-center justify-center text-center gap-4 hover:bg-slate-50 transition-all opacity-40 hover:opacity-100">
                        <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center text-2xl text-slate-300">
                           <i className="ti ti-plus"></i>
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Ajouter Agent</span>
                     </button>
                  </div>
               </div>
            )}
         </div>
      </div>

      {uploadLoading && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-navy/40 backdrop-blur-md px-4">
           <div className="bg-white p-8 md:p-12 rounded-[2.5rem] md:rounded-[3.5rem] shadow-2xl flex flex-col items-center gap-6 md:gap-8 w-full max-w-md">
              <div className="relative w-24 h-24 md:w-32 md:h-32">
                 <svg className="w-full h-full" viewBox="0 0 100 100">
                    <circle className="text-slate-100 stroke-current" strokeWidth="6" cx="50" cy="50" r="44" fill="transparent"></circle>
                    <circle 
                      className="text-blue-600 stroke-current transition-all duration-300" 
                      strokeWidth="6" 
                      strokeDasharray={2 * Math.PI * 44}
                      strokeDashoffset={2 * Math.PI * 44 * (1 - (uploadProgress.current / (uploadProgress.total || 1)))}
                      strokeLinecap="round" 
                      cx="50" cy="50" r="44" fill="transparent"
                      transform="rotate(-90 50 50)"
                    ></circle>
                 </svg>
                 <div className="absolute inset-0 flex items-center justify-center font-black text-navy text-xl md:text-2xl">
                    {Math.round((uploadProgress.current / (uploadProgress.total || 1)) * 100)}%
                 </div>
              </div>
              
              <div className="w-full space-y-4">
                <div className="text-center">
                   <p className="text-navy font-black uppercase tracking-[3px] text-[10px] md:text-xs">Importation des leads...</p>
                   <p className="text-slate-400 font-bold text-[10px] mt-1 italic">
                     {uploadProgress.current} / {uploadProgress.total} entrées traitées
                   </p>
                </div>
                
                {/* Horizontal Progress Bar */}
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                   <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(uploadProgress.current / (uploadProgress.total || 1)) * 100}%` }}
                    className="h-full bg-blue-600 rounded-full shadow-lg shadow-blue-600/20"
                   />
                </div>
              </div>

              <div className="flex items-center gap-3 micro-label text-slate-400 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                Traitement en cours, ne fermez pas cette fenêtre
              </div>
           </div>
        </div>
      )}

      {/* Add Offer Modal */}
      <AnimatePresence>
        {isOfferModalOpen && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOfferModalOpen(false)}
              className="absolute inset-0 bg-navy/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-[3rem] shadow-2xl overflow-hidden"
            >
              <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                <h3 className="text-2xl font-black text-navy tracking-tight">Nouvelle Offre</h3>
                <button onClick={() => setIsOfferModalOpen(false)} className="text-slate-300 hover:text-navy transition-all">
                  <i className="ti ti-x text-2xl"></i>
                </button>
              </div>
              <div className="p-10 space-y-8">
                <div className="space-y-3">
                  <label className="micro-label ml-2">Nom de l'offre</label>
                  <input 
                    type="text" 
                    placeholder="Ex: Offre Ramadan 2024..."
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-6 outline-none focus:bg-white focus:border-blue-600 transition-all font-semibold"
                    value={newOfferName}
                    onChange={(e) => setNewOfferName(e.target.value)}
                  />
                  <p className="text-[10px] text-slate-400 italic px-2">Ce nom sera utilisé pour identifier les leads importés.</p>
                </div>

                <div className="pt-4 flex gap-4">
                  <button onClick={() => setIsOfferModalOpen(false)} className="flex-1 py-4 rounded-2xl font-black text-xs uppercase tracking-widest text-slate-400 hover:bg-slate-50 transition-all">
                    Annuler
                  </button>
                  <button 
                    onClick={handleAddOffer}
                    className="flex-2 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-600/20 hover:bg-blue-700 transition-all"
                  >
                    Créer l'offre
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Leads List Modal */}
      <AnimatePresence>
        {isLeadsModalOpen && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsLeadsModalOpen(false)}
              className="absolute inset-0 bg-navy/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-4xl bg-white rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-8 md:p-10 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                <div>
                   <h3 className="text-xl md:text-2xl font-black text-navy tracking-tight">Leads: {currentOfferName}</h3>
                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Liste complète des prospects acquis pour cette offre</p>
                </div>
                <button onClick={() => setIsLeadsModalOpen(false)} className="p-3 bg-white rounded-2xl text-slate-300 hover:text-navy hover:shadow-xl transition-all">
                  <i className="ti ti-x text-2xl"></i>
                </button>
              </div>

              <div className="p-8 md:p-10 overflow-y-auto custom-scrollbar flex-1">
                {leadsLoading ? (
                  <div className="py-20 flex flex-col items-center gap-6">
                    <div className="w-14 h-14 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Chargement des leads...</p>
                  </div>
                ) : offerLeads.length === 0 ? (
                  <div className="py-20 text-center">
                    <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center text-slate-200 text-4xl mx-auto mb-6">
                       <i className="ti ti-users"></i>
                    </div>
                    <h4 className="text-navy font-black">Aucun lead trouvé</h4>
                    <p className="text-slate-400 text-sm mt-2">Uploader des données pour voir les résultats ici.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-slate-50">
                          <th className="py-4 micro-label">Client</th>
                          <th className="py-4 micro-label">Téléphone</th>
                          <th className="py-4 micro-label">Wilaya</th>
                          <th className="py-4 micro-label">Date Acq.</th>
                          <th className="py-4 micro-label text-right">Statut</th>
                        </tr>
                      </thead>
                      <tbody>
                        {offerLeads.map((lead: any) => (
                          <tr 
                            key={lead.id} 
                            onClick={() => openLeadDetails(lead)}
                            className="border-b border-slate-50/50 hover:bg-slate-50/30 transition-all cursor-pointer group"
                          >
                            <td className="py-6 pr-4">
                              <div className="font-black text-navy text-sm">{lead.full_name}</div>
                              <div className="text-[10px] text-slate-400">{lead.email || 'Pas d\'email'}</div>
                            </td>
                            <td className="py-6 pr-4">
                              <span className="text-sm font-bold text-slate-600">{lead.phone_number}</span>
                            </td>
                            <td className="py-6 pr-4">
                              <span className="text-xs font-black text-navy uppercase">{lead.wilaya}</span>
                            </td>
                            <td className="py-6 pr-4">
                               <div className="flex flex-col">
                                  <span className="text-xs font-bold text-slate-500">{new Date(lead.created_at).toLocaleDateString()}</span>
                                  <span className="text-[9px] text-slate-300">{new Date(lead.created_at).toLocaleTimeString()}</span>
                               </div>
                            </td>
                            <td className="py-6 text-right">
                              <span className={clsx(
                                "px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest",
                                lead.current_status === 'confirmé' ? "bg-emerald-50 text-emerald-600" : "bg-blue-50 text-blue-600"
                              )}>
                                {lead.current_status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
              
              <div className="p-8 border-t border-slate-50 bg-slate-50/30 flex justify-between items-center">
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{offerLeads.length} Lead(s) trouvé(s)</p>
                 <button className="px-6 py-3 bg-navy text-white rounded-xl text-[10px] font-black uppercase tracking-widest">Exporter liste</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <LeadDrawer 
        isOpen={drawerOpen} 
        lead={selectedLead} 
        onClose={() => setDrawerOpen(false)} 
        onStatusUpdate={() => {
          if (selectedOfferId) fetchOfferLeads(selectedOfferId, currentOfferName);
          fetchDetails();
        }}
      />
    </div>
  );
};

const StatBox = ({ title, value, prefix = '', suffix = '', color }: any) => (
  <div className="glass-card p-8 space-y-1">
    <p className="micro-label opacity-60">{title}</p>
    <h4 className={clsx("text-3xl font-black tracking-tight", color)}>{prefix}{value}{suffix}</h4>
  </div>
);

const ParamRow = ({ label, value, obfuscated }: any) => (
  <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/50 border border-slate-50">
    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
    <p className="text-sm font-bold text-navy">
      {obfuscated ? '••••••••' : value}
    </p>
  </div>
);

export default CampaignDetailsPage;
