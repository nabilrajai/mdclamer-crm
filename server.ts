import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import cors from 'cors';

// Mock Database for the demo (simulating Laravel model behavior)
let db = {
  users: [
    { id: '1', name: 'Admin MDCLAMER', email: 'admin@mdclamer.com', password: 'password', role: 'admin', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin', is_active: true },
    { id: '2', name: 'Agent Nabil', email: 'agent@mdclamer.com', password: 'password', role: 'agent', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Nabil', is_active: true },
  ],
  campaigns: [
    { 
      id: '1', 
      name: 'Campagne Ramadan 2024', 
      company_name: 'MDCLAMER Tech', 
      source: 'meta', 
      objective: 'Ventes', 
      daily_budget: 50, 
      total_budget: 1500,
      is_active: true,
      last_leads_sync_at: new Date().toISOString(),
      last_ads_sync_at: new Date().toISOString()
    }
  ],
  offers: [
    { id: '1', campaign_id: '1', offer_name: 'Pack Pro Machine', sheet_tab_name: 'Feuille1' }
  ],
  leads: [
    { 
      id: '1', 
      campaign_id: '1', 
      offer_id: '1', 
      assigned_to: '2', 
      full_name: 'Ahmed Benali', 
      phone_number: '+213550123456', 
      status: 'nouveau', 
      source: 'meta',
      created_at: new Date().toISOString() 
    },
    { 
      id: '2', 
      campaign_id: '1', 
      offer_id: '1', 
      assigned_to: '2', 
      full_name: 'Karim Brahimi', 
      phone_number: '+213550987654', 
      status: 'confirmé', 
      source: 'meta',
      created_at: new Date().toISOString() 
    }
  ],
  history: [],
  purchases: []
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(cors());

  // --- API ROUTES (Laravel Emulation) ---

  // Auth
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    const user = db.users.find(u => u.email === email && u.password === password);
    if (user) {
      const { password: _, ...userWithoutPassword } = user;
      res.json({ token: 'mock-jwt-token', user: userWithoutPassword });
    } else {
      res.status(401).json({ message: 'Identifiants invalides' });
    }
  });

  app.get('/api/auth/me', (req, res) => {
    res.json(db.users[0]);
  });

  // Campaigns
  app.get('/api/campaigns', (req, res) => res.json(db.campaigns));
  
  // Leads
  app.get('/api/leads', (req, res) => {
    const { assigned_to, campaign_id } = req.query;
    let filtered = db.leads;
    if (assigned_to) filtered = filtered.filter(l => l.assigned_to === assigned_to);
    if (campaign_id) filtered = filtered.filter(l => l.campaign_id === campaign_id);
    res.json(filtered);
  });

  app.patch('/api/leads/:id/status', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const lead = db.leads.find(l => l.id === id);
    if (lead) {
      const oldStatus = lead.status;
      lead.status = status;
      db.history.push({ 
        lead_id: id, 
        old_status: oldStatus, 
        new_status: status, 
        date: new Date().toISOString() 
      });
      res.json(lead);
    } else {
      res.status(404).json({ message: 'Lead non trouvé' });
    }
  });

  // Dashboard KPIs
  app.get('/api/dashboard/kpis', (req, res) => {
    res.json({
      total_ads_spend: 1250,
      total_orders: db.leads.filter(l => ['confirmé', 'livraison', 'client'].includes(l.status)).length,
      orders_today: 5,
      total_revenue: 450000,
      total_cost: 1250 + 450,
      profit: 450000 - (1250 + 450),
      total_returned: 2,
      total_exceptions: 4,
      confirmation_rate: 65.5,
      delivery_rate: 82.0,
      roi: 350,
      cost_per_order: 15.5,
      average_order_value: 8500,
      new_customers: 12,
      leads_over_time: [
        { date: '2024-04-21', count: 12 },
        { date: '2024-04-22', count: 18 },
        { date: '2024-04-23', count: 15 },
        { date: '2024-04-24', count: 25 },
        { date: '2024-04-25', count: 20 },
        { date: '2024-04-26', count: 32 },
        { date: '2024-04-27', count: 28 },
      ],
      orders_per_campaign: [
        { name: 'Ramadan 2024', orders: 45 },
        { name: 'Soldes Eté', orders: 12 },
      ],
      status_distribution: [
        { name: 'Nouveau', value: 30 },
        { name: 'Confirmé', value: 45 },
        { name: 'Injoignable', value: 15 },
        { name: 'Annulé', value: 10 },
      ],
      revenue_vs_spend: [
         { name: 'Ramadan 2024', revenue: 15000, spend: 3000 },
         { name: 'Soldes Eté', revenue: 5000, spend: 1200 },
      ]
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
