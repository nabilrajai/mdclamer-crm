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
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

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
  const [offersStats, setOffersStats] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [timeframe, setTimeframe] = React.useState<'today' | 'week' | 'month'>('today');
  const [selectedCampaign, setSelectedCampaign] = React.useState<string>('all');
  const [selectedOffer, setSelectedOffer] = React.useState<string>('all');

  // Reset offer when campaign changes
  React.useEffect(() => {
    setSelectedOffer('all');
  }, [selectedCampaign]);

  React.useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        let params: any = { 
          campaign_id: selectedCampaign !== 'all' ? selectedCampaign : undefined,
          offer_id: selectedOffer !== 'all' ? selectedOffer : undefined
        };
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

        const promises: Promise<any>[] = [
          api.get('/dashboard/kpis', { params }),
          api.get('/campaigns')
        ];

        if (selectedCampaign !== 'all') {
          promises.push(
            api.get(`/campaigns/${selectedCampaign}/offers/stats`, { params })
              .catch(err => {
                console.warn("Stats par offre indisponibles (404/Error):", err.message);
                return { data: [] };
              })
          );
        }

        const [kpiRes, campaignsRes, offersRes] = await Promise.all(promises);
        
        setData(kpiRes.data);
        setCampaigns(campaignsRes.data);
        if (offersRes) {
          setOffersStats(offersRes.data);
        } else {
          setOffersStats([]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [timeframe, selectedCampaign, selectedOffer]);

  const exportToExcel = () => {
    if (!offersStats.length) return alert('Aucune donnée à exporter');
    const ws = XLSX.utils.json_to_sheet(offersStats.map(o => ({
      'Offre': o.name,
      'Leads': o.leads_count,
      'Dépenses (DH)': o.spend,
      'CA (DH)': o.revenue,
      'Profit (DH)': o.revenue - o.spend,
      'CPL': o.leads_count > 0 ? (o.spend / o.leads_count).toFixed(2) : 0,
      'ROAS': o.spend > 0 ? (o.revenue / o.spend).toFixed(2) : 0
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Stats Offres");
    XLSX.writeFile(wb, `stats_offres_${new Date().getTime()}.xlsx`);
  };

  const exportToPDF = () => {
    if (!offersStats.length) return alert('Aucune donnée à exporter');
    const doc = new jsPDF() as any;
    doc.text(`Rapport Performance Offres - ${selectedCampaign}`, 20, 10);
    
    const tableData = offersStats.map(o => [
      o.name,
      o.leads_count,
      o.spend + ' DH',
      o.revenue + ' DH',
      (o.revenue - o.spend) + ' DH',
      o.spend > 0 ? (o.revenue / o.spend).toFixed(2) + 'x' : '0x'
    ]);

    doc.autoTable({
      head: [['Offre', 'Leads', 'Dépenses', 'Revenu', 'Profit', 'ROAS']],
      body: tableData,
      startY: 20,
    });

    doc.save(`rapport_offres_${new Date().getTime()}.pdf`);
  };

  if (loading && !data) return <div className="p-10 animate-pulse text-slate-400 font-bold uppercase tracking-widest text-xs">Initialisation du système...</div>;

  // No need for manual local calculations anymore as the API provides them
  const profitValue = data?.profit || (data?.total_revenue || 0) - (data?.total_ads_spend || 0);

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

          {selectedCampaign !== 'all' && (
            <div className="flex flex-col gap-2">
              <span className="micro-label ml-2">Offre</span>
              <select 
                value={selectedOffer}
                onChange={(e) => setSelectedOffer(e.target.value)}
                className="bg-white border border-slate-100 rounded-xl px-4 py-2 text-xs font-black uppercase tracking-widest outline-none focus:border-blue-600 transition-all text-navy"
              >
                <option value="all">Toutes les Offres</option>
                {offersStats.map(o => <option key={o.id || o.name} value={o.id}>{o.name}</option>)}
              </select>
            </div>
          )}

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

      {/* Primary KPI Grid - 4 per row on large screens */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <KpiCard title="Chiffre d'Affaires" value={(data?.total_revenue || 0).toLocaleString()} prefix="DH " icon="ti-currency-dollar" color="bg-blue-600 text-white" />
        <KpiCard title="Profit Net" value={(profitValue || 0).toLocaleString()} prefix="DH " icon="ti-clover" color="bg-emerald-600 text-white" />
        <KpiCard title="Volume Leads" value={data?.total_leads || data?.total_orders || 0} icon="ti-users-group" color="bg-slate-900 text-white" />
        <KpiCard title="Budget Dépensé" value={(data?.total_ads_spend || 0).toLocaleString()} prefix="DH " icon="ti-speakerphone" color="bg-rose-500 text-white" />
        
        <KpiCard title="CPL (Coût Lead)" value={data?.cost_per_lead || 0} prefix="DH " icon="ti-target" color="bg-amber-500 text-white" />
        <KpiCard title="CPO (Coût Vente)" value={data?.cost_per_order || 0} prefix="DH " icon="ti-shopping-cart" color="bg-orange-600 text-white" />
        <KpiCard title="ROI Global" value={data?.roi || 0} suffix="%" icon="ti-trending-up" color="bg-indigo-600 text-white" />
        <KpiCard title="Taux Conv." value={data?.conversion_rate || 0} suffix="%" icon="ti-chart-pie" color="bg-fuchsia-600 text-white" />
      </div>

      {selectedCampaign !== 'all' && (
        <div className="glass-card overflow-hidden">
          <div className="p-8 border-b border-slate-50 flex items-center justify-between">
            <h3 className="text-xl font-black text-navy tracking-tight flex items-center gap-3">
              <i className="ti ti-chart-bar text-amber-500"></i> Performance par Offre
            </h3>
            <div className="flex items-center gap-4">
              <button 
                onClick={exportToExcel}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-600 hover:text-white transition-all shadow-sm"
              >
                <i className="ti ti-file-spreadsheet"></i> Excel
              </button>
              <button 
                onClick={exportToPDF}
                className="flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-600 hover:text-white transition-all shadow-sm"
              >
                <i className="ti ti-file-description"></i> PDF
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-8 py-5 micro-label">Offre</th>
                  <th className="px-8 py-5 micro-label text-center">Leads</th>
                  <th className="px-8 py-5 micro-label text-center">Dépenses</th>
                  <th className="px-8 py-5 micro-label text-center">CA Brut</th>
                  <th className="px-8 py-5 micro-label text-center">CPL</th>
                  <th className="px-8 py-5 micro-label text-center">Profit</th>
                  <th className="px-8 py-5 micro-label text-center">ROAS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {offersStats.length > 0 ? offersStats.map((offer, idx) => {
                  const profit = offer.revenue - offer.spend;
                  const cpl = offer.leads_count > 0 ? (offer.spend / offer.leads_count).toFixed(2) : 0;
                  const roas = offer.spend > 0 ? (offer.revenue / offer.spend).toFixed(1) : 0;
                  
                  return (
                    <tr key={idx} className="hover:bg-slate-50/50 transition-all">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 font-black">
                            {offer.name.substring(0, 2).toUpperCase()}
                          </div>
                          <span className="font-bold text-navy">{offer.name}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-center font-black text-slate-600">{offer.leads_count}</td>
                      <td className="px-8 py-6 text-center font-bold text-rose-500">{offer.spend.toLocaleString()} DH</td>
                      <td className="px-8 py-6 text-center font-bold text-blue-600">{offer.revenue.toLocaleString()} DH</td>
                      <td className="px-8 py-6 text-center">
                        <span className="px-3 py-1 rounded-lg bg-amber-50 text-amber-600 font-bold text-xs">{cpl} DH</span>
                      </td>
                      <td className={clsx(
                        "px-8 py-6 text-center font-bold",
                        profit >= 0 ? "text-emerald-500" : "text-rose-500"
                      )}>
                        {profit.toLocaleString()} DH
                      </td>
                      <td className="px-8 py-6 text-center">
                        <span className={clsx(
                          "px-3 py-1 rounded-lg font-black text-[10px] uppercase",
                          parseFloat(roas as string) > 2 ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"
                        )}>
                          {roas}x
                        </span>
                      </td>
                    </tr>
                  );
                }) : (
                  <tr>
                    <td colSpan={7} className="px-8 py-20 text-center text-slate-400 font-bold italic">
                      Aucune donnée d'offre disponible pour cette campagne
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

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
              <AreaChart data={data && data.leads_over_time ? data.leads_over_time : []}>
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

        {/* Status Distribution Pie Chart */}
        <div className="glass-card p-6 md:p-10 h-[400px] md:h-[500px] flex flex-col">
          <h3 className="text-lg md:text-xl font-black text-navy tracking-tight mb-8">Distribution des Status</h3>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data && data.status_distribution ? data.status_distribution : []}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {(data?.status_distribution || []).map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'][index % 5]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{borderRadius: '15px', border: 'none', boxShadow: '0 10px 20px -5px rgb(0 0 0 / 0.1)'}}
                />
                <Legend layout="vertical" align="right" verticalAlign="middle" iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 md:gap-10">
        {/* Campaign Performance Comparison */}
        <div className="xl:col-span-1 glass-card p-6 md:p-10 h-[400px] md:h-[500px] flex flex-col">
          <h3 className="text-lg md:text-xl font-black text-navy tracking-tight mb-6 md:mb-8">Performance par Campagne</h3>
          <div className="space-y-4 md:space-y-6 flex-1 overflow-y-auto custom-scrollbar pr-2">
             {data && data.campaigns_comparison && data.campaigns_comparison.map((item: any, i: number) => (
                <div key={i} className="p-4 md:p-5 rounded-3xl bg-slate-50 border border-slate-100 group transition-all hover:bg-white hover:shadow-xl hover:shadow-slate-200/50">
                   <div className="flex justify-between items-start mb-4">
                      <h4 className="font-bold text-navy truncate mr-2">{item.name}</h4>
                      <span className="bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-lg text-[9px] font-black uppercase whitespace-nowrap">ROAS {item.revenue > 0 && item.spend > 0 ? (item.revenue / item.spend).toFixed(1) : 0}x</span>
                   </div>
                   <div className="flex items-center gap-4">
                      <div className="flex-1 space-y-1">
                         <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: item.spend > 0 ? `${Math.min((item.revenue / (item.spend * 5)) * 100, 100)}%` : '0%' }}
                              className="h-full bg-blue-600 rounded-full"
                            />
                         </div>
                         <div className="flex justify-between items-center text-[9px] font-black text-slate-400 uppercase tracking-widest">
                            <span>Dépense: {item.spend} DH</span>
                            <span className="text-navy">Revenu: {item.revenue} DH</span>
                         </div>
                      </div>
                   </div>
                </div>
             ))}
             {(!data.campaigns_comparison || data.campaigns_comparison.length === 0) && (
               <div className="h-full flex items-center justify-center text-slate-400 font-bold italic text-sm">
                 Aucune donnée comparative par campagne
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
