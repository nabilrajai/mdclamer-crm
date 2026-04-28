import React from 'react';
import { clsx } from 'clsx';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Layout/Sidebar';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import LeadsPage from './pages/LeadsPage';
import CampaignsPage from './pages/CampaignsPage';
import CampaignDetailsPage from './pages/CampaignDetailsPage';
import OrdersPage from './pages/OrdersPage';
import ClientsPage from './pages/ClientsPage';
import CallCenterPage from './pages/CallCenterPage';
import SettingsPage from './pages/SettingsPage';

const ProtectedRoute = ({ children, roles }: { children: React.ReactNode, roles?: string[] }) => {
  const { user, token, isLoading } = useAuth();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  if (isLoading) return <div className="h-screen w-screen flex items-center justify-center bg-[#f8fafd] text-blue-600 font-black uppercase tracking-[5px] text-xs animate-pulse">MDCLAMER</div>;
  if (!token) return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !roles.includes(user?.role || '')) return <Navigate to="/" replace />;

  return (
    <div className="flex min-h-screen bg-[#f8fafd]">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <main className={clsx(
        "flex-1 min-h-screen transition-all duration-300",
        "lg:ml-[280px]"
      )}>
        {/* Top Header - Glassmorphic */}
        <header className="h-20 bg-white/70 backdrop-blur-xl border-b border-slate-100 flex items-center px-4 md:px-10 justify-between sticky top-0 z-40 transition-all">
          <div className="flex items-center gap-4 md:gap-6">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 text-slate-400 hover:text-navy"
            >
               <i className="ti ti-menu-2 text-xl"></i>
            </button>
            <div className="hidden sm:flex items-center gap-2 text-slate-400 font-bold text-xs uppercase tracking-widest bg-slate-50 px-4 py-2 rounded-xl">
               <i className="ti ti-activity text-blue-600"></i>
               <span className="hidden md:inline">Système Opérationnel</span>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-6">
             <div className="hidden sm:flex items-center gap-2 bg-slate-100 p-1 rounded-2xl">
                <button className="px-4 py-1.5 rounded-xl bg-white shadow-sm text-[10px] font-black uppercase tracking-wider text-blue-600">FR</button>
                <button className="px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider text-slate-400 hover:text-navy">AR</button>
             </div>
             
             <button className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 text-slate-400 hover:text-blue-600 transition-all relative">
                <i className="ti ti-bell text-xl"></i>
                <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
             </button>

             <div className="h-10 w-px bg-slate-100 mx-2 hidden md:block"></div>

             <div className="flex items-center gap-4 group cursor-pointer">
                <div className="text-right hidden sm:block">
                   <p className="text-sm font-black text-navy leading-none">{user?.name}</p>
                   <p className="micro-label text-[8px] mt-1 text-blue-600">{user?.role}</p>
                </div>
                <div className="relative">
                   <img src={user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}`} alt={user?.name} className="w-10 h-10 rounded-2xl shadow-lg shadow-blue-600/10 group-hover:scale-105 transition-transform" />
                   <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full"></div>
                </div>
             </div>
          </div>
        </header>

        {/* Page Content Container */}
        <div className="min-h-[calc(100vh-80px)]">
           {children}
        </div>
      </main>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        
        <Route path="/" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/leads" element={<ProtectedRoute><LeadsPage /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
        <Route path="/clients" element={<ProtectedRoute><ClientsPage /></ProtectedRoute>} />
        <Route path="/campaigns" element={<ProtectedRoute roles={['admin']}><CampaignsPage /></ProtectedRoute>} />
        <Route path="/campaigns/:id" element={<ProtectedRoute roles={['admin']}><CampaignDetailsPage /></ProtectedRoute>} />
        <Route path="/call-center" element={<ProtectedRoute><CallCenterPage /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute roles={['admin']}><SettingsPage /></ProtectedRoute>} />
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
