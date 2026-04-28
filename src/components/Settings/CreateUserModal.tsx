import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import api from '../../api/axios';

interface CreateUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const CreateUserModal: React.FC<CreateUserModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'agent'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.post('/users', formData);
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
            className="relative bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden"
          >
            <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
               <h3 className="text-2xl font-black text-navy tracking-tight">Utilisateur</h3>
               <button onClick={onClose} className="p-2 text-slate-400 hover:text-navy"><i className="ti ti-x text-2xl"></i></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-10 space-y-6">
               {error && (
                 <div className="p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl text-xs font-bold uppercase tracking-wider">
                    {error}
                 </div>
               )}

               <div className="space-y-2">
                  <label className="micro-label ml-2">Nom Complet</label>
                  <input required type="text" className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 outline-none focus:bg-white focus:border-blue-600 transition-all font-semibold" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
               </div>
               <div className="space-y-2">
                  <label className="micro-label ml-2">Email Professionnel</label>
                  <input required type="email" className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 outline-none focus:bg-white focus:border-blue-600 transition-all font-semibold" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
               </div>
               <div className="space-y-2">
                  <label className="micro-label ml-2">Mot de Passe</label>
                  <input required type="password" placeholder="Min. 8 caractères" className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 outline-none focus:bg-white focus:border-blue-600 transition-all font-semibold" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
               </div>
               <div className="space-y-2">
                  <label className="micro-label ml-2">Rôle Système</label>
                  <select className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 outline-none focus:bg-white focus:border-blue-600 transition-all font-semibold" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
                     <option value="agent">Agent (Accès Leads uniquement)</option>
                     <option value="admin">Admin (Accès Complet)</option>
                  </select>
               </div>

               <div className="pt-6 flex gap-4">
                  <button type="button" onClick={onClose} className="flex-1 py-4 rounded-2xl bg-slate-100 text-slate-500 font-black uppercase tracking-widest text-[10px]">Annuler</button>
                  <button disabled={loading} type="submit" className="flex-[2] btn-primary py-4">
                    {loading ? 'Création...' : 'Créer le Membre'}
                  </button>
               </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CreateUserModal;
