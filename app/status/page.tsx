'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Clock, Users, MapPin, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface TokenStatus {
    success: boolean;
    token?: {
        token_number: string;
        status: string;
        patient_name: string;
        department_name: string;
        department_code: string;
        counter_code: string;
        created_at: string;
    };
    queue_position?: number;
    estimated_wait_minutes?: number;
    error?: string;
}

export default function StatusPage() {
    const [tokenNumber, setTokenNumber] = useState('');
    const [status, setStatus] = useState<TokenStatus | null>(null);
    const [loading, setLoading] = useState(false);
    const [searching, setSearching] = useState(false);

    // Auto-search if token is in URL
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const t = params.get('t');
        if (t) {
            setTokenNumber(t);
            handleSearch(t);
        }
    }, []);

    const handleSearch = async (t?: string) => {
        const query = t || tokenNumber;
        if (!query) return;

        setLoading(true);
        setSearching(true);
        try {
            const response = await fetch(`/api/tokens/status?tokenNumber=${encodeURIComponent(query)}`);
            const data = await response.json();
            setStatus(data);
        } catch (error) {
            console.error('Error fetching status:', error);
            setStatus({ success: false, error: 'Connection error. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status?: string) => {
        switch (status) {
            case 'calling': return 'text-primary-600 bg-primary-50 border-primary-100';
            case 'serving': return 'text-success-600 bg-success-50 border-success-100';
            default: return 'text-amber-600 bg-amber-50 border-amber-100';
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center p-4 md:p-8">
            {/* Header */}
            <header className="w-full max-w-md flex items-center justify-between mb-8">
                <Link href="/" className="p-2 hover:bg-white rounded-full transition-colors">
                    <ArrowLeft className="w-6 h-6 text-gray-600" />
                </Link>
                <h1 className="text-xl font-bold text-gray-900">Track My Token</h1>
                <div className="w-10"></div>
            </header>

            <div className="w-full max-w-md space-y-6">
                {/* Search Box */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                        Enter Token Number
                    </label>
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <input
                                type="text"
                                placeholder="e.g. OPD-A-001"
                                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all uppercase"
                                value={tokenNumber}
                                onChange={(e) => setTokenNumber(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            />
                            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-3.5" />
                        </div>
                        <button
                            onClick={() => handleSearch()}
                            disabled={loading}
                            className="bg-primary-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-primary-700 disabled:opacity-50 transition-all shadow-lg shadow-primary-200"
                        >
                            {loading ? '...' : 'Track'}
                        </button>
                    </div>
                </div>

                {/* Results */}
                {searching && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-6"
                    >
                        {status?.success && status.token ? (
                            <>
                                {/* Main Card */}
                                <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
                                    <div className={`p-4 text-center border-b ${getStatusColor(status.token.status)}`}>
                                        <span className="text-sm font-black uppercase tracking-widest flex items-center justify-center gap-2">
                                            {status.token.status === 'calling' && <><AlertCircle className="w-4 h-4 animate-pulse" /> Now Calling</>}
                                            {status.token.status === 'serving' && <><CheckCircle2 className="w-4 h-4" /> Being Served</>}
                                            {status.token.status === 'waiting' && <><Clock className="w-4 h-4" /> In Queue</>}
                                        </span>
                                    </div>

                                    <div className="p-8 text-center bg-gradient-to-b from-white to-gray-50/50">
                                        <p className="text-gray-500 font-bold uppercase tracking-widest text-xs mb-2">{status.token.department_name}</p>
                                        <h2 className="text-6xl font-black text-slate-900 mb-6 tracking-tight">
                                            {status.token.token_number}
                                        </h2>

                                        <div className="flex justify-center gap-4 mb-8">
                                            <div className="bg-primary-50 px-4 py-2 rounded-xl border border-primary-100 flex items-center gap-2">
                                                <MapPin className="w-4 h-4 text-primary-600" />
                                                <span className="text-primary-700 font-bold">Counter {status.token.counter_code}</span>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                                                <Users className="w-6 h-6 text-primary-500 mx-auto mb-2" />
                                                <p className="text-xs text-gray-500 font-bold uppercase mb-1">Position</p>
                                                <p className="text-2xl font-black text-slate-900">#{status.queue_position}</p>
                                            </div>
                                            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                                                <Clock className="w-6 h-6 text-amber-500 mx-auto mb-2" />
                                                <p className="text-xs text-gray-500 font-bold uppercase mb-1">Wait Time</p>
                                                <p className="text-2xl font-black text-slate-900">{status.estimated_wait_minutes}m</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-4 bg-slate-50 border-t border-gray-100 flex items-center justify-center gap-2 text-slate-400 text-[10px] font-bold uppercase">
                                        <Clock className="w-3 h-3" />
                                        Generated {new Date(status.token.created_at).toLocaleTimeString()}
                                    </div>
                                </div>

                                {/* Helpful Tip */}
                                <div className="bg-primary-50 p-4 rounded-2xl border border-primary-100 flex gap-4">
                                    <div className="bg-primary-600 w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-lg shadow-primary-200">
                                        <AlertCircle className="w-5 h-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-primary-900 font-bold text-sm">Real-time alerts enabled</p>
                                        <p className="text-primary-700 text-xs mt-1">We'll send you an SMS when it's almost your turn. Please stay in or near the hospital area.</p>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="bg-white p-12 rounded-3xl shadow-sm border border-gray-100 text-center">
                                <div className="bg-red-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <AlertCircle className="w-10 h-10 text-red-500" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">Token Not Found</h3>
                                <p className="text-gray-500 text-sm mb-6">{status?.error || 'Double check your token number and try again.'}</p>
                                <button
                                    onClick={() => setSearching(false)}
                                    className="text-primary-600 font-bold hover:underline"
                                >
                                    Try a different number
                                </button>
                            </div>
                        )}
                    </motion.div>
                )}
            </div>

            {/* Footer info */}
            <div className="mt-auto pt-8 pb-4 text-center">
                <p className="text-gray-400 text-xs font-medium">© 2026 MediQueue Systems v1.5</p>
            </div>
        </div>
    );
}
