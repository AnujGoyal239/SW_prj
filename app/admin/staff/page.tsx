'use client';

import { useState, useEffect } from 'react';
import {
    Users,
    Plus,
    Search,
    UserPlus,
    Mail,
    Shield,
    Building2,
    Trash2,
    Edit2,
    MoreVertical,
    CheckCircle2,
    XCircle,
    Clock,
    ChevronRight,
    TrendingUp
} from 'lucide-react';
import Modal from '@/components/ui/Modal';
import { motion, AnimatePresence } from 'framer-motion';

interface Staff {
    id: string;
    name: string;
    email: string;
    role: string;
    departmentId: string | null;
    isActive: boolean;
    department?: {
        name: string;
        code: string;
    };
}

interface Department {
    id: string;
    name: string;
    code: string;
}

export default function StaffManagementPage() {
    const [staff, setStaff] = useState<Staff[]>([]);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Modal states
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'OPERATOR',
        departmentId: '',
        isActive: true
    });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    async function fetchData() {
        setLoading(true);
        try {
            const [staffRes, deptRes] = await Promise.all([
                fetch('/api/admin/staff'),
                fetch('/api/admin/departments')
            ]);

            if (staffRes.ok) setStaff(await staffRes.json());
            if (deptRes.ok) setDepartments(await deptRes.json());
        } catch (err) {
            console.error('Failed to fetch data:', err);
        } finally {
            setLoading(false);
        }
    }

    const handleOpenAdd = () => {
        setEditingStaff(null);
        setFormData({
            name: '',
            email: '',
            password: '',
            role: 'OPERATOR',
            departmentId: '',
            isActive: true
        });
        setIsModalOpen(true);
    };

    const handleOpenEdit = (member: Staff) => {
        setEditingStaff(member);
        setFormData({
            name: member.name,
            email: member.email,
            password: '', // Don't show password
            role: member.role,
            departmentId: member.departmentId || '',
            isActive: member.isActive
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const method = editingStaff ? 'PATCH' : 'POST';
            const body = {
                ...formData,
                id: editingStaff?.id,
                departmentId: formData.departmentId === '' ? null : formData.departmentId
            };

            const res = await fetch('/api/admin/staff', {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            if (res.ok) {
                setIsModalOpen(false);
                fetchData();
            }
        } catch (err) {
            console.error('Error saving staff member:', err);
        } finally {
            setSubmitting(false);
        }
    };

    const toggleStatus = async (member: Staff) => {
        try {
            const res = await fetch('/api/admin/staff', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: member.id, isActive: !member.isActive })
            });
            if (res.ok) fetchData();
        } catch (err) {
            console.error('Error toggling status:', err);
        }
    };

    const filteredStaff = staff.filter(s =>
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">Staff Management</h1>
                    <p className="text-gray-500 font-medium">Configure roles and department access for hospital personnel.</p>
                </div>
                <button
                    onClick={handleOpenAdd}
                    className="flex items-center justify-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-2xl font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-200"
                >
                    <UserPlus className="w-5 h-5" />
                    Add Staff Member
                </button>
            </div>

            {/* Stats Mini Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-600">
                        <Users className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-2xl font-black text-gray-900">{staff.length}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Total Staff</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-success-50 rounded-2xl flex items-center justify-center text-success-600">
                        <Shield className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-2xl font-black text-gray-900">{staff.filter(s => s.role === 'ADMIN').length}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Admins</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600">
                        <Building2 className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-2xl font-black text-gray-900">{staff.filter(s => s.departmentId).length}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Assigned</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400">
                        <TrendingUp className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-2xl font-black text-gray-900">{staff.filter(s => s.isActive).length}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Active Now</p>
                    </div>
                </div>
            </div>

            {/* Staff Table/List */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row justify-between gap-4">
                    <div className="relative flex-1 max-w-md">
                        <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="Search staff by name or email..."
                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-primary-500 placeholder:text-gray-400 font-bold"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-2">
                        <button className="px-4 py-2 bg-gray-50 text-gray-600 rounded-xl text-xs font-black uppercase tracking-widest">Export</button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50/50 text-gray-400 text-[10px] font-black uppercase tracking-widest border-b border-gray-100">
                                <th className="px-8 py-4">Name & Email</th>
                                <th className="px-8 py-4">Role</th>
                                <th className="px-8 py-4">Department</th>
                                <th className="px-8 py-4">Status</th>
                                <th className="px-8 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            <AnimatePresence mode="popLayout">
                                {loading ? (
                                    [1, 2, 3, 4].map(i => (
                                        <tr key={i} className="animate-pulse">
                                            <td className="px-8 py-6"><div className="h-4 w-32 bg-gray-100 rounded"></div></td>
                                            <td className="px-8 py-6"><div className="h-4 w-20 bg-gray-100 rounded"></div></td>
                                            <td className="px-8 py-6"><div className="h-4 w-24 bg-gray-100 rounded"></div></td>
                                            <td className="px-8 py-6"><div className="h-4 w-16 bg-gray-100 rounded"></div></td>
                                            <td className="px-8 py-6"></td>
                                        </tr>
                                    ))
                                ) : filteredStaff.map((member) => (
                                    <motion.tr
                                        layout
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        key={member.id}
                                        className="group hover:bg-gray-50/50 transition-colors"
                                    >
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-primary-50 flex items-center justify-center font-bold text-primary-600 text-sm">
                                                    {member.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-gray-900">{member.name}</p>
                                                    <p className="text-xs text-gray-400 font-medium">{member.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${member.role === 'ADMIN' ? 'bg-primary-50 text-primary-600' : 'bg-slate-50 text-slate-500'
                                                }`}>
                                                {member.role}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6">
                                            {member.department ? (
                                                <div>
                                                    <p className="text-sm font-bold text-gray-800">{member.department.name}</p>
                                                    <p className="text-[10px] text-gray-400 font-bold tracking-widest">{member.department.code}</p>
                                                </div>
                                            ) : (
                                                <span className="text-xs text-gray-300 italic font-medium">Unassigned</span>
                                            )}
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-1.5">
                                                <div className={`w-1.5 h-1.5 rounded-full ${member.isActive ? 'bg-success-500' : 'bg-gray-300'}`}></div>
                                                <span className={`text-[10px] font-bold uppercase ${member.isActive ? 'text-success-600' : 'text-gray-400'}`}>
                                                    {member.isActive ? 'Active' : 'Disabled'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => handleOpenEdit(member)}
                                                    className="p-2 hover:bg-white text-gray-400 hover:text-primary-600 rounded-xl transition-all shadow-sm"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => toggleStatus(member)}
                                                    className="p-2 hover:bg-white text-gray-400 hover:text-danger-600 rounded-xl transition-all shadow-sm"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        </tbody>
                    </table>
                    {!loading && filteredStaff.length === 0 && (
                        <div className="p-20 text-center text-gray-400">
                            <Users className="w-12 h-12 mx-auto mb-4 opacity-20" />
                            <p className="font-bold">No staff members found matching your search.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Add/Edit Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingStaff ? 'Edit Staff Member' : 'Register New Staff'}
            >
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Full Name</label>
                        <input
                            required
                            className="w-full px-4 py-3 bg-gray-100 border-none rounded-2xl focus:ring-2 focus:ring-primary-500 font-bold"
                            placeholder="e.g. Dr. Sarah Connor"
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Email Address</label>
                        <div className="relative">
                            <Mail className="w-4 h-4 text-gray-400 absolute left-4 top-4" />
                            <input
                                type="email"
                                required
                                className="w-full pl-11 pr-4 py-3 bg-gray-100 border-none rounded-2xl focus:ring-2 focus:ring-primary-500 font-bold"
                                placeholder="sarah@mediqueue.com"
                                value={formData.email}
                                onChange={e => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>
                    </div>

                    {!editingStaff && (
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Initial Password</label>
                            <input
                                type="password"
                                required
                                className="w-full px-4 py-3 bg-gray-100 border-none rounded-2xl focus:ring-2 focus:ring-primary-500 font-bold"
                                placeholder="********"
                                value={formData.password}
                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Access Role</label>
                            <select
                                className="w-full px-4 py-3 bg-gray-100 border-none rounded-2xl focus:ring-2 focus:ring-primary-500 font-bold appearance-none"
                                value={formData.role}
                                onChange={e => setFormData({ ...formData, role: e.target.value })}
                            >
                                <option value="OPERATOR">Operator</option>
                                <option value="ADMIN">Administrator</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Department Assignment</label>
                            <select
                                className="w-full px-4 py-3 bg-gray-100 border-none rounded-2xl focus:ring-2 focus:ring-primary-500 font-bold appearance-none"
                                value={formData.departmentId}
                                onChange={e => setFormData({ ...formData, departmentId: e.target.value })}
                            >
                                <option value="">No Department</option>
                                {departments.map(d => (
                                    <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl">
                        <input
                            type="checkbox"
                            id="isActive"
                            className="w-5 h-5 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                            checked={formData.isActive}
                            onChange={e => setFormData({ ...formData, isActive: e.target.checked })}
                        />
                        <label htmlFor="isActive" className="text-sm font-bold text-gray-700">Account Active</label>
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
                            {submitting ? 'Saving...' : editingStaff ? 'Update Account' : 'Register Staff'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
