import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import api from '../../api/axios';

interface CreateCampaignModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const CreateCampaignModal: React.FC<CreateCampaignModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    company_name: '',
    source: 'meta',
    daily_budget: '',
    leads_sheet_url: '',
    ads_sheet_url: '',
    objective: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.post('/campaigns', formData);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-navy/20 backdrop-blur-md"
          />
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden"
          >
            <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
               <h3 className="text-2xl font-black text-navy tracking-tight">Nouvelle Campagne</h3>
               <button onClick={onClose} className="p-2 text-slate-400 hover:text-navy"><i className="ti ti-x text-2xl"></i></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-10 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
               {error && (
                 <div className="p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl text-xs font-bold uppercase tracking-wider">
                    {error}
                 </div>
               )}

               <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                     <div className="col-span-2 space-y-2">
                        <label className="micro-label ml-2">Nom de la Campagne</label>
                        <input required type="text" className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 outline-none focus:bg-white focus:border-blue-600 transition-all font-semibold" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                     </div>
                     <div className="space-y-2">
                        <label className="micro-label ml-2">Entreprise</label>
                        <input required type="text" className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 outline-none focus:bg-white focus:border-blue-600 transition-all font-semibold" value={formData.company_name} onChange={e => setFormData({...formData, company_name: e.target.value})} />
                     </div>
                     <div className="space-y-2">
                        <label className="micro-label ml-2">Plateforme</label>
                        <select className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 outline-none focus:bg-white focus:border-blue-600 transition-all font-semibold" value={formData.source} onChange={e => setFormData({...formData, source: e.target.value})}>
                           <option value="meta">Meta Ads</option>
                           <option value="manuelle">Manuelle</option>
                        </select>
                     </div>
                     <div className="space-y-2">
                        <label className="micro-label ml-2">Budget Quotidien (DH)</label>
                        <input required type="number" className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 outline-none focus:bg-white focus:border-blue-600 transition-all font-semibold" value={formData.daily_budget} onChange={e => setFormData({...formData, daily_budget: e.target.value})} />
                     </div>
                     <div className="space-y-2">
                        <label className="micro-label ml-2">Objectif</label>
                        <input type="text" className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 outline-none focus:bg-white focus:border-blue-600 transition-all font-semibold" value={formData.objective} onChange={e => setFormData({...formData, objective: e.target.value})} />
                     </div>
                     <div className="col-span-2 space-y-2">
                        <label className="micro-label ml-2">URL Google Sheet (Leads)</label>
                        <input required type="url" className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 outline-none focus:bg-white focus:border-blue-600 transition-all font-semibold" value={formData.leads_sheet_url} onChange={e => setFormData({...formData, leads_sheet_url: e.target.value})} />
                     </div>
                     <div className="col-span-2 space-y-2">
                        <label className="micro-label ml-2">URL Google Sheet (Ads Stats)</label>
                        <input required type="url" className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 outline-none focus:bg-white focus:border-blue-600 transition-all font-semibold" value={formData.ads_sheet_url} onChange={e => setFormData({...formData, ads_sheet_url: e.target.value})} />
                     </div>
                  </div>
               </div>

               <div className="pt-6 flex gap-4">
                  <button type="button" onClick={onClose} className="flex-1 py-4 rounded-2xl bg-slate-100 text-slate-500 font-black uppercase tracking-widest text-[10px]">Annuler</button>
                  <button disabled={loading} type="submit" className="flex-[2] btn-primary py-4">
                    {loading ? 'Création...' : 'Créer la Campagne'}
                  </button>
               </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CreateCampaignModal;
