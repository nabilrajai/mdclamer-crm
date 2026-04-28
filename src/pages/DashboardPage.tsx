import React from 'react';
import { 
  Users, 
  ShoppingCart, 
  DollarSign, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2,
  Package,
  Clock
} from 'lucide-react';
import { 
  LineChart, Line, AreaChart, Area, 
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';
import api from '../api/axios';
import { motion } from 'motion/react';
import { clsx } from 'clsx';

const KpiCard = ({ title, value, icon, color, prefix = '', suffix = '' }: any) => (
  <motion.div 
    whileHover={{ y: -5, scale: 1.02 }}
    className="glass-card p-8 flex items-center gap-6 group transition-all"
  >
    <div className={clsx(
      "w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-2xl transition-transform group-hover:rotate-6",
      color
    )}>
      <i className={clsx("ti", icon)}></i>
    </div>
    <div>
      <p className="micro-label mb-1">{title}</p>
      <h3 className="text-3xl font-black tracking-tight">{prefix}{value}{suffix}</h3>
    </div>
  </motion.div>
);

const DashboardPage = () => {
  const [data, setData] = React.useState<any>(null);
  const [campaigns, setCampaigns] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [timeframe, setTimeframe] = React.useState<'today' | 'week' | 'month'>('today');
  const [selectedCampaign, setSelectedCampaign] = React.useState<string>('all');

  React.useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        let params: any = { campaign_id: selectedCampaign !== 'all' ? selectedCampaign : undefined };
        const today = new Date().toISOString().split('T')[0];
        
        if (timeframe === 'today') {
          params.date_from = today;
          params.date_to = today;
        } else if (timeframe === 'week') {
          const lastWeek = new Date();
          lastWeek.setDate(lastWeek.getDate() - 7);
          params.date_from = lastWeek.toISOString().split('T')[0];
        } else if (timeframe === 'month') {
          const lastMonth = new Date();
          lastMonth.setMonth(lastMonth.getMonth() - 1);
          params.date_from = lastMonth.toISOString().split('T')[0];
        }

        const [kpiRes, campaignsRes] = await Promise.all([
          api.get('/dashboard/kpis', { params }),
          api.get('/campaigns')
        ]);
        
        setData(kpiRes.data);
        setCampaigns(campaignsRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [timeframe, selectedCampaign]);

  if (loading && !data) return <div className="p-10 animate-pulse text-slate-400 font-bold uppercase tracking-widest text-xs">Initialisation du système...</div>;

  const netProfit = (data?.total_revenue || 0) - (data?.total_ads_spend || 0);
  const cpl = (data?.total_orders || 0) > 0 ? (data.total_ads_spend / data.total_orders).toFixed(2) : 0;

  return (
    <div className="p-4 md:p-10 space-y-6 md:space-y-10 max-w-[1600px] mx-auto animate-entry">
      {/* Header Area */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-black text-navy tracking-tight">Vue d'ensemble</h1>
          <p className="text-slate-400 font-medium mt-2">Bienvenue sur votre console de pilotage MDCLAMER.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex flex-col gap-2">
            <span className="micro-label ml-2">Campagne</span>
            <select 
              value={selectedCampaign}
              onChange={(e) => setSelectedCampaign(e.target.value)}
              className="bg-white border border-slate-100 rounded-xl px-4 py-2 text-xs font-black uppercase tracking-widest outline-none focus:border-blue-600 transition-all text-navy"
            >
              <option value="all">Toutes les Campagnes</option>
              {campaigns.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div className="flex bg-white p-1.5 rounded-[1.2rem] shadow-sm border border-slate-100">
            {['today', 'week', 'month'].map((t: any) => (
              <button 
                key={t}
                onClick={() => setTimeframe(t)}
                className={clsx(
                  "px-4 md:px-6 py-2 rounded-xl text-[10px] md:text-xs font-black uppercase tracking-wider transition-all",
                  timeframe === t ? "bg-slate-900 text-white shadow-lg" : "text-slate-400 hover:text-navy"
                )}
              >
                {t === 'today' ? "Aujourd'Hui" : t === 'week' ? 'Semaine' : 'Mois'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 md:gap-6">
        <KpiCard title="Chiffre d'Affaires" value={data.total_revenue.toLocaleString()} prefix="DH " icon="ti-currency-dollar" color="bg-blue-600 text-white" />
        <KpiCard title="Profit Net" value={netProfit.toLocaleString()} prefix="DH " icon="ti-clover" color="bg-emerald-600 text-white" />
        <KpiCard title="Volume Leads" value={data.total_orders} icon="ti-users-group" color="bg-slate-900 text-white" />
        <KpiCard title="Budget Dépensé" value={data.total_ads_spend.toLocaleString()} prefix="DH " icon="ti-speakerphone" color="bg-rose-500 text-white" />
        <KpiCard title="CPL Moyen" value={cpl} prefix="DH " icon="ti-target" color="bg-amber-500 text-white" />
        <KpiCard 
          title="ROI Global" 
          value={data.total_ads_spend > 0 ? (((data.total_revenue - data.total_ads_spend) / data.total_ads_spend) * 100).toFixed(0) : 0} 
          suffix="%" 
          icon="ti-trending-up" 
          color="bg-indigo-600 text-white" 
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 md:gap-10">
        {/* Main Chart */}
        <div className="xl:col-span-2 glass-card p-6 md:p-10 h-[400px] md:h-[500px] flex flex-col">
          <div className="flex items-center justify-between mb-8 md:mb-10">
            <h3 className="text-lg md:text-xl font-black text-navy tracking-tight flex items-center gap-3">
              <i className="ti ti-activity text-blue-600"></i> Flux des Leads
            </h3>
          </div>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.leads_over_time}>
                <defs>
                  <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                <Tooltip 
                  contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 20px 40px -10px rgb(0 0 0 / 0.1)', padding: '15px'}}
                />
                <Area type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={4} fillOpacity={1} fill="url(#colorLeads)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Secondary Charts / Lists */}
        <div className="glass-card p-6 md:p-10 h-[400px] md:h-[500px] flex flex-col">
          <h3 className="text-lg md:text-xl font-black text-navy tracking-tight mb-6 md:mb-8">Performance Ads</h3>
          <div className="space-y-4 md:space-y-6 flex-1 overflow-y-auto custom-scrollbar pr-2">
             {data.revenue_vs_spend.map((item: any, i: number) => (
                <div key={i} className="p-4 md:p-5 rounded-3xl bg-slate-50 border border-slate-100 group transition-all hover:bg-white hover:shadow-xl hover:shadow-slate-200/50">
                   <div className="flex justify-between items-start mb-4">
                      <h4 className="font-bold text-navy truncate mr-2">{item.campaign}</h4>
                      <span className="bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-lg text-[9px] font-black uppercase whitespace-nowrap">ROAS {item.revenue > 0 && item.spend > 0 ? (item.revenue / item.spend).toFixed(1) : 0}x</span>
                   </div>
                   <div className="flex items-center gap-4">
                      <div className="flex-1 space-y-1">
                         <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-600 rounded-full" style={{width: '75%'}}></div>
                         </div>
                         <div className="flex justify-between items-center text-[9px] font-black text-slate-400 uppercase tracking-widest">
                            <span>{item.spend} DH</span>
                            <span className="text-navy">{item.revenue} DH</span>
                         </div>
                      </div>
                   </div>
                </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
