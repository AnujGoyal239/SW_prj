'use client';

import { useState, useEffect } from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area
} from 'recharts';
import {
    Users,
    CheckCircle,
    Clock,
    TrendingUp,
    AlertCircle,
    Activity,
    ArrowUpRight,
    ArrowDownRight
} from 'lucide-react';
import { motion } from 'framer-motion';

interface OverviewStat {
    name: string;
    value: number;
    trend: string;
    color: string;
}

interface DeptStat {
    id: string;
    name: string;
    total: number;
    waitTime: number;
    load: number;
}

interface Traffic {
    hour: string;
    tokens: number;
}

export default function AdminDashboard() {
    const [stats, setStats] = useState<{
        overview: OverviewStat[];
        departmentStats: DeptStat[];
        hourlyTraffic: Traffic[];
    } | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchStats() {
            try {
                const res = await fetch('/api/analytics/dashboard');
                if (res.ok) {
                    const data = await res.json();
                    setStats(data);
                }
            } catch (err) {
                console.error('Failed to fetch dashboard stats:', err);
            } finally {
                setLoading(false);
            }
        }
        fetchStats();
    }, []);

    if (loading || !stats) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Title & Actions */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">Overview</h1>
                    <p className="text-gray-500 font-medium">Real-time pulses from the hospital network.</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-all">
                        Download Report
                    </button>
                    <button className="px-4 py-2 bg-primary-600 text-white rounded-xl text-sm font-bold hover:bg-primary-700 shadow-lg shadow-primary-200 transition-all">
                        Refresh Data
                    </button>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.overview.map((stat, i) => (
                    <motion.div
                        key={stat.name}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 group"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className={`p-3 rounded-2xl ${stat.color === 'primary' ? 'bg-primary-50 text-primary-600' :
                                    stat.color === 'success' ? 'bg-success-50 text-success-600' :
                                        stat.color === 'amber' ? 'bg-amber-50 text-amber-600' :
                                            'bg-slate-50 text-slate-600'
                                }`}>
                                {stat.name === 'Total Tokens' && <Activity className="w-5 h-5" />}
                                {stat.name === 'Served Patients' && <CheckCircle className="w-5 h-5" />}
                                {stat.name === 'Active Depts' && <TrendingUp className="w-5 h-5" />}
                                {stat.name === 'Staff Online' && <Users className="w-5 h-5" />}
                            </div>
                            <span className={`flex items-center gap-0.5 text-xs font-black px-2 py-1 rounded-full ${stat.trend.startsWith('+') ? 'bg-success-50 text-success-600' : 'bg-gray-50 text-gray-500'
                                }`}>
                                {stat.trend.startsWith('+') ? <ArrowUpRight className="w-3 h-3" /> : <TrendingUp className="w-3 h-3" />}
                                {stat.trend}
                            </span>
                        </div>
                        <div>
                            <p className="text-3xl font-black text-gray-900 mb-1">{stat.value}</p>
                            <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">{stat.name}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Chart */}
                <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-lg font-bold text-gray-900">Traffic Analysis</h3>
                        <select className="bg-gray-50 border-none text-xs font-bold text-gray-500 rounded-lg px-3 py-2 cursor-pointer focus:ring-1 focus:ring-primary-500">
                            <option>Today</option>
                            <option>Yesterday</option>
                            <option>Last 7 Days</option>
                        </select>
                    </div>
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={stats.hourlyTraffic}>
                                <defs>
                                    <linearGradient id="colorTokens" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis
                                    dataKey="hour"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                                />
                                <Tooltip
                                    contentStyle={{
                                        borderRadius: '16px',
                                        border: 'none',
                                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'
                                    }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="tokens"
                                    stroke="#0284c7"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorTokens)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Department Health */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Department Load</h3>
                    <div className="space-y-6 flex-1 overflow-y-auto pr-2">
                        {stats.departmentStats.map((dept) => (
                            <div key={dept.id} className="space-y-2">
                                <div className="flex justify-between items-end">
                                    <div>
                                        <p className="text-sm font-bold text-gray-800">{dept.name}</p>
                                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{dept.total} Total Tokens</p>
                                    </div>
                                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${dept.load > 80 ? 'bg-danger-50 text-danger-600' :
                                            dept.load > 50 ? 'bg-warning-50 text-warning-600' :
                                                'bg-success-50 text-success-600'
                                        }`}>
                                        {dept.load > 80 ? 'Heavy' : dept.load > 50 ? 'Moderate' : 'Normal'}
                                    </span>
                                </div>
                                <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${dept.load}%` }}
                                        className={`h-full rounded-full ${dept.load > 80 ? 'bg-danger-500' :
                                                dept.load > 50 ? 'bg-warning-500' :
                                                    'bg-success-500'
                                            }`}
                                    ></motion.div>
                                </div>
                                <div className="flex items-center gap-2 text-[10px] text-gray-400 font-medium">
                                    <Clock className="w-3 h-3" />
                                    Avg wait: {dept.waitTime} mins
                                </div>
                            </div>
                        ))}
                        {stats.departmentStats.length === 0 && (
                            <div className="flex flex-col items-center justify-center h-40 text-center text-gray-400">
                                <AlertCircle className="w-8 h-8 mb-2 opacity-20" />
                                <p className="text-sm font-medium">No active queues today</p>
                            </div>
                        )}
                    </div>

                    <button className="mt-6 w-full py-3 bg-gray-50 text-gray-600 rounded-xl text-sm font-bold hover:bg-gray-100 transition-all">
                        View All Departments
                    </button>
                </div>
            </div>
        </div>
    );
}
