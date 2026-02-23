'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Users,
    Building2,
    MessageSquare,
    Settings,
    LogOut,
    Hospital,
    ChevronRight,
    TrendingUp
} from 'lucide-react';
import { cn } from '@/lib/utils';

const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, href: '/admin' },
    { name: 'Departments', icon: Building2, href: '/admin/departments' },
    { name: 'Staff Management', icon: Users, href: '/admin/staff' },
    { name: 'Analytics', icon: TrendingUp, href: '/admin/analytics' },
    { name: 'SMS Logs', icon: MessageSquare, href: '/admin/sms' },
    { name: 'Settings', icon: Settings, href: '/admin/settings' },
];

export default function AdminSidebar() {
    const pathname = usePathname();

    return (
        <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-900 text-slate-300 border-r border-slate-800 flex flex-col z-50">
            {/* Brand */}
            <div className="p-6 border-b border-slate-800 flex items-center gap-3">
                <div className="bg-primary-600 p-2 rounded-lg">
                    <Hospital className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h2 className="text-white font-bold text-lg">MediQueue</h2>
                    <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest">Admin Portal</p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                {menuItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={cn(
                                "flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group",
                                isActive
                                    ? "bg-primary-600/10 text-primary-400 border border-primary-600/20"
                                    : "hover:bg-slate-800 hover:text-white"
                            )}
                        >
                            <div className="flex items-center gap-3">
                                <item.icon className={cn(
                                    "w-5 h-5 transition-colors",
                                    isActive ? "text-primary-400" : "text-slate-500 group-hover:text-slate-300"
                                )} />
                                <span className="font-medium text-sm">{item.name}</span>
                            </div>
                            {isActive && <ChevronRight className="w-4 h-4" />}
                        </Link>
                    );
                })}
            </nav>

            {/* Footer / User */}
            <div className="p-4 border-t border-slate-800">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/50 border border-slate-700/50 mb-4">
                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center font-bold text-xs text-slate-300">
                        AD
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-xs text-white font-bold truncate">Admin User</p>
                        <p className="text-[10px] text-slate-500 truncate">admin@mediqueue.com</p>
                    </div>
                </div>

                <button className="w-full flex items-center gap-3 px-4 py-2 text-slate-400 hover:text-danger-400 transition-colors text-sm font-medium">
                    <LogOut className="w-4 h-4" />
                    Sign Out
                </button>
            </div>
        </aside>
    );
}
