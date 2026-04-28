import React, { useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/login', { email, password });
      login(res.data.access_token, res.data.user);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Identifiants invalides');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafd] flex items-center justify-center p-6 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] overflow-hidden relative">
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-blue-600/5 rounded-full -mr-96 -mt-96 blur-3xl" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-amber-500/5 rounded-full -ml-80 -mb-80 blur-3xl" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-[480px] glass-card overflow-hidden relative z-10"
      >
        <div className="p-8 md:p-12 text-center bg-white border-b border-slate-50">
          <img 
            src="https://mdclamere.com/wp-content/uploads/2021/07/logo-1.png" 
            alt="MDCLAMER" 
            className="h-10 md:h-14 mx-auto mb-6 md:mb-10 object-contain"
          />
          <h1 className="text-2xl md:text-3xl font-black text-navy tracking-tight">Accès Console</h1>
          <p className="text-slate-400 font-bold text-[10px] md:text-xs uppercase tracking-widest mt-3 underline decoration-blue-600 decoration-2 underline-offset-8">Gestionnaire CRM</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 md:p-12 space-y-6 md:space-y-8">
          {error && (
            <div className="bg-rose-50 border border-rose-100 text-rose-500 px-5 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest flex items-center gap-3">
              <i className="ti ti-alert-circle text-lg"></i>
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="micro-label ml-3">Identifiant Email</label>
              <div className="relative group">
                <i className="ti ti-mail absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 text-xl group-focus-within:text-blue-600 transition-colors"></i>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-14 pr-6 outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/5 transition-all font-semibold text-navy"
                  placeholder="admin@mdclamer.com"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center ml-3">
                 <label className="micro-label">Mot de Passe</label>
                 <a href="#" className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline">Oublié ?</a>
              </div>
              <div className="relative group">
                <i className="ti ti-lock-password absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 text-xl group-focus-within:text-blue-600 transition-colors"></i>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-14 pr-6 outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/5 transition-all font-semibold text-navy"
                  placeholder="••••••••"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary h-16 text-sm tracking-[2px] uppercase shadow-2xl flex items-center justify-center gap-3 overflow-hidden group"
          >
            {loading ? (
              <i className="ti ti-loader-2 animate-spin text-2xl"></i>
            ) : (
              <>
                <span>S'identifier</span>
                <i className="ti ti-arrow-right text-xl transition-transform group-hover:translate-x-1"></i>
              </>
            )}
          </button>

          <div className="text-center pt-4">
            <p className="micro-label text-slate-300">
              © 2024 MDCLAMER GLOBAL OPS.
            </p>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default LoginPage;
