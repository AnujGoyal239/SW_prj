import AdminSidebar from '@/components/admin/Sidebar';

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar - fixed */}
            <AdminSidebar />

            {/* Main Content Area */}
            <main className="flex-1 ml-64 min-h-screen flex flex-col">
                {/* Top Header */}
                <header className="h-16 bg-white border-b border-gray-200 sticky top-0 z-40 flex items-center justify-between px-8">
                    <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest">Hospital Intelligence Dashboard</h2>

                    <div className="flex items-center gap-4">
                        <div className="flex flex-col items-end">
                            <span className="text-xs font-bold text-gray-900">System Status</span>
                            <div className="flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-success-500 animate-pulse"></span>
                                <span className="text-[10px] text-success-600 font-bold uppercase">Online</span>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Dynamic Page Content */}
                <div className="flex-1 p-8">
                    {children}
                </div>
            </main>
        </div>
    );
}
