'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, Clock, Users, Hospital } from 'lucide-react';

interface DisplayToken {
    id: string;
    name: string;
    code: string;
    currentToken: string;
    counter: string;
    isActive: boolean;
    lastUpdated: string | null;
}

export default function DisplayPage() {
    const [data, setData] = useState<DisplayToken[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentTime, setCurrentTime] = useState(new Date());
    const prevDataRef = useRef<DisplayToken[]>([]);

    // Update clock every second
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Fetch queue data
    const fetchData = async () => {
        try {
            const response = await fetch('/api/queue/current');
            if (response.ok) {
                const newData = await response.json();

                // Simple check if anything changed to potentially play a sound
                const hasChanged = newData.some((token: DisplayToken, index: number) => {
                    const prev = prevDataRef.current[index];
                    return prev && token.currentToken !== prev.currentToken && token.currentToken !== '--';
                });

                if (hasChanged) {
                    playNotification();
                }

                setData(newData);
                prevDataRef.current = newData;
            }
        } catch (error) {
            console.error('Failed to fetch display data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        const pollInterval = setInterval(fetchData, 5000); // Poll every 5 seconds
        return () => clearInterval(pollInterval);
    }, []);

    const playNotification = () => {
        // In a real app, you'd play a "ding-dong" sound here
        // For now, we'll just log or use a built-in sound if possible
        console.log('New token called!');
    };

    return (
        <div className="min-h-screen bg-slate-900 text-white font-sans overflow-hidden flex flex-col">
            {/* Header */}
            <header className="p-6 bg-slate-800 border-b border-slate-700 flex justify-between items-center shadow-lg">
                <div className="flex items-center gap-4">
                    <div className="bg-primary-600 p-3 rounded-xl shadow-lg shadow-primary-900/20">
                        <Hospital className="w-8 h-8 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">MediQueue</h1>
                        <p className="text-slate-400 font-medium">Digital Display System</p>
                    </div>
                </div>

                <div className="flex items-center gap-8 bg-slate-900/50 px-6 py-3 rounded-2xl border border-slate-700">
                    <div className="flex flex-col items-end">
                        <div className="flex items-center gap-2 text-primary-400">
                            <Clock className="w-5 h-5" />
                            <span className="text-xl font-bold font-mono">
                                {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </span>
                        </div>
                        <span className="text-sm text-slate-500 font-medium">
                            {currentTime.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })}
                        </span>
                    </div>
                </div>
            </header>

            {/* Main Board */}
            <main className="flex-1 p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 overflow-y-auto">
                <AnimatePresence>
                    {loading ? (
                        <div className="col-span-full flex items-center justify-center">
                            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary-500"></div>
                        </div>
                    ) : (
                        data.map((dept) => (
                            <motion.div
                                key={dept.id}
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className={`flex flex-col rounded-3xl overflow-hidden border-2 h-fill transition-colors duration-500 ${dept.isActive
                                        ? 'bg-slate-800 border-primary-500/30'
                                        : 'bg-slate-800/40 border-slate-700/50 grayscale opacity-60'
                                    }`}
                            >
                                {/* Department Header */}
                                <div className={`p-5 flex justify-between items-center ${dept.isActive ? 'bg-primary-600/10' : 'bg-slate-700/20'
                                    }`}>
                                    <h2 className="text-xl font-bold truncate max-w-[200px]">{dept.name}</h2>
                                    <div className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest ${dept.isActive ? 'bg-primary-600 text-white' : 'bg-slate-700 text-slate-400'
                                        }`}>
                                        {dept.code}
                                    </div>
                                </div>

                                {/* Body */}
                                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                                    <span className="text-slate-500 text-sm font-bold uppercase tracking-[0.2em] mb-4">
                                        Now Calling
                                    </span>

                                    <motion.div
                                        key={dept.currentToken}
                                        initial={{ scale: 0.5, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        className={`text-8xl font-black mb-4 tracking-tighter ${dept.isActive ? 'text-white' : 'text-slate-600'
                                            }`}
                                    >
                                        {dept.currentToken}
                                    </motion.div>

                                    <div className={`flex items-center gap-3 px-6 py-3 rounded-2xl ${dept.isActive ? 'bg-success-600/20 text-success-500 border border-success-500/20' : 'bg-slate-700/30 text-slate-500'
                                        }`}>
                                        <Users className="w-5 h-5" />
                                        <span className="text-lg font-bold">Counter {dept.counter}</span>
                                    </div>
                                </div>

                                {/* Footer status */}
                                {dept.isActive && (
                                    <div className="px-5 py-3 bg-slate-900/50 border-t border-slate-700 flex justify-between items-center">
                                        <div className="flex items-center gap-2 text-slate-500 text-xs">
                                            <Volume2 className="w-4 h-4" />
                                            Active Now
                                        </div>
                                        {dept.lastUpdated && (
                                            <span className="text-[10px] text-slate-600 font-medium italic">
                                                Updated {new Date(dept.lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        )}
                                    </div>
                                )}
                            </motion.div>
                        ))
                    )}
                </AnimatePresence>
            </main>

            {/* Footer ticker */}
            <footer className="bg-primary-700 p-4 overflow-hidden relative">
                <div className="flex items-center whitespace-nowrap animate-pulse-slow">
                    <span className="mx-8 font-bold text-white uppercase tracking-widest flex items-center gap-2">
                        <Volume2 className="w-5 h-5" />
                        Please proceed to your assigned counter when your token number is displayed.
                    </span>
                    <span className="mx-8 font-bold text-white uppercase tracking-widest">
                        • Wear a mask for your safety •
                    </span>
                    <span className="mx-8 font-bold text-white uppercase tracking-widest">
                        • Maintain social distancing •
                    </span>
                </div>
            </footer>
        </div>
    );
}
