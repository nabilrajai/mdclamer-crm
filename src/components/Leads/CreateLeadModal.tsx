import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import api from '../../api/axios';

interface CreateLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  campaigns: any[];
}

const CreateLeadModal: React.FC<CreateLeadModalProps> = ({ isOpen, onClose, onSuccess, campaigns }) => {
  const [formData, setFormData] = useState({
    full_name: '',
    phone_number: '',
    campaign_id: '',
    offer_id: '',
    source: 'manuelle'
  });
  const [offers, setOffers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCampaignChange = async (campaignId: string) => {
    setFormData({ ...formData, campaign_id: campaignId, offer_id: '' });
    if (campaignId) {
      try {
        const res = await api.get(`/campaigns/${campaignId}/offers`);
        setOffers(res.data);
      } catch (err) {
        console.error(err);
      }
    } else {
      setOffers([]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.post('/leads', formData);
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
            className="relative bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden"
          >
            <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
               <h3 className="text-2xl font-black text-navy tracking-tight">Nouveau Lead</h3>
               <button onClick={onClose} className="p-2 text-slate-400 hover:text-navy"><i className="ti ti-x text-2xl"></i></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-10 space-y-8">
               {error && (
                 <div className="p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl text-xs font-bold uppercase tracking-wider">
                    {error}
                 </div>
               )}

               <div className="grid grid-cols-2 gap-6">
                  <div className="col-span-2 space-y-2">
                     <label className="micro-label ml-2">Nom Complet</label>
                     <input 
                      required
                      type="text" 
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 outline-none focus:bg-white focus:border-blue-600 transition-all font-semibold"
                      value={formData.full_name}
                      onChange={e => setFormData({...formData, full_name: e.target.value})}
                     />
                  </div>
                  <div className="col-span-2 space-y-2">
                     <label className="micro-label ml-2">Numéro de Téléphone</label>
                     <input 
                      required
                      type="text" 
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 outline-none focus:bg-white focus:border-blue-600 transition-all font-semibold"
                      value={formData.phone_number}
                      onChange={e => setFormData({...formData, phone_number: e.target.value})}
                     />
                  </div>
                  <div className="space-y-2">
                     <label className="micro-label ml-2">Campagne</label>
                     <select 
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 outline-none focus:bg-white focus:border-blue-600 transition-all font-semibold appearance-none"
                      value={formData.campaign_id}
                      onChange={e => handleCampaignChange(e.target.value)}
                     >
                        <option value="">Sélectionner</option>
                        {campaigns.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                     </select>
                  </div>
                  <div className="space-y-2">
                     <label className="micro-label ml-2">Offre</label>
                     <select 
                      required
                      disabled={!formData.campaign_id}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 outline-none focus:bg-white focus:border-blue-600 transition-all font-semibold appearance-none disabled:opacity-50"
                      value={formData.offer_id}
                      onChange={e => setFormData({...formData, offer_id: e.target.value})}
                     >
                        <option value="">Sélectionner</option>
                        {offers.map(o => <option key={o.id} value={o.id}>{o.offer_name}</option>)}
                     </select>
                  </div>
               </div>

               <div className="pt-6 flex gap-4">
                  <button type="button" onClick={onClose} className="flex-1 py-4 rounded-2xl bg-slate-100 text-slate-500 font-black uppercase tracking-widest text-[10px]">Annuler</button>
                  <button 
                    disabled={loading}
                    type="submit" 
                    className="flex-[2] btn-primary py-4 disabled:opacity-50"
                  >
                    {loading ? 'Création...' : 'Créer le Lead'}
                  </button>
               </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CreateLeadModal;
