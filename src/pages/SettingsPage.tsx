import React from 'react';
import { clsx } from 'clsx';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import CreateUserModal from '../components/Settings/CreateUserModal';

const SettingsPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = React.useState('profil');
  const [users, setUsers] = React.useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = React.useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = React.useState(false);

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await api.get('/users');
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingUsers(false);
    }
  };

  React.useEffect(() => {
    if (activeTab === 'equipe' && user?.role === 'admin') {
      fetchUsers();
    }
  }, [activeTab, user?.role]);

  const handleDeleteUser = async (id: number) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce membre ?')) {
      try {
        await api.delete(`/users/${id}`);
        fetchUsers();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const tabs = [
    { id: 'profil', label: 'Profil Utilisateur', icon: 'ti-user-circle' },
    { id: 'securite', label: 'Sécurité', icon: 'ti-shield-lock' },
    { id: 'notifs', label: 'Notifications', icon: 'ti-bell' },
    { id: 'equipe', label: 'Gestion Équipe', icon: 'ti-users-group', admin: true },
    { id: 'systeme', label: 'Configuration', icon: 'ti-settings', admin: true },
  ];

  return (
    <div className="p-4 md:p-10 space-y-6 md:space-y-10 max-w-[1200px] mx-auto animate-entry">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-black text-navy tracking-tight">Paramètres</h1>
          <p className="text-slate-400 font-medium mt-2">Personnalisez votre expérience et configurez la console.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 md:gap-10">
        {/* Sidebar Tabs */}
        <div className="lg:col-span-1 flex lg:flex-col gap-2 overflow-x-auto pb-4 lg:pb-0 scrollbar-hide">
          {tabs.map((tab) => (
            (!tab.admin || user?.role === 'admin') && (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={clsx(
                  "flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-[11px] uppercase tracking-wider transition-all text-left whitespace-nowrap lg:w-full",
                  activeTab === tab.id 
                    ? "bg-white shadow-xl shadow-slate-200/50 text-blue-600 border border-slate-100" 
                    : "text-slate-400 hover:bg-slate-50 hover:text-navy"
                )}
              >
                <i className={clsx("ti text-xl", tab.icon)}></i>
                <span>{tab.label}</span>
              </button>
            )
          ))}
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3">
          <motion.div 
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-6 md:p-12"
          >
            {activeTab === 'profil' && (
              <div className="space-y-10 md:space-y-12">
                <div className="flex flex-col md:flex-row items-center md:items-start gap-8 text-center md:text-left">
                   <div className="relative group">
                      <img src={user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}`} className="w-24 h-24 md:w-32 md:h-32 rounded-[2rem] md:rounded-[2.5rem] shadow-2xl group-hover:scale-105 transition-transform" />
                      <button className="absolute -bottom-2 -right-2 w-8 h-8 md:w-10 md:h-10 bg-blue-600 text-white rounded-xl shadow-lg border-4 border-white flex items-center justify-center">
                         <i className="ti ti-camera"></i>
                      </button>
                   </div>
                   <div>
                      <h3 className="text-xl md:text-2xl font-black text-navy tracking-tight">{user?.name}</h3>
                      <p className="text-sm md:text-base text-slate-400 font-semibold mt-1 capitalize">{user?.role} MDCLAMER</p>
                      <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mt-4">
                         <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-xl text-[9px] md:text-[10px] font-black uppercase tracking-widest">Actif</span>
                         <span className="text-slate-300 text-[9px] md:text-[10px] font-bold uppercase tracking-tight">Membre depuis Janvier 2024</span>
                      </div>
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                   <div className="space-y-2 md:space-y-3">
                      <label className="micro-label ml-2">Nom & Prénom</label>
                      <input className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 md:py-4 px-6 outline-none focus:bg-white focus:border-blue-600 transition-all font-semibold" defaultValue={user?.name} />
                   </div>
                   <div className="space-y-2 md:space-y-3">
                      <label className="micro-label ml-2">Email Professionnel</label>
                      <input className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 md:py-4 px-6 outline-none focus:bg-white focus:border-blue-600 transition-all font-semibold" defaultValue={user?.email} />
                   </div>
                </div>

                <div className="pt-6 md:pt-8 border-t border-slate-50 flex justify-end">
                   <button className="btn-primary w-full md:w-auto">Mettre à jour</button>
                </div>
              </div>
            )}

            {activeTab === 'securite' && (
              <div className="space-y-8">
                 <h3 className="text-lg md:text-xl font-black text-navy tracking-tight">Mot de Passe</h3>
                 <div className="grid grid-cols-1 gap-6 max-w-md">
                    <div className="space-y-2">
                       <label className="micro-label ml-2">Mot de passe actuel</label>
                       <input type="password" placeholder="••••••••" className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 md:py-4 px-6 outline-none font-semibold" />
                    </div>
                    <div className="space-y-2">
                       <label className="micro-label ml-2">Nouveau mot de passe</label>
                       <input type="password" placeholder="••••••••" className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 md:py-4 px-6 outline-none font-semibold" />
                    </div>
                    <button className="btn-primary w-full md:w-fit mt-4">Changer le mot de passe</button>
                 </div>
              </div>
            )}

            {activeTab === 'equipe' && (
              <div className="space-y-6 md:space-y-8">
                 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <h3 className="text-lg md:text-xl font-black text-navy tracking-tight">Gestion de l'Équipe</h3>
                    <button 
                      onClick={() => setIsUserModalOpen(true)}
                      className="btn-primary py-2 px-6 text-[9px] md:text-[10px]"
                    >
                       <i className="ti ti-plus mr-2"></i> Ajouter un membre
                    </button>
                 </div>
                 
                 <div className="space-y-3 md:space-y-4">
                    {loadingUsers ? <p className="animate-pulse text-slate-400 font-bold uppercase text-[10px]">Chargement...</p> : 
                      users.map((u) => (
                        <div key={u.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 md:p-6 bg-slate-50 border border-slate-100 rounded-2xl group hover:bg-white hover:shadow-xl transition-all gap-4">
                           <div className="flex items-center gap-4">
                              <img src={u.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${u.name}`} className="w-10 h-10 md:w-12 md:h-12 rounded-xl shadow-sm" />
                              <div className="overflow-hidden">
                                 <h4 className="font-bold text-navy truncate">{u.name}</h4>
                                 <p className="text-[9px] md:text-[10px] font-black text-slate-400 tracking-widest uppercase truncate">{u.email}</p>
                              </div>
                           </div>
                           <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 pt-3 sm:pt-0">
                              <span className={clsx(
                                "px-3 py-1 rounded-lg text-[9px] md:text-[10px] font-black uppercase tracking-widest",
                                u.role === 'admin' ? "bg-blue-100 text-blue-600" : "bg-slate-200 text-slate-500"
                              )}>
                                {u.role}
                              </span>
                              {user?.id !== u.id && (
                                <div className="flex items-center gap-2">
                                   <button 
                                    onClick={() => handleDeleteUser(u.id)}
                                    className="p-2 text-slate-300 hover:text-rose-500 transition-all"
                                   >
                                      <i className="ti ti-trash text-xl"></i>
                                   </button>
                                </div>
                              )}
                           </div>
                        </div>
                      ))
                    }
                 </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>

      <CreateUserModal 
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        onSuccess={fetchUsers}
      />
    </div>
  );
};

export default SettingsPage;
