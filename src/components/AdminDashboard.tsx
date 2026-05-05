import { useState, useEffect } from 'react';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase.ts';
import { Child } from '../types.ts';
import { 
  Users, 
  TrendingUp, 
  AlertTriangle, 
  PieChart as PieChartIcon,
  Activity,
  CalendarCheck
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as ReTooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line
} from 'recharts';
import { motion } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function AdminDashboard() {
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'children'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Child[];
      setChildren(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'children');
    });

    return () => unsubscribe();
  }, []);

  const stats = [
    { label: 'Total Children', value: children.length, color: 'bg-blue-500', icon: Users },
    { label: 'Active', value: children.filter(c => c.status === 'Active').length, color: 'bg-green-500', icon: CalendarCheck },
    { label: 'Follow-ups', value: children.filter(c => c.status === 'Follow-up').length, color: 'bg-amber-500', icon: Activity },
  ];

  const genderData = [
    { name: 'Male', value: children.filter(c => c.gender === 'Male').length },
    { name: 'Female', value: children.filter(c => c.gender === 'Female').length },
    { name: 'Other', value: children.filter(c => c.gender === 'Other').length },
  ];

  const COLORS = ['#3b82f6', '#f472b6', '#94a3b8'];

  const ageData = Array.from({ length: 15 }, (_, i) => ({
    age: i + 1,
    count: children.filter(c => c.age === i + 1).length
  })).filter(d => d.count > 0);

  if (loading) {
    return <div className="h-96 flex items-center justify-center">Loading stats...</div>;
  }

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-50 text-green-600 rounded-full text-[10px] font-bold uppercase tracking-widest mb-3">
            <Activity size={12} /> System Status: Online
          </div>
          <h1 className="text-5xl font-display font-extrabold text-slate-900 mb-1 tracking-tight">Overview</h1>
          <p className="text-slate-500 text-xl font-medium">Real-time health camp insights and population metrics.</p>
        </div>
      </div>

      {/* Stats Grid - Premium Layout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="bg-white p-6 md:p-8 rounded-[2rem] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.03)] border border-slate-100/60 flex items-center justify-between group hover:shadow-2xl hover:shadow-blue-500/5 transition-all relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-slate-50 rounded-bl-[60px] -mr-4 -mt-4 group-hover:bg-blue-50/50 transition-colors" />
            <div className="relative z-10">
              <p className="text-[10px] md:text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-widest">{stat.label}</p>
              <h3 className="text-4xl md:text-5xl font-display font-extrabold text-slate-900 group-hover:scale-105 transition-transform origin-left">{stat.value}</h3>
            </div>
            <div className={cn(stat.color, "w-14 h-14 md:w-16 md:h-16 rounded-2xl text-white flex items-center justify-center shadow-lg shadow-blue-200/50 relative z-10 group-hover:rotate-6 transition-transform")}>
              <stat.icon size={26} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Gender - More polished */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white/80 backdrop-blur-xl p-10 rounded-[2.5rem] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.04)] border border-white/60"
        >
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <PieChartIcon className="text-blue-500" size={18} /> Gender Balance
            </h3>
            <div className="px-3 py-1 bg-slate-100 rounded-lg text-[10px] font-bold text-slate-500 uppercase">Live Distribution</div>
          </div>
          
          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={genderData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={8}
                  dataKey="value"
                  animationBegin={500}
                  animationDuration={1500}
                >
                  {genderData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="rgba(255,255,255,0.2)" strokeWidth={4} />
                  ))}
                </Pie>
                <ReTooltip 
                  contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)', padding: '16px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          <div className="grid grid-cols-3 gap-4 mt-8">
            {genderData.map((d, i) => (
              <div key={d.name} className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-slate-50/50 border border-slate-100">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{d.name}</span>
                <span className="text-xl font-display font-extrabold text-slate-900">{d.value}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Age - Bar chart improvements */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-white/80 backdrop-blur-xl p-10 rounded-[2.5rem] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.04)] border border-white/60"
        >
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <Activity className="text-blue-500" size={18} /> Age Demographics
            </h3>
            <TrendingUp size={18} className="text-green-500" />
          </div>
          
          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ageData}>
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={1}/>
                    <stop offset="100%" stopColor="#2563eb" stopOpacity={0.8}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="10 10" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="age" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 700 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 700 }}
                />
                <ReTooltip 
                  cursor={{ fill: 'rgba(59,130,246,0.05)', radius: 12 }}
                  contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)', padding: '16px' }}
                />
                <Bar 
                  dataKey="count" 
                  fill="url(#barGradient)" 
                  radius={[12, 12, 0, 0]}
                  barSize={40}
                  animationBegin={800}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-8">Population count mapped by individual age years</p>
        </motion.div>
      </div>
    </div>
  );
}
