import React from 'react';
import LeadsPage from './LeadsPage';
import { useAuth } from '../context/AuthContext';
import { clsx } from 'clsx';

const CallCenterPage = () => {
  const { user } = useAuth();

  return (
    <div className="flex flex-col min-h-screen animate-entry">
      {/* Agent Statistics Bar - Glassmorphic */}
      <div className="p-4 md:p-10 pb-0">
        <div className="glass-card p-6 md:p-10 overflow-hidden relative group">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-600/5 rounded-full -mr-40 -mt-40 blur-3xl group-hover:bg-blue-600/10 transition-all duration-1000" />
          
          <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-6 md:gap-10">
            <div>
              <div className="flex items-center gap-4 mb-2 md:mb-4">
                 <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-slate-900 text-white flex items-center justify-center text-xl md:text-2xl shadow-xl shadow-slate-900/10">
                    <i className="ti ti-headset"></i>
                 </div>
                 <div>
                    <h1 className="text-2xl md:text-3xl font-black text-navy tracking-tight whitespace-nowrap">Call Center</h1>
                    <p className="text-slate-400 font-semibold mt-1 flex items-center gap-2 text-xs md:text-sm">
                       <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                       Bonjour {user?.name.split(' ')[0]}
                    </p>
                 </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 md:gap-12">
              <div className="space-y-1">
                <p className="micro-label">Confirmités</p>
                <div className="flex items-baseline gap-2">
                   <h3 className="text-xl md:text-3xl font-black text-navy">24</h3>
                   <span className="text-[9px] md:text-[10px] font-black text-emerald-500 md:block hidden">+12%</span>
                </div>
              </div>
              <div className="space-y-1 sm:border-l border-slate-100 sm:pl-6 md:pl-10">
                <p className="micro-label">Ratio Conv.</p>
                <div className="flex items-baseline gap-2">
                   <h3 className="text-xl md:text-3xl font-black text-blue-600">12.5%</h3>
                </div>
              </div>
              <div className="space-y-1 border-l border-slate-100 pl-4 md:pl-10">
                <p className="micro-label">Temps Moyen</p>
                <h3 className="text-xl md:text-3xl font-black text-navy">03:45</h3>
              </div>
              <div className="space-y-1 border-l border-slate-100 pl-4 md:pl-10">
                <p className="micro-label">Revenu (DH)</p>
                <h3 className="text-xl md:text-3xl font-black text-amber-500">142k</h3>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1">
        <LeadsPage />
      </div>
    </div>
  );
};

export default CallCenterPage;
