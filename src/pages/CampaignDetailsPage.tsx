import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { clsx } from 'clsx';
import api from '../api/axios';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';

interface Offer {
  id: number;
  name: string;
  lead_count: number;
  conversion_rate: number;
}

interface CampaignDetails {
  id: number;
  name: string;
  source: string;
  company_name: string;
  daily_budget: number;
  total_spend: number;
  total_revenue: number;
  total_leads: number;
  is_active: boolean;
  offers: Offer[];
}

const CampaignDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState<CampaignDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'offers' | 'ads'>('overview');
  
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
      setCampaign(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (file: File, type: 'leads' | 'ads', offerId?: number) => {
    const reader = new FileReader();
    setUploadLoading(true);

    reader.onload = async (e) => {
      const data = e.target?.result;
      let jsonData: any[] = [];

      try {
        if (file.name.endsWith('.csv')) {
          const result = Papa.parse(data as string, { header: true });
          jsonData = result.data;
        } else if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
          const workbook = XLSX.read(data, { type: 'binary' });
          const sheetName = workbook.SheetNames[0];
          jsonData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
        }

        console.log(`Parsed ${type} data:`, jsonData);

        // Simulate API call to upload data
        if (type === 'leads') {
          await api.post(`/campaigns/${id}/offers/${offerId}/leads/import`, { leads: jsonData });
        } else {
          await api.post(`/campaigns/${id}/ads/import`, { ads: jsonData });
        }

        alert(`${jsonData.length} lignes importées avec succès !`);
        fetchDetails();
      } catch (err) {
        console.error(err);
        alert('Erreur lors de l\'importation');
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
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-10">
         <StatBox title="Revenue Total" value={campaign.total_revenue} prefix="DH " color="text-blue-600" />
         <StatBox title="Dépenses Pub" value={campaign.total_spend} prefix="DH " color="text-rose-500" />
         <StatBox title="Total Leads" value={campaign.total_leads} color="text-navy" />
         <StatBox 
          title="ROAS Global" 
          value={campaign.total_spend > 0 ? (campaign.total_revenue / campaign.total_spend).toFixed(2) : 0} 
          suffix="x" 
          color="text-emerald-500" 
         />
      </div>

      {/* Tabs */}
      <div className="flex flex-col space-y-8">
         <div className="flex bg-white p-2 rounded-[1.5rem] shadow-sm border border-slate-100 w-fit overflow-x-auto">
            {['overview', 'offers', 'ads'].map((tab: any) => (
               <button
                 key={tab}
                 onClick={() => setActiveSubTab(tab)}
                 className={clsx(
                   "px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap",
                   activeSubTab === tab ? "bg-navy text-white shadow-xl" : "text-slate-400 hover:text-navy"
                 )}
               >
                 {tab === 'overview' ? 'Général' : tab === 'offers' ? 'Offres & Leads' : 'Données Publicitaires'}
               </button>
            ))}
         </div>

         <div className="min-h-[500px]">
            {activeSubTab === 'overview' && (
               <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
                  <div className="glass-card p-10 space-y-8">
                     <h3 className="text-xl font-black text-navy tracking-tight">Paramètres du Pixel & API</h3>
                     <div className="space-y-6">
                        <ParamRow label="Facebook Pixel ID" value="48291029310" />
                        <ParamRow label="Token conversion API" value="EAAW3...BZA1" obfuscated />
                        <ParamRow label="Lead Event Name" value="Lead_Confirmed" />
                        <ParamRow label="Confirmation Ratio Target" value="85%" />
                     </div>
                  </div>
                  <div className="glass-card p-10 space-y-8">
                     <h3 className="text-xl font-black text-navy tracking-tight">Actions Rapides</h3>
                     <div className="grid grid-cols-2 gap-4">
                        <button className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 flex flex-col items-center text-center gap-4 hover:bg-white hover:shadow-xl transition-all group">
                           <i className="ti ti-refresh text-3xl text-blue-600 transition-transform group-hover:rotate-180"></i>
                           <span className="micro-label">Sync Automatique</span>
                        </button>
                        <button 
                          onClick={() => adsFileInputRef.current?.click()}
                          className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 flex flex-col items-center text-center gap-4 hover:bg-white hover:shadow-xl transition-all"
                        >
                           <i className="ti ti-upload text-3xl text-amber-500"></i>
                           <span className="micro-label">Uploader Publicités</span>
                        </button>
                        <input 
                           type="file" 
                           ref={adsFileInputRef} 
                           className="hidden" 
                           accept=".csv,.xlsx,.xls"
                           onChange={(e) => e.target.files && handleFileUpload(e.target.files[0], 'ads')}
                        />
                     </div>
                  </div>
               </div>
            )}

            {activeSubTab === 'offers' && (
               <div className="space-y-6">
                  <div className="flex items-center justify-between mb-2">
                     <h3 className="text-2xl font-black text-navy tracking-tight">Liste des Offres</h3>
                     <button className="btn-primary py-3 px-6 text-[10px]">
                        <i className="ti ti-plus mr-2"></i> Ajouter une offre
                     </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                     {campaign.offers?.map((offer) => (
                        <div key={offer.id} className="glass-card p-8 group transition-all hover:border-blue-600/50">
                           <div className="flex justify-between items-start mb-6">
                              <div>
                                 <h4 className="text-lg font-black text-navy mb-1">{offer.name}</h4>
                                 <p className="micro-label text-blue-600">{offer.lead_count} Leads acquis</p>
                              </div>
                              <div className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-xl text-[10px] font-black uppercase">
                                 {offer.conversion_rate}% Conv.
                              </div>
                           </div>
                           
                           <div className="pt-6 border-t border-slate-50 flex gap-4">
                              <button 
                                onClick={() => {
                                  setSelectedOfferId(offer.id);
                                  leadFileInputRef.current?.click();
                                }}
                                className="flex-1 py-3 bg-slate-50 text-slate-500 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all"
                              >
                                 Uploader Leads
                              </button>
                              <button className="w-12 h-12 flex items-center justify-center rounded-xl bg-slate-50 text-slate-400 hover:text-navy transition-all">
                                 <i className="ti ti-external-link"></i>
                              </button>
                           </div>
                        </div>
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

            {activeSubTab === 'ads' && (
               <div className="glass-card p-10 space-y-10">
                  <div className="flex items-center justify-between">
                     <h3 className="text-2xl font-black text-navy tracking-tight">Historique des Importations Publicitaires</h3>
                     <button 
                      onClick={() => adsFileInputRef.current?.click()}
                      className="btn-primary py-3 px-8 text-[10px]"
                     >
                        <i className="ti ti-upload mr-2"></i> Importer Rapport CSV/Excel
                     </button>
                  </div>

                  <div className="overflow-x-auto">
                     <table className="w-full">
                        <thead>
                           <tr className="text-left border-b border-slate-50">
                              <th className="py-6 micro-label">Date Import</th>
                              <th className="py-6 micro-label">Fichier</th>
                              <th className="py-6 micro-label text-center">Lignes</th>
                              <th className="py-6 micro-label text-center">Statut</th>
                           </tr>
                        </thead>
                        <tbody>
                           <tr className="group">
                              <td className="py-6">
                                 <p className="text-sm font-black text-navy">28 Avril 2024</p>
                                 <p className="text-[10px] font-bold text-slate-400">10:45</p>
                              </td>
                              <td className="py-6 text-sm font-bold text-slate-500 italic">Rapport_Facebook_Avril.csv</td>
                              <td className="py-6 text-center text-sm font-black text-navy">1,240</td>
                              <td className="py-6 text-center">
                                 <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-xl text-[10px] font-black uppercase">Traité</span>
                              </td>
                           </tr>
                        </tbody>
                     </table>
                  </div>
               </div>
            )}
         </div>
      </div>

      {uploadLoading && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-navy/40 backdrop-blur-md">
           <div className="bg-white p-12 rounded-[3rem] shadow-2xl flex flex-col items-center gap-6">
              <div className="w-20 h-20 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-navy font-black uppercase tracking-[3px] text-xs">Traitement du fichier...</p>
           </div>
        </div>
      )}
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
