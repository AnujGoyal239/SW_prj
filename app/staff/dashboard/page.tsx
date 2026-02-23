'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
    Users,
    Plus,
    Search,
    LogOut,
    Bell,
    MoreVertical,
    CheckCircle2,
    ChevronRight,
    AlertCircle,
    Pause,
    Play,
    UserPlus,
    Clock,
    TrendingUp,
    Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Modal from '@/components/ui/Modal';

interface Token {
    id: string;
    tokenNumber: string;
    patientName: string;
    patientAge: number | null;
    patientPhone: string;
    visitReason: string | null;
    status: string;
    isPriority: boolean;
    createdAt: string;
    tokenSequence: number;
}

interface QueueInfo {
    id: string;
    date: string;
    currentTokenNumber: number;
    isPaused: boolean;
    pauseMessage: string | null;
    department: {
        name: string;
        code: string;
        id: string;
    };
}

export default function StaffDashboard() {
    const router = useRouter();
    const [staff, setStaff] = useState<any>(null);
    const [queue, setQueue] = useState<QueueInfo | null>(null);
    const [tokens, setTokens] = useState<Token[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentToken, setCurrentToken] = useState<Token | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    // Controls
    const [actionLoading, setActionLoading] = useState(false);
    const [lastTokenCount, setLastTokenCount] = useState(0);
    const [showNewPatientToast, setShowNewPatientToast] = useState(false);
    const [lastPatientName, setLastPatientName] = useState('');
    const [selectedToken, setSelectedToken] = useState<Token | null>(null);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [isPriorityModalOpen, setIsPriorityModalOpen] = useState(false);
    const [priorityFormData, setPriorityFormData] = useState({
        patient_name: '',
        patient_phone: '',
        patient_age: '',
        visit_reason: ''
    });

    const fetchData = useCallback(async () => {
        try {
            const staffData = localStorage.getItem('staff');
            if (!staffData) {
                router.push('/staff/login');
                return;
            }
            const parsedStaff = JSON.parse(staffData);
            // Compatibility for departmentId vs department_id
            const deptId = parsedStaff.departmentId || parsedStaff.department_id;
            if (deptId && !parsedStaff.departmentId) {
                parsedStaff.departmentId = deptId;
            }
            setStaff(parsedStaff);

            // Fetch current queue for this staff's department - only if assigned
            if (parsedStaff.departmentId) {
                const res = await fetch('/api/queue/current');
                if (res.ok) {
                    const data = await res.json();
                    // Find the queue matching staff's department
                    const myQueue = data.find((q: any) => q.department.id === parsedStaff.departmentId);
                    if (myQueue) {
                        setQueue({
                            id: myQueue.id,
                            date: myQueue.date,
                            currentTokenNumber: myQueue.currentTokenNumber,
                            isPaused: myQueue.isPaused,
                            pauseMessage: myQueue.pauseMessage,
                            department: myQueue.department
                        });

                        if (myQueue.tokens && myQueue.tokens.length > 0) {
                            // The current-queue API returns tokens with status CALLED or SERVING
                            // We show the first one as the active session
                            const activeToken = myQueue.tokens.find((t: any) =>
                                t.status.toUpperCase() === 'CALLED' || t.status.toUpperCase() === 'SERVING'
                            );
                            setCurrentToken(activeToken || null);
                        } else {
                            setCurrentToken(null);
                        }
                    }
                }

                // Fetch all tokens for today in this department
                const tokenRes = await fetch(`/api/tokens/status?type=department&id=${parsedStaff.departmentId}`);
                if (tokenRes.ok) {
                    const tokenData = await tokenRes.json();
                    const newTokens = tokenData.tokens || [];

                    // Notification logic: if count increased, show toast
                    if (newTokens.length > tokens.length && tokens.length > 0) {
                        const latest = newTokens[newTokens.length - 1];
                        setLastPatientName(latest.patientName);
                        setShowNewPatientToast(true);
                        setTimeout(() => setShowNewPatientToast(false), 5000);
                    }

                    setTokens(newTokens);
                }
            }
        } catch (err) {
            console.error('Dashboard fetch error:', err);
        } finally {
            setLoading(false);
        }
    }, [router]);

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 8000); // Polling every 8s
        return () => clearInterval(interval);
    }, [fetchData]);

    const handleCallNext = async () => {
        if (!queue || !staff) return;
        setActionLoading(true);
        try {
            const res = await fetch('/api/queue/call-next', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    queue_id: queue.id,
                    // Use actual counterId from staff, or a valid fallback UUID for General OPD
                    counter_id: staff.counterId || staff.counter_id || '0cbc1d38-4430-4d46-b10f-0dba0c5ce3e8',
                    staff_id: staff.id
                })
            });

            const data = await res.json();
            if (data.token) {
                setCurrentToken(data.token);
                fetchData();
                // Alert sound or notification could go here
            } else {
                alert(data.error || 'No more patients in queue');
            }
        } catch (err) {
            console.error('Call next error:', err);
        } finally {
            setActionLoading(false);
        }
    };

    const togglePause = async () => {
        if (!queue) return;
        setActionLoading(true);
        try {
            const endpoint = queue.isPaused ? '/api/queue/resume' : '/api/queue/pause';
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    queueId: queue.id,
                    message: queue.isPaused ? null : 'Technical break. Queue will resume in 15 mins.'
                })
            });
            if (res.ok) fetchData();
        } catch (err) {
            console.error('Toggle pause error:', err);
        } finally {
            setActionLoading(false);
        }
    };

    const handlePriorityToken = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!queue || !staff) return;
        setActionLoading(true);
        try {
            const res = await fetch('/api/tokens/priority', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...priorityFormData,
                    department_id: staff.departmentId
                })
            });
            if (res.ok) {
                setIsPriorityModalOpen(false);
                setPriorityFormData({ patient_name: '', patient_phone: '', patient_age: '', visit_reason: '' });
                fetchData();
            }
        } catch (err) {
            console.error('Priority token error:', err);
        } finally {
            setActionLoading(false);
        }
    };

    const handleViewDetails = (token: Token) => {
        setSelectedToken(token);
        setIsDetailModalOpen(true);
    };

    const handleLogout = () => {
        localStorage.removeItem('staff');
        router.push('/staff/login');
    };

    const filteredWaiting = tokens
        .filter(t => t.status.toUpperCase() === 'WAITING')
        .filter(t => t.patientName.toLowerCase().includes(searchTerm.toLowerCase()) || t.tokenNumber.includes(searchTerm));

    if (loading && !staff) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-primary-100 border-t-primary-600 rounded-full animate-spin"></div>
                    <p className="text-gray-400 font-black uppercase tracking-widest text-xs">Securing Terminal...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Top Navigation */}
            <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-primary-200">
                            M
                        </div>
                        <div>
                            <p className="text-sm font-black text-gray-900 tracking-tight leading-none">MediQueue Staff</p>
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">
                                {queue?.department.name || 'System'} Terminal
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="hidden md:flex items-center gap-4 px-4 py-2 bg-gray-50 rounded-2xl">
                            <div className="flex -space-x-2">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-slate-200"></div>
                                ))}
                            </div>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">+ {tokens.length} Patients Today</p>
                        </div>

                        <div className="h-8 w-[1px] bg-gray-100 mx-2"></div>

                        <div className="flex items-center gap-3">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-black text-gray-900">{staff?.name}</p>
                                <p className="text-[10px] font-bold text-primary-500 uppercase tracking-widest">{staff?.role}</p>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="w-10 h-10 rounded-xl bg-gray-50 text-gray-400 hover:bg-danger-50 hover:text-danger-600 transition-all flex items-center justify-center"
                            >
                                <LogOut className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* New Patient Toast */}
                <AnimatePresence>
                    {showNewPatientToast && (
                        <motion.div
                            initial={{ y: -100, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -100, opacity: 0 }}
                            className="fixed top-24 left-1/2 -translate-x-1/2 z-[100]"
                        >
                            <button
                                onClick={() => {
                                    const latest = tokens[tokens.length - 1];
                                    if (latest) handleViewDetails(latest);
                                    setShowNewPatientToast(false);
                                }}
                                className="bg-slate-900 border border-slate-800 text-white px-6 py-4 rounded-3xl shadow-2xl flex items-center gap-4 hover:bg-slate-800 transition-all group"
                            >
                                <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center animate-bounce">
                                    <UserPlus className="w-5 h-5 text-white" />
                                </div>
                                <div className="text-left">
                                    <p className="text-[10px] font-black text-primary-400 uppercase tracking-widest">New Arrival</p>
                                    <p className="text-sm font-bold">{lastPatientName || 'New Patient'} added to queue</p>
                                </div>
                                <div className="ml-4 p-2 bg-white/10 rounded-lg group-hover:bg-white/20 transition-colors">
                                    <ChevronRight className="w-4 h-4" />
                                </div>
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </nav>

            <main className="max-w-7xl mx-auto px-6 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    {/* Left Column - Controls & Pulse */}
                    <div className="lg:col-span-4 space-y-8">

                        {/* Now Serving Card */}
                        <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-primary-50 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110 duration-500"></div>

                            <div className="relative z-10">
                                <div className="flex items-center gap-2 mb-6">
                                    <div className="w-2 h-2 rounded-full bg-success-500 animate-pulse"></div>
                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Currently Serving</span>
                                </div>

                                {currentToken ? (
                                    <motion.div
                                        initial={{ scale: 0.9, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        key={currentToken.id}
                                    >
                                        <p className="text-7xl font-black text-slate-900 tracking-tighter mb-2">{currentToken.tokenNumber}</p>
                                        <p className="text-xl font-bold text-gray-600 mb-8">{currentToken.patientName}</p>

                                        <div className="flex gap-2">
                                            <span className="px-3 py-1 bg-primary-50 text-primary-600 rounded-lg text-[10px] font-black uppercase tracking-widest">
                                                In Session
                                            </span>
                                            {currentToken.isPriority && (
                                                <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-1">
                                                    <Award className="w-3 h-3" />
                                                    Priority
                                                </span>
                                            )}
                                        </div>
                                    </motion.div>
                                ) : (
                                    <div className="py-12 text-center border-2 border-dashed border-gray-100 rounded-[2rem]">
                                        <Users className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                                        <p className="text-gray-400 font-bold">No active session</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="space-y-4">
                            <button
                                onClick={handleCallNext}
                                disabled={actionLoading || queue?.isPaused}
                                className="w-full py-6 bg-primary-600 hover:bg-primary-700 text-white rounded-[2rem] font-black text-xl tracking-tight shadow-2xl shadow-primary-200 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-4"
                            >
                                {actionLoading ? 'Connecting...' : (
                                    <>
                                        <Bell className="w-6 h-6" />
                                        Call Next Patient
                                    </>
                                )}
                            </button>

                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    onClick={togglePause}
                                    className={`py-5 rounded-[2rem] font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${queue?.isPaused
                                        ? 'bg-success-50 text-success-600 border border-success-100'
                                        : 'bg-amber-50 text-amber-600 border border-amber-100'
                                        }`}
                                >
                                    {queue?.isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                                    {queue?.isPaused ? 'Resume' : 'Pause'}
                                </button>
                                <button
                                    onClick={() => setIsPriorityModalOpen(true)}
                                    className="py-5 bg-slate-900 text-white rounded-[2rem] font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 hover:bg-slate-800"
                                >
                                    <Plus className="w-4 h-4" />
                                    Priority
                                </button>
                            </div>
                        </div>

                        {/* Department Pulse */}
                        <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden">
                            <div className="flex justify-between items-start mb-8">
                                <div>
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Queue Health</p>
                                    <h4 className="text-xl font-black">Live Pulse</h4>
                                </div>
                                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                                    <TrendingUp className="w-5 h-5 text-primary-400" />
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="flex justify-between items-end">
                                    <div>
                                        <p className="text-3xl font-black">{tokens.filter(t => t.status.toUpperCase() === 'WAITING').length}</p>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Waiting List</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xl font-black">{queue?.currentTokenNumber || 0}</p>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Total Issued</p>
                                    </div>
                                </div>

                                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: '65%' }}
                                        className="h-full bg-primary-500"
                                    ></motion.div>
                                </div>

                                <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                    <span>~18m Avg. Svc</span>
                                    <span>98% Sat Reset</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Patients List */}
                    <div className="lg:col-span-8 space-y-6">
                        <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden flex flex-col h-full max-h-[800px]">

                            <div className="p-8 border-b border-gray-100 flex flex-col sm:flex-row gap-6 items-center justify-between">
                                <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                                    Waiting Patients
                                    <span className="px-3 py-1 bg-primary-50 text-primary-600 rounded-full text-xs">
                                        {filteredWaiting.length}
                                    </span>
                                </h2>

                                <div className="relative w-full sm:w-64">
                                    <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                                    <input
                                        type="text"
                                        placeholder="Search names or numbers..."
                                        className="w-full pl-11 pr-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-primary-500 font-bold placeholder:text-gray-400"
                                        value={searchTerm}
                                        onChange={e => setSearchTerm(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                                <AnimatePresence mode="popLayout">
                                    {filteredWaiting.length > 0 ? (
                                        <div className="grid grid-cols-1 gap-4">
                                            {filteredWaiting.map((token, idx) => (
                                                <motion.div
                                                    layout
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, scale: 0.9 }}
                                                    key={token.id}
                                                    className={`group p-6 rounded-[2rem] border transition-all duration-300 flex items-center justify-between ${token.isPriority
                                                        ? 'bg-amber-50/50 border-amber-100 shadow-sm'
                                                        : 'bg-white border-gray-100 hover:border-primary-100 hover:bg-primary-50/10'
                                                        }`}
                                                >
                                                    <div className="flex items-center gap-6">
                                                        <div className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center font-black transition-transform group-hover:scale-110 ${token.isPriority ? 'bg-amber-600 text-white' : 'bg-slate-900 text-white'
                                                            }`}>
                                                            <span className="text-[10px] leading-tight opacity-50">#{idx + 1}</span>
                                                            <span className="text-xl leading-tight">
                                                                {token.tokenNumber.split('-').pop()}
                                                            </span>
                                                        </div>

                                                        <div
                                                            className="cursor-pointer"
                                                            onClick={() => handleViewDetails(token)}
                                                        >
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <h4 className="text-lg font-black text-slate-900">{token.patientName}</h4>
                                                                {token.isPriority && (
                                                                    <Award className="w-4 h-4 text-amber-500" />
                                                                )}
                                                            </div>
                                                            <div className="flex items-center gap-4 text-xs font-bold text-gray-400 uppercase tracking-widest">
                                                                <span className="flex items-center gap-1.5"><Clock className="w-3 h-3" /> {new Date(token.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                                <span className="flex items-center gap-1.5"><UserPlus className="w-3 h-3" /> Age: {token.patientAge || 'N/A'}</span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button className="p-3 bg-white text-gray-400 hover:text-primary-600 rounded-xl shadow-sm border border-gray-50 transition-all">
                                                            <Bell className="w-5 h-5" />
                                                        </button>
                                                        <button className="p-3 bg-white text-gray-400 hover:text-gray-900 rounded-xl shadow-sm border border-gray-50 transition-all">
                                                            <MoreVertical className="w-5 h-5" />
                                                        </button>
                                                    </div>
                                                </motion.div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="h-full flex flex-col items-center justify-center py-20 text-gray-300 italic">
                                            <CheckCircle2 className="w-16 h-16 mb-4 opacity-10" />
                                            <p className="font-bold uppercase tracking-widest text-sm">Waiting area clear</p>
                                            <p className="text-xs mt-2 not-italic text-gray-400">New arrivals will appear here instantly.</p>
                                        </div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Priority Modal */}
            <Modal
                isOpen={isPriorityModalOpen}
                onClose={() => setIsPriorityModalOpen(false)}
                title="Emergency Priority Access"
            >
                <form onSubmit={handlePriorityToken} className="space-y-5">
                    <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex gap-3 text-amber-800">
                        <AlertCircle className="w-5 h-5 shrink-0" />
                        <p className="text-xs font-medium italic">Priority tokens are filtered to the top of the queue and called before standard tokens.</p>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Patient Name</label>
                        <input
                            required
                            className="w-full px-4 py-3 bg-gray-100 border-none rounded-2xl focus:ring-2 focus:ring-primary-500 font-bold"
                            placeholder="Full Name"
                            value={priorityFormData.patient_name}
                            onChange={e => setPriorityFormData({ ...priorityFormData, patient_name: e.target.value })}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Phone</label>
                            <input
                                required
                                className="w-full px-4 py-3 bg-gray-100 border-none rounded-2xl focus:ring-2 focus:ring-primary-500 font-bold"
                                placeholder="10-digit mobile"
                                value={priorityFormData.patient_phone}
                                onChange={e => setPriorityFormData({ ...priorityFormData, patient_phone: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Age</label>
                            <input
                                type="number"
                                className="w-full px-4 py-3 bg-gray-100 border-none rounded-2xl focus:ring-2 focus:ring-primary-500 font-bold"
                                placeholder="Age"
                                value={priorityFormData.patient_age}
                                onChange={e => setPriorityFormData({ ...priorityFormData, patient_age: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Emergency Reason</label>
                        <textarea
                            rows={3}
                            className="w-full px-4 py-3 bg-gray-100 border-none rounded-2xl focus:ring-2 focus:ring-primary-500 font-medium"
                            placeholder="Why does this patient need priority?"
                            value={priorityFormData.visit_reason}
                            onChange={e => setPriorityFormData({ ...priorityFormData, visit_reason: e.target.value })}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={actionLoading}
                        className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-slate-800 transition-all disabled:opacity-50"
                    >
                        {actionLoading ? 'Processing...' : 'Issue Priority Token'}
                    </button>
                </form>
            </Modal>

            {/* Patient Detail Modal */}
            <Modal
                isOpen={isDetailModalOpen}
                onClose={() => setIsDetailModalOpen(false)}
                title="Patient Information"
            >
                {selectedToken && (
                    <div className="space-y-8">
                        <div className="flex items-center gap-6 p-6 bg-slate-50 rounded-[2rem]">
                            <div className="w-20 h-20 bg-slate-900 rounded-3xl flex items-center justify-center text-white text-3xl font-black">
                                {selectedToken.tokenNumber.split('-').pop()}
                            </div>
                            <div>
                                <h3 className="text-2xl font-black text-slate-900">{selectedToken.patientName}</h3>
                                <p className="text-primary-600 font-bold uppercase tracking-widest text-xs mt-1">
                                    Token {selectedToken.tokenNumber}
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-5 bg-gray-50 rounded-2xl">
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Phone Number</p>
                                <p className="font-bold text-slate-900">{selectedToken.patientPhone || 'Not provided'}</p>
                            </div>
                            <div className="p-5 bg-gray-50 rounded-2xl">
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Patient Age</p>
                                <p className="font-bold text-slate-900">{selectedToken.patientAge || 'Not specified'} Years</p>
                            </div>
                        </div>

                        <div className="p-6 bg-gray-50 rounded-[2rem]">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Visit Reason / Clinical Notes</p>
                            <p className="text-gray-600 font-medium leading-relaxed">
                                {selectedToken.visitReason || (selectedToken.isPriority
                                    ? "Urgent: Priority patient requires immediate attention."
                                    : "Standard outpatient consultation for General OPD.")}
                            </p>
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={() => setIsDetailModalOpen(false)}
                                className="flex-1 py-4 bg-gray-100 text-gray-600 rounded-2xl font-black uppercase tracking-widest hover:bg-gray-200 transition-all"
                            >
                                Close
                            </button>
                            <button
                                onClick={() => {
                                    handleCallNext();
                                    setIsDetailModalOpen(false);
                                }}
                                className="flex-1 py-4 bg-primary-600 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-primary-700 shadow-lg shadow-primary-100 transition-all"
                            >
                                Call Patient
                            </button>
                        </div>
                    </div>
                )}
            </Modal>

            <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
      `}</style>
        </div>
    );
}
