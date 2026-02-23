'use client';

import { useState, useEffect } from 'react';
import {
    Building2,
    Plus,
    Search,
    MoreVertical,
    Edit2,
    Trash2,
    CheckCircle2,
    XCircle,
    Clock,
    ChevronRight,
    AlertCircle
} from 'lucide-react';
import Modal from '@/components/ui/Modal';
import { motion, AnimatePresence } from 'framer-motion';

interface Department {
    id: string;
    name: string;
    code: string;
    description: string;
    avgServiceTimeMinutes: number;
    isActive: boolean;
}

export default function DepartmentsPage() {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Modal states
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingDept, setEditingDept] = useState<Department | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        code: '',
        description: '',
        avgServiceTimeMinutes: 15,
        isActive: true
    });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchDepartments();
    }, []);

    async function fetchDepartments() {
        try {
            const res = await fetch('/api/admin/departments');
            if (res.ok) {
                const data = await res.json();
                setDepartments(data);
            }
        } catch (err) {
            console.error('Failed to fetch departments:', err);
        } finally {
            setLoading(false);
        }
    }

    const handleOpenAdd = () => {
        setEditingDept(null);
        setFormData({
            name: '',
            code: '',
            description: '',
            avgServiceTimeMinutes: 15,
            isActive: true
        });
        setIsModalOpen(true);
    };

    const handleOpenEdit = (dept: Department) => {
        setEditingDept(dept);
        setFormData({
            name: dept.name,
            code: dept.code,
            description: dept.description,
            avgServiceTimeMinutes: dept.avgServiceTimeMinutes,
            isActive: dept.isActive
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const method = editingDept ? 'PATCH' : 'POST';
            const body = editingDept ? { ...formData, id: editingDept.id } : formData;

            const res = await fetch('/api/admin/departments', {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            if (res.ok) {
                setIsModalOpen(false);
                fetchDepartments();
            }
        } catch (err) {
            console.error('Error saving department:', err);
        } finally {
            setSubmitting(false);
        }
    };

    const toggleStatus = async (dept: Department) => {
        try {
            const res = await fetch('/api/admin/departments', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: dept.id, isActive: !dept.isActive })
            });
            if (res.ok) fetchDepartments();
        } catch (err) {
            console.error('Error toggling status:', err);
        }
    };

    const filteredDepts = departments.filter(d =>
        d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.code.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">Departments</h1>
                    <p className="text-gray-500 font-medium">Manage hospital wings and specialized medical units.</p>
                </div>
                <button
                    onClick={handleOpenAdd}
                    className="flex items-center justify-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-2xl font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-100"
                >
                    <Plus className="w-5 h-5" />
                    Add Department
                </button>
            </div>

            {/* Controls */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        placeholder="Search departments by name or code..."
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-primary-500 placeholder:text-gray-400 font-medium"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex gap-2">
                    <button className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600">Filters</button>
                    <button className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600">Sort: Name</button>
                </div>
            </div>

            {/* Stats Mini Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-600">
                        <Building2 className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-2xl font-black text-gray-900">{departments.length}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Total Units</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-success-50 rounded-2xl flex items-center justify-center text-success-600">
                        <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-2xl font-black text-gray-900">{departments.filter(d => d.isActive).length}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Active Now</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 underline decoration-slate-300">
                        <Clock className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-2xl font-black text-gray-900">~18m</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Avg Wait System</p>
                    </div>
                </div>
            </div>

            {/* Department Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence mode="popLayout">
                    {loading ? (
                        [1, 2, 3].map(i => (
                            <div key={i} className="bg-white h-64 rounded-3xl border border-gray-50 flex items-center justify-center">
                                <div className="w-8 h-8 rounded-full border-2 border-gray-200 border-t-primary-500 animate-spin"></div>
                            </div>
                        ))
                    ) : filteredDepts.length > 0 ? (
                        filteredDepts.map((dept) => (
                            <motion.div
                                layout
                                key={dept.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className={`bg-white group rounded-3xl border transition-all duration-300 overflow-hidden relative ${dept.isActive ? 'border-gray-100 hover:shadow-2xl hover:shadow-primary-100' : 'border-gray-50 opacity-70 border-dashed bg-gray-50/50'
                                    }`}
                            >
                                {/* Status Band */}
                                <div className={`h-1.5 w-full ${dept.isActive ? 'bg-primary-500' : 'bg-gray-300'}`}></div>

                                <div className="p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className={`text-xs font-black px-2 py-1 rounded bg-slate-900 text-white tracking-widest uppercase`}>
                                            {dept.code}
                                        </div>
                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => handleOpenEdit(dept)}
                                                className="p-2 bg-gray-100 hover:bg-primary-50 text-gray-400 hover:text-primary-600 rounded-xl transition-colors"
                                            >
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => toggleStatus(dept)}
                                                className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-400 hover:text-gray-900 rounded-xl transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>

                                    <h3 className="text-xl font-black text-gray-900 mb-2 truncate">{dept.name}</h3>
                                    <p className="text-gray-500 text-sm line-clamp-2 mb-6 h-10 font-medium">{dept.description || 'No description provided for this department.'}</p>

                                    <div className="grid grid-cols-2 gap-3 mb-6">
                                        <div className="bg-gray-50 p-3 rounded-2xl flex flex-col items-center">
                                            <Clock className="w-4 h-4 text-amber-500 mb-1" />
                                            <span className="text-lg font-black text-slate-800">{dept.avgServiceTimeMinutes}m</span>
                                            <span className="text-[8px] text-gray-400 font-bold uppercase tracking-widest">Svc Time</span>
                                        </div>
                                        <div className="bg-gray-50 p-3 rounded-2xl flex flex-col items-center">
                                            <CheckCircle2 className="w-4 h-4 text-success-500 mb-1" />
                                            <span className="text-lg font-black text-slate-800">{dept.isActive ? 'Active' : 'Off'}</span>
                                            <span className="text-[8px] text-gray-400 font-bold uppercase tracking-widest">Status</span>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => handleOpenEdit(dept)}
                                        className="w-full py-4 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-2xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 group/btn"
                                    >
                                        Configure Unit
                                        <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                                    </button>
                                </div>
                            </motion.div>
                        ))
                    ) : (
                        <div className="col-span-full flex flex-col items-center justify-center p-20 bg-white rounded-3xl border border-dashed border-gray-200 opacity-50">
                            <AlertCircle className="w-12 h-12 mb-4" />
                            <p className="text-lg font-bold text-gray-500">No departments match your search</p>
                        </div>
                    )}
                </AnimatePresence>
            </div>

            {/* Add/Edit Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingDept ? 'Edit Department' : 'Create New Department'}
            >
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Department Name</label>
                        <input
                            required
                            className="w-full px-4 py-3 bg-gray-100 border-none rounded-2xl focus:ring-2 focus:ring-primary-500 font-bold"
                            placeholder="e.g. Cardiology"
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Unit Code</label>
                            <input
                                required
                                className="w-full px-4 py-3 bg-gray-100 border-none rounded-2xl focus:ring-2 focus:ring-primary-500 font-bold uppercase"
                                placeholder="e.g. CARD"
                                value={formData.code}
                                onChange={e => setFormData({ ...formData, code: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Avg. Service (Min)</label>
                            <input
                                type="number"
                                required
                                className="w-full px-4 py-3 bg-gray-100 border-none rounded-2xl focus:ring-2 focus:ring-primary-500 font-bold"
                                value={formData.avgServiceTimeMinutes}
                                onChange={e => setFormData({ ...formData, avgServiceTimeMinutes: parseInt(e.target.value) })}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Description</label>
                        <textarea
                            rows={3}
                            className="w-full px-4 py-3 bg-gray-100 border-none rounded-2xl focus:ring-2 focus:ring-primary-500 font-medium"
                            placeholder="What medical services are offered here?"
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                        />
                    </div>

                    <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl">
                        <input
                            type="checkbox"
                            id="isActive"
                            className="w-5 h-5 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                            checked={formData.isActive}
                            onChange={e => setFormData({ ...formData, isActive: e.target.checked })}
                        />
                        <label htmlFor="isActive" className="text-sm font-bold text-gray-700">Set as active unit</label>
                    </div>

                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-2xl font-black uppercase tracking-widest hover:bg-gray-200 transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="flex-[2] py-4 bg-primary-600 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-primary-700 shadow-xl shadow-primary-200 disabled:opacity-50 transition-all"
                        >
                            {submitting ? 'Saving...' : editingDept ? 'Update Unit' : 'Create Unit'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
