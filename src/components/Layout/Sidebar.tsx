import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { clsx } from 'clsx';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navGroups = [
    {
      title: "Navigation Principal",
      items: [
        { name: 'Dashboard', icon: 'ti-layout-dashboard', path: '/', roles: ['admin', 'agent'] },
        { name: 'Leads Base', icon: 'ti-users', path: '/leads', roles: ['admin', 'agent'] },
        { name: 'Commandes', icon: 'ti-shopping-cart', path: '/orders', roles: ['admin', 'agent'] },
        { name: 'Clients CRM', icon: 'ti-id-badge-2', path: '/clients', roles: ['admin', 'agent'] },
      ]
    },
    {
      title: "Gestion & Marketing",
      items: [
        { name: 'Campagnes', icon: 'ti-megaphone', path: '/campaigns', roles: ['admin'] },
        { name: 'Call Center', icon: 'ti-phone-call', path: '/call-center', roles: ['admin', 'agent'] },
      ]
    },
    {
      title: "Système",
      items: [
        { name: 'Paramètres', icon: 'ti-settings', path: '/settings', roles: ['admin'] },
      ]
    }
  ];

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={clsx(
          "fixed inset-0 bg-navy/20 backdrop-blur-sm z-[45] transition-opacity duration-300 lg:hidden",
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      <div className={clsx(
        "h-screen w-[280px] bg-white border-r border-slate-100 flex flex-col fixed left-0 top-0 z-50 transition-transform duration-300",
        "lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-8 md:p-10 flex items-center justify-between">
          <img 
            src="https://mdclamere.com/wp-content/uploads/2021/07/logo-1.png" 
            alt="MDCLAMER" 
            className="h-8 md:h-10 object-contain"
          />
          <button onClick={onClose} className="lg:hidden p-2 text-slate-400 hover:text-navy">
             <i className="ti ti-x text-xl"></i>
          </button>
        </div>

        <nav className="flex-1 px-6 space-y-8 overflow-y-auto custom-scrollbar">
          {navGroups.map((group, idx) => {
            const visibleItems = group.items.filter(i => i.roles.includes(user?.role || ''));
            if (visibleItems.length === 0) return null;
            
            return (
              <div key={idx} className="space-y-3">
                <h3 className="micro-label ml-4">{group.title}</h3>
                <div className="space-y-1">
                  {visibleItems.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={onClose}
                      className={({ isActive }) => clsx(
                        "nav-link",
                        isActive && "nav-link-active"
                      )}
                    >
                      <i className={clsx("ti text-xl", item.icon)}></i>
                      <span className="text-[15px]">{item.name}</span>
                    </NavLink>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="p-8 border-t border-slate-50">
          <div className="bg-slate-50 p-4 rounded-3xl flex items-center gap-3">
            <img src={user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}`} alt={user?.name} className="w-10 h-10 rounded-2xl shadow-sm" />
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-black text-navy truncate">{user?.name}</p>
              <p className="micro-label text-[8px] uppercase tracking-widest">{user?.role}</p>
            </div>
            <button 
              onClick={handleLogout}
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-white text-slate-400 hover:text-rose-500 hover:shadow-lg transition-all"
            >
              <i className="ti ti-logout text-lg"></i>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
