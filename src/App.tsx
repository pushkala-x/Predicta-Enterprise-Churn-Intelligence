import React, { useState, useEffect } from 'react';
import { 
  Users, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle2, 
  Search, 
  Filter, 
  ExternalLink,
  ChevronRight,
  BrainCircuit,
  Loader2,
  PhoneCall,
  Mail,
  Zap
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { GoogleGenAI } from "@google/genai";

interface Customer {
  id: string;
  name: string;
  tenure: number;
  monthlyUsage: number;
  supportTickets: number;
  billingAmount: number;
  lastLoginDaysAgo: number;
  plan: "Basic" | "Pro" | "Enterprise";
  churnProb: number;
  riskSegment: "Low" | "Medium" | "High";
  factors: string[];
}

export default function App() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [explaining, setExplaining] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Initialize Gemini
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/customers');
      const data = await res.json();
      setCustomers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const explainRisk = async (customer: Customer) => {
    setExplaining(true);
    setAiInsight(null);
    try {
      const prompt = `You are a Customer Success Manager. Analyze this customer data for a SaaS company and provide 3 short, actionable retention steps. 
      Customer: ${customer.name}, Tenure: ${customer.tenure} months, Churn Risk: ${customer.riskSegment}, Issue Factors: ${customer.factors.join(", ")}. 
      Format the response as a clearly formatted bulleted list with bold headers.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      setAiInsight(response.text || "No insights generated.");
    } catch (err) {
      console.error(err);
      setAiInsight("Unable to reach AI service. Please ensure GEMINI_API_KEY is configured in Secrets.");
    } finally {
      setExplaining(false);
    }
  };

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    total: customers.length,
    highRisk: customers.filter(c => c.riskSegment === 'High').length,
    avgProb: (customers.reduce((acc, c) => acc + c.churnProb, 0) / customers.length).toFixed(2),
    recurringRev: customers.reduce((acc, c) => acc + c.billingAmount, 0).toLocaleString()
  };

  const chartData = [
    { name: 'Low', value: customers.filter(c => c.riskSegment === 'Low').length },
    { name: 'Med', value: customers.filter(c => c.riskSegment === 'Medium').length },
    { name: 'High', value: customers.filter(c => c.riskSegment === 'High').length },
  ];

  const COLORS = ['#10b981', '#f59e0b', '#ef4444'];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Sidebar / Nav */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="bg-indigo-600 p-2 rounded-lg">
                <Zap className="text-white w-5 h-5" />
              </div>
              <span className="font-bold text-xl tracking-tight">PREDICTA<span className="text-indigo-600">.AI</span></span>
            </div>
            <div className="flex items-center gap-4">
               <button 
                onClick={fetchCustomers}
                className="text-sm font-medium text-slate-500 hover:text-slate-900 flex items-center gap-2"
               >
                 Refresh Data
               </button>
               <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center font-bold text-xs">JD</div>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <header className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">Retention Dashboard</h1>
          <p className="text-slate-500">Real-time churn monitoring and success-ops intelligence.</p>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon={Users} label="Total Managed" value={stats.total} />
          <StatCard icon={AlertTriangle} label="High Risk Attrition" value={stats.highRisk} color="text-red-600" />
          <StatCard icon={TrendingDown} label="Agg. Churn Probability" value={`${(Number(stats.avgProb) * 100).toFixed(0)}%`} />
          <StatCard icon={CheckCircle2} label="Monthly Revenue (MRR)" value={`$${stats.recurringRev}`} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main List */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h2 className="font-semibold text-slate-800">Customer Watchlist</h2>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Search id or name..." 
                    className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Customer</th>
                      <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Current Plan</th>
                      <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Risk Score</th>
                      <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {loading ? (
                      Array.from({ length: 5 }).map((_, i) => (
                        <tr key={i} className="animate-pulse">
                          <td colSpan={5} className="px-6 py-4"><div className="h-10 bg-slate-100 rounded w-full"></div></td>
                        </tr>
                      ))
                    ) : filteredCustomers.map((c) => (
                      <tr 
                        key={c.id} 
                        className={cn(
                          "hover:bg-slate-50 transition-colors cursor-pointer group",
                          selectedCustomer?.id === c.id && "bg-slate-50"
                        )}
                        onClick={() => {
                          setSelectedCustomer(c);
                          setAiInsight(null);
                        }}
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="w-8 h-8 rounded bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-xs uppercase mr-3">
                              {c.name.split(' ').map(n => n[0]).join('')}
                            </div>
                            <div>
                              <div className="text-sm font-medium text-slate-900 group-hover:text-indigo-600 transition-colors">{c.name}</div>
                              <div className="text-xs text-slate-500">{c.id}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-slate-600">{c.plan}</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                             <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div 
                                  className={cn(
                                    "h-full rounded-full transition-all duration-1000",
                                    c.riskSegment === 'High' ? 'bg-red-500' : c.riskSegment === 'Medium' ? 'bg-amber-500' : 'bg-emerald-500'
                                  )}
                                  style={{ width: `${c.churnProb * 100}%` }}
                                ></div>
                             </div>
                             <span className="text-xs font-mono font-medium">{(c.churnProb * 100).toFixed(0)}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={cn(
                            "px-2 py-1 rounded-full text-[10px] font-bold uppercase",
                            c.riskSegment === 'High' ? 'bg-red-100 text-red-700' : 
                            c.riskSegment === 'Medium' ? 'bg-amber-100 text-amber-700' : 
                            'bg-emerald-100 text-emerald-700'
                          )}>
                            {c.riskSegment} Risk
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 transition-colors ml-auto" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Distribution Graph */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
               <h2 className="font-semibold text-slate-800 mb-6">Cohort Distribution</h2>
               <div className="h-64">
                 <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={chartData}>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                     <XAxis dataKey="name" axisLine={false} tickLine={false} className="text-xs text-slate-400" />
                     <YAxis axisLine={false} tickLine={false} className="text-xs text-slate-400" />
                     <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                        cursor={{ fill: '#f8fafc' }}
                     />
                     <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {chartData.map((_, index) => (
                           <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                     </Bar>
                   </BarChart>
                 </ResponsiveContainer>
               </div>
            </div>
          </div>

          {/* Sidebar Info */}
          <div className="lg:col-span-4">
            <AnimatePresence mode="wait">
              {selectedCustomer ? (
                <motion.div 
                  key={selectedCustomer.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden sticky top-24"
                >
                  <div className="bg-indigo-600 p-6 text-white relative">
                     <div className="absolute top-4 right-4 opacity-10">
                        <Users className="w-24 h-24" />
                     </div>
                     <h3 className="text-lg font-bold">{selectedCustomer.name}</h3>
                     <p className="text-indigo-100 text-sm">{selectedCustomer.id} • {selectedCustomer.plan}</p>
                  </div>

                  <div className="p-6 space-y-6">
                    {/* Metrics Grid */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-slate-50 p-3 rounded-lg">
                        <div className="text-[10px] text-slate-400 uppercase font-bold">Tenure</div>
                        <div className="text-sm font-semibold">{selectedCustomer.tenure} Months</div>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-lg">
                        <div className="text-[10px] text-slate-400 uppercase font-bold">Billing</div>
                        <div className="text-sm font-semibold">${selectedCustomer.billingAmount}/mo</div>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-lg">
                        <div className="text-[10px] text-slate-400 uppercase font-bold">Last Activity</div>
                        <div className="text-sm font-semibold">{selectedCustomer.lastLoginDaysAgo} Days ago</div>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-lg">
                        <div className="text-[10px] text-slate-400 uppercase font-bold">Tickets</div>
                        <div className="text-sm font-semibold">{selectedCustomer.supportTickets} Open</div>
                      </div>
                    </div>

                    {/* AI Interpretation */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                         <h4 className="text-xs font-bold text-slate-400 uppercase flex items-center gap-2">
                           <BrainCircuit className="w-3 h-3 text-indigo-500" />
                           AI Retention Playbook
                         </h4>
                         {!aiInsight && !explaining && (
                            <button 
                              onClick={() => explainRisk(selectedCustomer)}
                              className="text-[10px] font-bold text-indigo-600 hover:underline"
                            >
                              Generate
                            </button>
                         )}
                      </div>

                      {explaining ? (
                        <div className="flex flex-col items-center justify-center py-6 gap-3">
                          <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
                          <p className="text-xs text-slate-500">Synthesizing behavioral data...</p>
                        </div>
                      ) : aiInsight ? (
                        <motion.div 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="bg-indigo-50 p-4 rounded-xl text-xs text-indigo-900 border border-indigo-100 whitespace-pre-wrap leading-relaxed shadow-inner"
                        >
                          {aiInsight}
                        </motion.div>
                      ) : (
                        <div className="text-xs text-slate-500 italic p-4 border border-dashed border-slate-200 rounded-xl text-center">
                          Click 'Generate' to see localized win-back tactics.
                        </div>
                      )}
                    </div>

                    {/* Quick Tactics */}
                    <div className="pt-2 border-t border-slate-100">
                       <h4 className="text-xs font-bold text-slate-400 uppercase mb-4">Immediate Actions</h4>
                       <div className="grid grid-cols-2 gap-2">
                          <ActionButton icon={PhoneCall} label="Schedule Call" />
                          <ActionButton icon={Mail} label="Send Offer" />
                       </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="bg-slate-100 border-2 border-dashed border-slate-200 rounded-xl p-12 text-center h-[500px] flex flex-col items-center justify-center">
                  <div className="bg-white p-4 rounded-full shadow-sm mb-4">
                    <Users className="w-8 h-8 text-slate-300" />
                  </div>
                  <h3 className="text-slate-900 font-bold">Selection Required</h3>
                  <p className="text-slate-500 text-sm max-w-[200px] mx-auto mt-1">Select a customer to view risk decomposition and AI strategy.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color = "text-slate-900" }: { icon: any, label: string, value: string | number, color?: string }) {
  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 bg-slate-50 rounded-lg">
          <Icon className="w-5 h-5 text-slate-400" />
        </div>
      </div>
      <div>
        <div className={cn("text-2xl font-bold font-mono tracking-tighter", color)}>{value}</div>
        <div className="text-xs font-medium text-slate-500 mt-1">{label}</div>
      </div>
    </div>
  );
}

function ActionButton({ icon: Icon, label }: { icon: any, label: string }) {
  return (
    <button className="flex items-center justify-center gap-2 w-full py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors rounded-lg text-xs font-bold text-slate-700">
      <Icon className="w-3 h-3" />
      {label}
    </button>
  );
}
