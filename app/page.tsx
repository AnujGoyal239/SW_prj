'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users,
    Clock,
    Activity,
    ShieldCheck,
    ArrowRight,
    Sparkles,
    Smartphone,
    Stethoscope,
    ChevronRight,
    Search,
    UserPlus,
    CheckCircle2,
    Calendar,
    LayoutDashboard,
    ArrowUpRight,
    AlertTriangle,
    RefreshCw,
    Database
} from 'lucide-react';
import Toast, { ToastType } from '@/components/ui/Toast';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import EmptyState from '@/components/ui/EmptyState';

interface Department {
    id: string;
    name: string;
    code: string;
    description: string;
}

interface TokenResult {
    token_number: string;
    queue_position: number;
    estimated_wait_minutes: number;
    department_name: string;
}

export default function HomePage() {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [loading, setLoading] = useState(false);
    const [departmentsLoading, setDepartmentsLoading] = useState(true);
    const [departmentsError, setDepartmentsError] = useState('');
    const [tokenResult, setTokenResult] = useState<TokenResult | null>(null);
    const [error, setError] = useState('');
    const [activeSection, setActiveSection] = useState<'checkin' | 'features'>('checkin');
    const [toast, setToast] = useState<{ message: string; type: ToastType; visible: boolean }>({
        message: '',
        type: 'info',
        visible: false
    });

    const [formData, setFormData] = useState({
        patient_name: '',
        patient_phone: '',
        patient_age: '',
        visit_reason: '',
        department_id: '',
    });

    useEffect(() => {
        fetchDepartments();
    }, []);

    const showToast = (message: string, type: ToastType) => {
        setToast({ message, type, visible: true });
    };

    const fetchDepartments = async () => {
        setDepartmentsLoading(true);
        setDepartmentsError('');
        try {
            const res = await fetch('/api/departments');
            const data = await res.json();
            if (data.success) {
                setDepartments(data.departments || []);
                if (data.departments?.length === 0) {
                    setDepartmentsError('No departments available. Please contact administrator.');
                }
            } else {
                setDepartmentsError(data.error || 'Failed to load departments');
            }
        } catch (err) {
            console.error('Failed to fetch departments:', err);
            setDepartmentsError('Unable to connect to server. Please check your connection.');
        } finally {
            setDepartmentsLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        // Validation
        if (!formData.patient_name.trim()) {
            setError('Please enter patient name');
            setLoading(false);
            return;
        }
        if (formData.patient_phone.length !== 10) {
            setError('Please enter a valid 10-digit phone number');
            setLoading(false);
            return;
        }
        if (!formData.department_id) {
            setError('Please select a department');
            setLoading(false);
            return;
        }

        try {
            const res = await fetch('/api/tokens/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const data = await res.json();

            if (data.success) {
                setTokenResult({
                    token_number: data.token.token_number,
                    queue_position: data.queue_position,
                    estimated_wait_minutes: data.estimated_wait_minutes,
                    department_name: data.token.department_name
                });
                setFormData({
                    patient_name: '',
                    patient_phone: '',
                    patient_age: '',
                    visit_reason: '',
                    department_id: '',
                });
                showToast('Token generated successfully! SMS sent to your phone.', 'success');
            } else {
                setError(data.error || 'Failed to generate token');
                showToast(data.error || 'Failed to generate token', 'error');
            }
        } catch (err) {
            setError('Failed to connect to server. Please try again.');
            showToast('Connection error. Please check your internet.', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 selection:bg-primary-500/30">
            {/* Toast Notification */}
            <Toast
                message={toast.message}
                type={toast.type}
                isVisible={toast.visible}
                onClose={() => setToast({ ...toast, visible: false })}
            />

            {/* Ambient Background Elements */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-600/10 rounded-full blur-[120px] animate-pulse"></div>
                <div className="absolute bottom-[20%] right-[-5%] w-[30%] h-[30%] bg-emerald-500/10 rounded-full blur-[100px]"></div>
                <div className="absolute top-[40%] right-[10%] w-[15%] h-[15%] bg-blue-500/10 rounded-full blur-[80px]"></div>
            </div>

            {/* Navigation */}
            <nav className="relative z-50 border-b border-white/5 bg-slate-950/50 backdrop-blur-xl">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-primary-500/20">
                            M
                        </div>
                        <div>
                            <span className="text-xl font-black text-white tracking-tight">MediQueue</span>
                            <div className="flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">Operational</span>
                            </div>
                        </div>
                    </div>

                    <div className="hidden md:flex items-center gap-8 text-sm font-bold text-slate-400 uppercase tracking-widest">
                        <Link href="/status" className="hover:text-white transition-colors">Track Status</Link>
                        <Link href="/display" className="hover:text-white transition-colors">Live Display</Link>
                        <div className="h-4 w-px bg-white/10 mx-2"></div>
                        <Link href="/admin" className="px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-white transition-all">Admin</Link>
                        <Link href="/staff/login" className="px-6 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-full shadow-lg shadow-primary-500/20 transition-all">Staff Login</Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <main className="relative z-10 max-w-7xl mx-auto px-6 pt-12 pb-24 lg:pt-20">
                <div className="grid lg:grid-cols-12 gap-16 items-start">

                    {/* Hero Text Content */}
                    <div className="lg:col-span-6 space-y-10">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-6"
                        >
                            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500/10 border border-primary-500/20 rounded-full text-primary-400 text-xs font-black uppercase tracking-widest">
                                <Sparkles className="w-4 h-4" />
                                Next-Gen Healthcare Access
                            </div>
                            <h1 className="text-6xl lg:text-8xl font-black text-white tracking-tight leading-[0.9]">
                                Smart <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-emerald-400">Queueing</span> System.
                            </h1>
                            <p className="text-xl text-slate-400 font-medium leading-relaxed max-w-lg">
                                Skip the waiting room frustration. Join the queue digitally from your home and get real-time SMS alerts when your turn approaches.
                            </p>
                        </motion.div>

                        {/* Quick Stats */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className="grid grid-cols-3 gap-6 py-8 border-y border-white/5"
                        >
                            <div>
                                <p className="text-3xl font-black text-white">100%</p>
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Contactless</p>
                            </div>
                            <div>
                                <p className="text-3xl font-black text-primary-400">0.0s</p>
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Sync Latency</p>
                            </div>
                            <div>
                                <p className="text-3xl font-black text-emerald-400">Realtime</p>
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">SMS Alerts</p>
                            </div>
                        </motion.div>

                        {/* Feature Cards Grid */}
                        <div className="grid grid-cols-2 gap-4">
                            {[
                                { icon: UserPlus, title: "Self Check-in", desc: "Digital token in 30s" },
                                { icon: Clock, title: "Wait Predictor", desc: "AI-powered timing" },
                                { icon: Smartphone, title: "SMS Updates", desc: "Never miss your turn" },
                                { icon: ShieldCheck, title: "Secure Data", desc: "HIPAA aligned core" }
                            ].map((feature, i) => (
                                <motion.div
                                    key={i}
                                    whileHover={{ y: -5 }}
                                    className="p-6 bg-white/5 border border-white/5 rounded-[2rem] group cursor-default"
                                >
                                    <feature.icon className="w-6 h-6 text-primary-400 mb-4 group-hover:scale-110 transition-transform" />
                                    <h3 className="text-white font-bold mb-1">{feature.title}</h3>
                                    <p className="text-xs text-slate-500 font-medium">{feature.desc}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    {/* Interaction Side: Form or Result */}
                    <div className="lg:col-span-6 sticky top-32">
                        <AnimatePresence mode="wait">
                            {tokenResult ? (
                                <motion.div
                                    key="result"
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 1.1, opacity: 0 }}
                                    className="p-1 max-w-md mx-auto"
                                >
                                    <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-[3rem] p-10 text-white shadow-2xl shadow-primary-900/40 relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32"></div>

                                        <div className="relative z-10 text-center space-y-8">
                                            <div>
                                                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-bounce">
                                                    <CheckCircle2 className="w-8 h-8 text-white" />
                                                </div>
                                                <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60">Verified Admission</p>
                                                <h2 className="text-2xl font-black mt-2">Registration Success</h2>
                                            </div>

                                            <div className="py-10 bg-black/20 rounded-[2.5rem] border border-white/10 backdrop-blur-md">
                                                <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60 mb-2">Queue Token Number</p>
                                                <p className="text-7xl font-black tracking-tighter drop-shadow-xl">{tokenResult.token_number}</p>
                                                <p className="mt-4 font-bold text-primary-200 uppercase tracking-widest text-xs">{tokenResult.department_name}</p>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="p-5 bg-white/10 rounded-3xl">
                                                    <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Queue Pos</p>
                                                    <p className="text-2xl font-black mt-1">#{tokenResult.queue_position}</p>
                                                </div>
                                                <div className="p-5 bg-white/10 rounded-3xl">
                                                    <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Est. Wait</p>
                                                    <p className="text-2xl font-black mt-1">{tokenResult.estimated_wait_minutes}m</p>
                                                </div>
                                            </div>

                                            <button
                                                onClick={() => setTokenResult(null)}
                                                className="w-full py-5 bg-white text-primary-900 rounded-3xl font-black uppercase tracking-widest text-xs hover:bg-slate-50 transition-all active:scale-95 flex items-center justify-center gap-2 shadow-xl"
                                            >
                                                Download E-Slip
                                                <ArrowUpRight className="w-4 h-4" />
                                            </button>

                                            <p className="text-[10px] font-bold opacity-60">A confirmation SMS has been sent to your mobile device.</p>
                                        </div>
                                    </div>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="form"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="bg-white/[0.03] border border-white/10 backdrop-blur-2xl rounded-[3rem] p-10 lg:p-12 shadow-2xl relative overflow-hidden"
                                >
                                    <div className="flex justify-between items-start mb-10">
                                        <div>
                                            <h2 className="text-3xl font-black text-white">Digital Check-in</h2>
                                            <p className="text-slate-500 font-medium mt-1">Get your instant hospital token</p>
                                        </div>
                                        <div className="w-12 h-12 bg-primary-500/20 border border-primary-500/20 rounded-2xl flex items-center justify-center">
                                            <Activity className="w-6 h-6 text-primary-400" />
                                        </div>
                                    </div>

                                    {error && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            className="bg-red-500/10 border border-red-500/20 text-red-500 px-5 py-3 rounded-2xl text-xs font-bold mb-6 flex items-center gap-2"
                                        >
                                            <ShieldCheck className="w-4 h-4" />
                                            {error}
                                        </motion.div>
                                    )}

                                    <form onSubmit={handleSubmit} className="space-y-6">
                                        <div className="grid sm:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Patient Name</label>
                                                <input
                                                    type="text"
                                                    className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-white focus:outline-none focus:border-primary-500/50 transition-all placeholder:text-slate-700"
                                                    value={formData.patient_name}
                                                    onChange={(e) => setFormData({ ...formData, patient_name: e.target.value })}
                                                    required
                                                    placeholder="e.g. John Doe"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Mobile Access</label>
                                                <input
                                                    type="tel"
                                                    className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-white focus:outline-none focus:border-primary-500/50 transition-all placeholder:text-slate-700"
                                                    value={formData.patient_phone}
                                                    onChange={(e) => setFormData({ ...formData, patient_phone: e.target.value.replace(/\D/g, '') })}
                                                    required
                                                    maxLength={10}
                                                    placeholder="10-digit number"
                                                />
                                            </div>
                                        </div>

                                        <div className="grid sm:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Age</label>
                                                <input
                                                    type="number"
                                                    className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-white focus:outline-none focus:border-primary-500/50 transition-all placeholder:text-slate-700"
                                                    value={formData.patient_age}
                                                    onChange={(e) => setFormData({ ...formData, patient_age: e.target.value })}
                                                    placeholder="Years"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                                                    Department {departmentsLoading && <span className="text-primary-400">(Loading...)</span>}
                                                </label>
                                                {departmentsError ? (
                                                    <div className="relative">
                                                        <div className="w-full px-5 py-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-sm font-bold flex items-center gap-2">
                                                            <Database className="w-4 h-4" />
                                                            <span className="flex-1">Database Error</span>
                                                            <button
                                                                onClick={fetchDepartments}
                                                                className="p-1 hover:bg-red-500/20 rounded-lg transition-colors"
                                                                title="Retry"
                                                            >
                                                                <RefreshCw className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                        <div className="mt-2 px-3 py-2 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                                                            <p className="text-[10px] text-amber-400 font-bold flex items-center gap-2">
                                                                <AlertTriangle className="w-3 h-3" />
                                                                {departmentsError}
                                                            </p>
                                                            <Link 
                                                                href="/DATABASE_SETUP_GUIDE.md" 
                                                                target="_blank"
                                                                className="text-[10px] text-primary-400 font-bold underline mt-1 inline-block"
                                                            >
                                                                View Setup Guide →
                                                            </Link>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <select
                                                        className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-white focus:outline-none focus:border-primary-500/50 transition-all appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                        value={formData.department_id}
                                                        onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
                                                        required
                                                        disabled={departmentsLoading || departments.length === 0}
                                                    >
                                                        <option value="" className="bg-slate-900">
                                                            {departmentsLoading ? 'Loading departments...' : 'Select department...'}
                                                        </option>
                                                        {departments.map((dept) => (
                                                            <option key={dept.id} value={dept.id} className="bg-slate-900">
                                                                {dept.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                )}
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Clinical Note (Optional)</label>
                                            <textarea
                                                className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-white focus:outline-none focus:border-primary-500/50 transition-all placeholder:text-slate-700 resize-none h-24"
                                                value={formData.visit_reason}
                                                onChange={(e) => setFormData({ ...formData, visit_reason: e.target.value })}
                                                placeholder="Brief description of symptoms..."
                                            />
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={loading || departmentsLoading || departments.length === 0}
                                            className="group w-full py-6 bg-primary-600 hover:bg-primary-500 text-white rounded-3xl font-black text-lg tracking-tight shadow-xl shadow-primary-500/20 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                                        >
                                            {loading ? (
                                                <>
                                                    <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                                                    <span>Generating Token...</span>
                                                </>
                                            ) : (
                                                <>
                                                    Generate Digital Token
                                                    <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                                </>
                                            )}
                                        </button>

                                        <p className="text-center text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                                            By checking in, you agree to receive automated status updates via SMS.
                                        </p>
                                    </form>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Integration Preview */}
                <div className="mt-40 space-y-20">
                    <div className="text-center space-y-4">
                        <h2 className="text-4xl lg:text-5xl font-black text-white px-6">Built for Modern Healthcare</h2>
                        <p className="text-slate-500 font-bold uppercase tracking-[0.4em] text-xs">Seamless experience across roles</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            {
                                icon: LayoutDashboard,
                                title: "Digital Kiosk",
                                desc: "High-visibility display for waiting areas. Real-time patient summoning with auditory cues.",
                                link: "/display",
                                color: "primary"
                            },
                            {
                                icon: Stethoscope,
                                title: "Staff Terminal",
                                desc: "One-click patient summoning, queue priority management, and clinical note access.",
                                link: "/staff/dashboard",
                                color: "emerald"
                            },
                            {
                                icon: Activity,
                                title: "Admin Insights",
                                desc: "Hospital-wide traffic analytics, workforce optimization, and data-driven decision making.",
                                link: "/admin",
                                color: "blue"
                            }
                        ].map((portal, i) => (
                            <Link key={i} href={portal.link} className="block group">
                                <motion.div
                                    whileHover={{ y: -10 }}
                                    className="h-full p-10 bg-white/5 border border-white/5 rounded-[3rem] group-hover:bg-white/10 transition-all border-white/10 group-hover:border-primary-500/50"
                                >
                                    <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center mb-8 border border-white/10">
                                        <portal.icon className="w-8 h-8 text-primary-400" />
                                    </div>
                                    <h3 className="text-2xl font-black text-white mb-4 flex items-center gap-2">
                                        {portal.title}
                                        <ArrowRight className="w-5 h-5 opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                                    </h3>
                                    <p className="text-slate-400 font-medium leading-relaxed">
                                        {portal.desc}
                                    </p>
                                </motion.div>
                            </Link>
                        ))}
                    </div>
                </div>
            </main>

            {/* Premium Footer */}
            <footer className="relative z-10 border-t border-white/5 bg-slate-950 px-6 py-20">
                <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-12 items-start">
                    <div className="col-span-2 space-y-6">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-white font-black text-xl">M</div>
                            <span className="text-xl font-black text-white">MediQueue</span>
                        </div>
                        <p className="text-slate-500 max-w-sm font-medium leading-relaxed">
                            Revolutionizing outpatient access in Tier-2 and Tier-3 cities through smart, efficient queue management technology.
                        </p>
                    </div>

                    <div className="space-y-4">
                        <h4 className="text-[10px] font-black text-white uppercase tracking-[0.3em]">Quick Portals</h4>
                        <div className="flex flex-col gap-3 text-sm font-bold text-slate-500 uppercase tracking-widest">
                            <Link href="/status" className="hover:text-primary-400 transition-colors">Queue Status</Link>
                            <Link href="/display" className="hover:text-primary-400 transition-colors">Public Display</Link>
                            <Link href="/admin" className="hover:text-primary-400 transition-colors">Hospital Admin</Link>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h4 className="text-[10px] font-black text-white uppercase tracking-[0.3em]">Legal & Core</h4>
                        <div className="flex flex-col gap-3 text-sm font-bold text-slate-500 uppercase tracking-widest">
                            <span>Privacy Policy</span>
                            <span>Security Desk</span>
                            <span>HIPAA Compliance</span>
                        </div>
                    </div>
                </div>

                <div className="max-w-7xl mx-auto mt-20 pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
                    <p className="text-slate-600 text-[10px] font-black uppercase tracking-[0.2em]">© 2026 MediQueue Systems. All Rights Reserved.</p>
                    <div className="flex gap-4">
                        <div className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-500 text-[10px] font-black uppercase tracking-widest">System Online</div>
                        <div className="px-4 py-2 bg-primary-500/10 border border-primary-500/20 rounded-full text-primary-400 text-[10px] font-black uppercase tracking-widest">v2.4.0-Stable</div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
