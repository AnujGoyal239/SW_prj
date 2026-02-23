'use client';

import { useState, useEffect } from 'react';
import {
    MessageSquare,
    Search,
    Clock,
    CheckCircle2,
    XCircle,
    AlertCircle,
    Phone,
    User,
    ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface SMSLog {
    id: string;
    phone: string;
    message: string;
    smsType: string;
    status: string;
    errorMessage: string | null;
    createdAt: string;
    token?: {
        tokenNumber: string;
        patientName: string;
        department: {
            name: string;
        };
    };
}

export default function SMSLogsPage() {
    const [logs, setLogs] = useState<SMSLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchLogs();
    }, []);

    async function fetchLogs() {
        setLoading(true);
        try {
            const res = await fetch('/api/admin/sms');
            if (res.ok) {
                setLogs(await res.json());
            }
        } catch (err) {
            console.error('Failed to fetch SMS logs:', err);
        } finally {
            setLoading(false);
        }
    }

    const filteredLogs = logs.filter(l =>
        l.phone.includes(searchTerm) ||
        l.token?.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.token?.tokenNumber.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">SMS Notifications</h1>
                    <p className="text-gray-500 font-medium">Monitor delivery status of automated patient updates.</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={fetchLogs}
                        className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 flex items-center gap-2"
                    >
                        <Clock className="w-4 h-4" />
                        Refresh
                    </button>
                </div>
            </div>

            {/* Logs Card */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                    <div className="relative max-w-md">
                        <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="Search by phone, name, or token..."
                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-primary-500 placeholder:text-gray-400 font-bold"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50/50 text-gray-400 text-[10px] font-black uppercase tracking-widest border-b border-gray-100">
                                <th className="px-8 py-4">Status</th>
                                <th className="px-8 py-4">Recipient</th>
                                <th className="px-8 py-4">Message Preview</th>
                                <th className="px-8 py-4">Type</th>
                                <th className="px-8 py-4 text-right">Sent At</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            <AnimatePresence mode="popLayout">
                                {loading ? (
                                    [1, 2, 3, 4, 5].map(i => (
                                        <tr key={i} className="animate-pulse">
                                            <td className="px-8 py-6"><div className="h-4 w-16 bg-gray-100 rounded"></div></td>
                                            <td className="px-8 py-6"><div className="h-4 w-32 bg-gray-100 rounded"></div></td>
                                            <td className="px-8 py-6"><div className="h-4 w-64 bg-gray-100 rounded"></div></td>
                                            <td className="px-8 py-6"><div className="h-4 w-20 bg-gray-100 rounded"></div></td>
                                            <td className="px-8 py-6 text-right"><div className="h-4 w-24 bg-gray-100 rounded ml-auto"></div></td>
                                        </tr>
                                    ))
                                ) : filteredLogs.map((log) => (
                                    <motion.tr
                                        layout
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        key={log.id}
                                        className="group hover:bg-gray-50/50 transition-colors"
                                    >
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-2">
                                                {log.status === 'SENT' ? (
                                                    <CheckCircle2 className="w-4 h-4 text-success-500" />
                                                ) : (
                                                    <XCircle className="w-4 h-4 text-danger-500" />
                                                )}
                                                <span className={`text-[10px] font-black uppercase tracking-widest ${log.status === 'SENT' ? 'text-success-600' : 'text-danger-600'
                                                    }`}>
                                                    {log.status}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center font-bold text-slate-400 text-[10px]">
                                                    <User className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-gray-900">{log.token?.patientName || 'Unknown'}</p>
                                                    <p className="text-xs text-gray-400 font-medium flex items-center gap-1">
                                                        <Phone className="w-3 h-3" />
                                                        {log.phone}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 max-w-xs">
                                            <p className="text-xs text-gray-600 line-clamp-1 font-medium italic">"{log.message}"</p>
                                            {log.token && (
                                                <div className="mt-1 flex items-center gap-2">
                                                    <span className="text-[9px] font-bold text-primary-600 bg-primary-50 px-1.5 py-0.5 rounded uppercase tracking-tighter">
                                                        Token {log.token.tokenNumber}
                                                    </span>
                                                    <ArrowRight className="w-2 h-2 text-gray-300" />
                                                    <span className="text-[9px] font-bold text-slate-400 uppercase">
                                                        {log.token.department.name}
                                                    </span>
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[9px] font-black uppercase tracking-widest">
                                                {log.smsType.replace(/_/g, ' ')}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <p className="text-xs text-gray-500 font-bold">
                                                {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                            <p className="text-[9px] text-gray-400 font-medium italic">
                                                {new Date(log.createdAt).toLocaleDateString()}
                                            </p>
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        </tbody>
                    </table>
                    {!loading && filteredLogs.length === 0 && (
                        <div className="p-20 text-center text-gray-400">
                            <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-20" />
                            <p className="font-bold">No SMS logs found matching your search.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Error Info (if any failures) */}
            {logs.some(l => l.status === 'FAILED') && (
                <div className="bg-danger-50 p-4 rounded-2xl border border-danger-100 flex gap-4">
                    <AlertCircle className="w-5 h-5 text-danger-600 shrink-0" />
                    <div>
                        <p className="text-danger-900 font-bold text-sm">Action Required: SMS Failures Detected</p>
                        <p className="text-danger-700 text-xs mt-1">Some patient notifications could not be delivered. Please check your Twilio/SMS Provider credentials and balance.</p>
                    </div>
                </div>
            )}
        </div>
    );
}
