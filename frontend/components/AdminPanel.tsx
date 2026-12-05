import React, { useState, useEffect } from 'react';
import {
    Users, UserPlus, UserCheck, UserX, TrendingUp, FileText,
    CalendarRange, Eye, Trash2, X
} from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface Teacher {
    id: number;
    name: string;
    email: string;
    is_active: boolean;
    created_at: string;
    class_count: number;
    student_count: number;
}

interface GlobalStats {
    total_students: number;
    total_deadlines: number;
    total_submissions: number;
    pending_reviews: number;
    average_grade: number | null;
    late_submissions: number;
}

export default function AdminPanel() {
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [stats, setStats] = useState<GlobalStats | null>(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [loading, setLoading] = useState(false);

    const [newTeacher, setNewTeacher] = useState({
        name: '',
        email: '',
        password: ''
    });

    useEffect(() => {
        fetchTeachers();
        fetchStats();
    }, []);

    const fetchTeachers = async () => {
        try {
            const response = await fetch(`${API_URL}/api/admin/teachers`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                setTeachers(data);
            }
        } catch (error) {
            console.error('Error fetching teachers:', error);
        }
    };

    const fetchStats = async () => {
        try {
            const response = await fetch(`${API_URL}/api/admin/stats`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                setStats(data);
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const createTeacher = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/api/admin/teachers`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(newTeacher)
            });

            if (response.ok) {
                setShowCreateModal(false);
                setNewTeacher({ name: '', email: '', password: '' });
                fetchTeachers();
                alert('Formateur créé avec succès.');
            } else {
                const error = await response.json();
                alert(`Erreur : ${error.detail || 'Impossible de créer le formateur'}`);
            }
        } catch (error) {
            console.error('Error creating teacher:', error);
            alert('Erreur lors de la création');
        } finally {
            setLoading(false);
        }
    };

    const toggleTeacherStatus = async (teacherId: number, currentStatus: boolean) => {
        const action = currentStatus ? 'désactiver' : 'activer';
        if (!confirm(`Voulez-vous vraiment ${action} ce formateur ?`)) return;

        try {
            const response = await fetch(`${API_URL}/api/admin/teachers/${teacherId}/activate`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ is_active: !currentStatus })
            });

            if (response.ok) {
                fetchTeachers();
            }
        } catch (error) {
            console.error('Error toggling teacher status:', error);
        }
    };

    const deleteTeacher = async (teacherId: number) => {
        if (!confirm('ATTENTION : Supprimer ce formateur supprimera également toutes ses classes et données associées. Continuer ?')) return;

        try {
            const response = await fetch(`${API_URL}/api/admin/teachers/${teacherId}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                fetchTeachers();
                fetchStats();
                alert('Formateur supprimé.');
            }
        } catch (error) {
            console.error('Error deleting teacher:', error);
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    const activeTeachers = teachers.filter(t => t.is_active).length;
    const inactiveTeachers = teachers.filter(t => !t.is_active).length;

    return (
        <div className="p-6 lg:p-8 max-w-6xl mx-auto space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 pb-5">
                <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-blue-700 mb-1">
                        Administration système
                    </p>
                    <h1 className="text-2xl font-semibold tracking-[-0.025em] text-zinc-950">
                        Console d&apos;administration
                    </h1>
                    <p className="text-sm text-zinc-500 mt-1">
                        Gestion des comptes formateurs et indicateurs globaux de la plateforme.
                    </p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="inline-flex items-center gap-2 bg-zinc-950 hover:bg-zinc-800 text-white px-4 py-2.5 rounded-lg text-xs font-medium transition-colors self-start sm:self-auto"
                >
                    <UserPlus size={15} strokeWidth={1.75} />
                    Nouveau formateur
                </button>
            </div>

            {/* Statistiques globales */}
            {stats && (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                    <div className="bg-white rounded-xl border border-zinc-200 p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-zinc-500">Formateurs</span>
                            <Users size={14} strokeWidth={1.75} className="text-zinc-400" />
                        </div>
                        <p className="text-2xl font-mono font-semibold text-zinc-950 tabular-nums">{teachers.length}</p>
                        <p className="text-[11px] font-mono text-zinc-400 mt-1">{activeTeachers} actifs</p>
                    </div>

                    <div className="bg-white rounded-xl border border-zinc-200 p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-zinc-500">Élèves</span>
                            <Users size={14} strokeWidth={1.75} className="text-zinc-400" />
                        </div>
                        <p className="text-2xl font-mono font-semibold text-zinc-950 tabular-nums">{stats.total_students}</p>
                    </div>

                    <div className="bg-white rounded-xl border border-zinc-200 p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-zinc-500">Échéances</span>
                            <CalendarRange size={14} strokeWidth={1.75} className="text-zinc-400" />
                        </div>
                        <p className="text-2xl font-mono font-semibold text-zinc-950 tabular-nums">{stats.total_deadlines}</p>
                    </div>

                    <div className="bg-white rounded-xl border border-zinc-200 p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-zinc-500">Dépôts</span>
                            <FileText size={14} strokeWidth={1.75} className="text-zinc-400" />
                        </div>
                        <p className="text-2xl font-mono font-semibold text-zinc-950 tabular-nums">{stats.total_submissions}</p>
                    </div>

                    <div className="bg-white rounded-xl border border-zinc-200 p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-zinc-500">À corriger</span>
                            <Eye size={14} strokeWidth={1.75} className={stats.pending_reviews > 0 ? 'text-amber-600' : 'text-zinc-400'} />
                        </div>
                        <p className={`text-2xl font-mono font-semibold tabular-nums ${stats.pending_reviews > 0 ? 'text-amber-700' : 'text-zinc-950'}`}>
                            {stats.pending_reviews}
                        </p>
                    </div>

                    <div className="bg-white rounded-xl border border-zinc-200 p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-zinc-500">Moyenne</span>
                            <TrendingUp size={14} strokeWidth={1.75} className="text-blue-700" />
                        </div>
                        <p className="text-2xl font-mono font-semibold text-zinc-950 tabular-nums">
                            {stats.average_grade !== null ? stats.average_grade.toFixed(1) : '—'}
                        </p>
                        <p className="text-[11px] font-mono text-zinc-400 mt-1">sur 20</p>
                    </div>
                </div>
            )}

            {/* Table des formateurs */}
            <div className="bg-white rounded-xl border border-zinc-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
                <div className="px-5 py-3.5 border-b border-zinc-200 flex items-center justify-between bg-zinc-50/60">
                    <div className="flex items-center gap-2">
                        <h2 className="text-sm font-semibold text-zinc-950">Formateurs inscrits</h2>
                        <span className="font-mono text-[11px] bg-white border border-zinc-200 text-zinc-600 px-2 py-0.5 rounded">
                            {teachers.length}
                        </span>
                    </div>
                    {teachers.length > 0 && (
                        <span className="font-mono text-[11px] text-zinc-500">
                            {activeTeachers} actif{activeTeachers > 1 ? 's' : ''}
                            {inactiveTeachers > 0 && ` · ${inactiveTeachers} inactif${inactiveTeachers > 1 ? 's' : ''}`}
                        </span>
                    )}
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 font-mono uppercase text-[11px] tracking-wider">
                            <tr>
                                <th className="px-5 py-3 font-medium">Formateur</th>
                                <th className="px-5 py-3 font-medium">Statut</th>
                                <th className="px-5 py-3 font-medium">Classes</th>
                                <th className="px-5 py-3 font-medium">Élèves</th>
                                <th className="px-5 py-3 font-medium">Inscription</th>
                                <th className="px-5 py-3 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100">
                            {teachers.map((teacher) => (
                                <tr key={teacher.id} className="hover:bg-zinc-50/80 transition-colors">
                                    <td className="px-5 py-3.5 whitespace-nowrap">
                                        <div className="text-sm font-medium text-zinc-950">{teacher.name}</div>
                                        <div className="text-xs font-mono text-zinc-500">{teacher.email}</div>
                                    </td>
                                    <td className="px-5 py-3.5 whitespace-nowrap">
                                        {teacher.is_active ? (
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-md font-medium">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                                                Actif
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md font-medium">
                                                <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
                                                Inactif
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-5 py-3.5 whitespace-nowrap font-mono text-xs text-zinc-700 tabular-nums">
                                        {teacher.class_count}
                                    </td>
                                    <td className="px-5 py-3.5 whitespace-nowrap font-mono text-xs text-zinc-700 tabular-nums">
                                        {teacher.student_count}
                                    </td>
                                    <td className="px-5 py-3.5 whitespace-nowrap font-mono text-xs text-zinc-500">
                                        {formatDate(teacher.created_at)}
                                    </td>
                                    <td className="px-5 py-3.5 whitespace-nowrap text-right">
                                        <div className="inline-flex gap-1.5">
                                            <button
                                                onClick={() => toggleTeacherStatus(teacher.id, teacher.is_active)}
                                                className="p-1.5 bg-white border border-zinc-200 text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 rounded-lg transition-colors"
                                                title={teacher.is_active ? 'Désactiver' : 'Activer'}
                                            >
                                                {teacher.is_active ? <UserX size={15} strokeWidth={1.75} /> : <UserCheck size={15} strokeWidth={1.75} />}
                                            </button>
                                            <button
                                                onClick={() => deleteTeacher(teacher.id)}
                                                className="p-1.5 bg-white border border-zinc-200 text-zinc-500 hover:text-red-700 hover:border-red-200 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Supprimer"
                                            >
                                                <Trash2 size={15} strokeWidth={1.75} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {teachers.length === 0 && (
                        <div className="text-center py-12">
                            <Users size={32} strokeWidth={1.5} className="mx-auto text-zinc-300 mb-3" />
                            <p className="text-sm text-zinc-600">Aucun formateur inscrit</p>
                            <p className="text-xs text-zinc-400 mt-1">Créez le premier compte formateur pour démarrer.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Créer un formateur */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-zinc-950/50 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl border border-zinc-200 shadow-xl max-w-md w-full overflow-hidden">
                        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
                            <h2 className="text-base font-semibold text-zinc-950">Nouveau formateur</h2>
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className="p-1.5 text-zinc-400 hover:text-zinc-700 rounded-lg hover:bg-zinc-100"
                            >
                                <X size={16} strokeWidth={1.75} />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                                    Nom complet *
                                </label>
                                <input
                                    type="text"
                                    value={newTeacher.name}
                                    onChange={(e) => setNewTeacher({ ...newTeacher, name: e.target.value })}
                                    className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 outline-none"
                                    placeholder="Jean Dupont"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                                    Email professionnel *
                                </label>
                                <input
                                    type="email"
                                    value={newTeacher.email}
                                    onChange={(e) => setNewTeacher({ ...newTeacher, email: e.target.value })}
                                    className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 outline-none"
                                    placeholder="formateur@etablissement.fr"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                                    Mot de passe initial *
                                </label>
                                <input
                                    type="password"
                                    value={newTeacher.password}
                                    onChange={(e) => setNewTeacher({ ...newTeacher, password: e.target.value })}
                                    className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 outline-none"
                                    placeholder="••••••••••••"
                                />
                                <p className="text-[11px] text-zinc-400 mt-1">
                                    Le formateur pourra le modifier ultérieurement.
                                </p>
                            </div>
                        </div>

                        <div className="px-6 py-4 bg-zinc-50 border-t border-zinc-200 flex justify-end gap-2">
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className="px-4 py-2 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={createTeacher}
                                disabled={!newTeacher.name || !newTeacher.email || !newTeacher.password || loading}
                                className="px-4 py-2 text-xs font-medium bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Création...' : 'Créer le compte'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
