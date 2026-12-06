import React, { useState, useEffect } from 'react';
import {
    CalendarRange, Plus, Trash2, FileText, Clock, Filter,
    Presentation, ClipboardList, FileCheck, Paperclip, Folder, X
} from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface Deadline {
    id: number;
    title: string;
    description: string | null;
    document_type: string;
    due_date: string;
    exam_type: string | null;
    is_mandatory: boolean;
    created_at: string;
    submissions_count: number;
}

const DOCUMENT_TYPES = [
    { value: 'diaporama', label: 'Diaporama', icon: Presentation },
    { value: 'compte_rendu_hebdo', label: 'Compte rendu hebdomadaire', icon: FileText },
    { value: 'fiche_activite', label: 'Fiche d\'activité', icon: ClipboardList },
    { value: 'attestation_stage', label: 'Attestation de stage', icon: FileCheck },
    { value: 'annexes', label: 'Annexes', icon: Paperclip },
    { value: 'autre', label: 'Autre document', icon: Folder }
];

const EXAM_TYPES = [
    { value: 'ALL', label: 'Tous les examens' },
    { value: 'E4', label: 'E4 uniquement' },
    { value: 'E6', label: 'E6 uniquement' }
];

export default function PlanningManager() {
    const [deadlines, setDeadlines] = useState<Deadline[]>([]);
    const [filteredDeadlines, setFilteredDeadlines] = useState<Deadline[]>([]);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [filterExam, setFilterExam] = useState<string>('ALL');
    const [showUpcomingOnly, setShowUpcomingOnly] = useState(true);

    const [newDeadline, setNewDeadline] = useState({
        title: '',
        description: '',
        document_type: 'compte_rendu_hebdo',
        due_date: '',
        exam_type: 'ALL',
        is_mandatory: true
    });

    useEffect(() => {
        fetchDeadlines();
    }, []);

    useEffect(() => {
        filterDeadlines();
    }, [deadlines, filterExam, showUpcomingOnly]);

    const fetchDeadlines = async () => {
        try {
            const response = await fetch(`${API_URL}/api/deadlines`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                setDeadlines(data);
            }
        } catch (error) {
            console.error('Error fetching deadlines:', error);
        }
    };

    const filterDeadlines = () => {
        let filtered = [...deadlines];

        if (filterExam !== 'ALL') {
            filtered = filtered.filter(d => d.exam_type === filterExam || d.exam_type === 'ALL');
        }

        if (showUpcomingOnly) {
            const today = new Date().toISOString().split('T')[0];
            filtered = filtered.filter(d => d.due_date >= today);
        }

        filtered.sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime());
        setFilteredDeadlines(filtered);
    };

    const createDeadline = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/api/deadlines`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(newDeadline)
            });

            if (response.ok) {
                setShowCreateModal(false);
                setNewDeadline({
                    title: '',
                    description: '',
                    document_type: 'compte_rendu_hebdo',
                    due_date: '',
                    exam_type: 'ALL',
                    is_mandatory: true
                });
                fetchDeadlines();
            } else {
                const errorData = await response.json().catch(() => ({}));
                console.error('API Error:', errorData);
                alert(`Erreur: ${errorData.detail || "Le serveur a renvoyé une erreur (" + response.status + ")"}`);
            }
        } catch (error) {
            console.error('Error creating deadline:', error);
            alert("Erreur réseau ou serveur inaccessible.");
        } finally {
            setLoading(false);
        }
    };

    const deleteDeadline = async (deadlineId: number) => {
        if (!confirm('Êtes-vous sûr de vouloir supprimer cette échéance ?')) return;

        try {
            const response = await fetch(`${API_URL}/api/deadlines/${deadlineId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (response.ok) {
                fetchDeadlines();
            }
        } catch (error) {
            console.error('Error deleting deadline:', error);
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

    const isOverdue = (dueDate: string) => {
        return new Date(dueDate) < new Date();
    };

    const getDaysUntil = (dueDate: string) => {
        const today = new Date();
        const due = new Date(dueDate);
        const diffTime = due.getTime() - today.getTime();
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    };

    const getDocumentMeta = (type: string) => {
        return DOCUMENT_TYPES.find(dt => dt.value === type) || DOCUMENT_TYPES[5];
    };

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 pb-5">
                <div>
                    <p className="font-mono text-xs uppercase tracking-[0.16em] text-blue-700 mb-1">
                        Calendrier pédagogique
                    </p>
                    <h1 className="text-2xl font-semibold tracking-[-0.025em] text-zinc-950">
                        Planning annuel
                    </h1>
                    <p className="text-sm text-zinc-500 mt-1">
                        Programmez les dates limites de dépôt E4 et E6 pour vos étudiants.
                    </p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-blue-700 text-white text-xs font-medium hover:bg-blue-800 transition-colors self-start sm:self-auto"
                >
                    <Plus size={15} strokeWidth={1.75} />
                    Nouvelle échéance
                </button>
            </div>

            {/* Filtres */}
            <div className="bg-white rounded-xl border border-zinc-200 px-4 py-3 flex flex-wrap gap-4 items-center">
                <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-500">
                    <Filter size={14} strokeWidth={1.75} />
                    <span>Filtres</span>
                </div>

                <select
                    value={filterExam}
                    onChange={(e) => setFilterExam(e.target.value)}
                    className="bg-zinc-50 border border-zinc-200 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-700 focus:border-blue-700 outline-none"
                >
                    {EXAM_TYPES.map(type => (
                        <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                </select>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-zinc-700">
                    <input
                        type="checkbox"
                        checked={showUpcomingOnly}
                        onChange={(e) => setShowUpcomingOnly(e.target.checked)}
                        className="w-4 h-4 rounded border-zinc-300"
                    />
                    <span>À venir uniquement</span>
                </label>

                <div className="ml-auto font-mono text-xs text-zinc-500 bg-zinc-100 border border-zinc-200 px-2.5 py-1 rounded-md">
                    {filteredDeadlines.length} échéance{filteredDeadlines.length > 1 ? 's' : ''}
                </div>
            </div>

            {/* Grille des échéances */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredDeadlines.map((deadline) => {
                    const daysUntil = getDaysUntil(deadline.due_date);
                    const overdue = isOverdue(deadline.due_date);
                    const docMeta = getDocumentMeta(deadline.document_type);
                    const DocIcon = docMeta.icon;

                    return (
                        <div
                            key={deadline.id}
                            className={`bg-white rounded-xl p-5 border transition-colors relative group flex flex-col justify-between shadow-[0_1px_2px_rgba(0,0,0,0.03)] ${
                                overdue
                                    ? 'border-red-200'
                                    : daysUntil <= 7
                                        ? 'border-amber-200'
                                        : 'border-zinc-200 hover:border-zinc-300'
                            }`}
                        >
                            <div>
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-lg bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-700">
                                            <DocIcon size={15} strokeWidth={1.75} />
                                        </div>
                                        <span className="text-xs font-medium text-zinc-500">{docMeta.label}</span>
                                    </div>
                                    <button
                                        onClick={() => deleteDeadline(deadline.id)}
                                        className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                        title="Supprimer"
                                    >
                                        <Trash2 size={14} strokeWidth={1.75} />
                                    </button>
                                </div>

                                <h3 className="text-sm font-semibold text-zinc-950 mb-1.5 leading-snug">{deadline.title}</h3>
                                {deadline.description && (
                                    <p className="text-xs text-zinc-500 mb-4 line-clamp-2 leading-relaxed">{deadline.description}</p>
                                )}

                                <div className="space-y-2 py-3 border-y border-zinc-100 text-xs">
                                    <div className="flex items-center justify-between">
                                        <span className="inline-flex items-center gap-1.5 text-zinc-500">
                                            <CalendarRange size={13} strokeWidth={1.75} />
                                            Date limite
                                        </span>
                                        <span className={`font-mono font-medium ${overdue ? 'text-red-700' : 'text-zinc-900'}`}>
                                            {formatDate(deadline.due_date)}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="inline-flex items-center gap-1.5 text-zinc-500">
                                            <Clock size={13} strokeWidth={1.75} />
                                            Délai
                                        </span>
                                        {overdue ? (
                                            <span className="font-mono font-medium text-red-700">Échue</span>
                                        ) : (
                                            <span className={`font-mono font-medium ${daysUntil <= 7 ? 'text-amber-700' : 'text-emerald-700'}`}>
                                                {daysUntil === 0 ? "Aujourd'hui" : `J-${daysUntil}`}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="pt-3.5 flex items-center justify-between">
                                <span className="font-mono text-xs text-zinc-500">
                                    <strong className="text-zinc-900">{deadline.submissions_count}</strong> dépôt{deadline.submissions_count > 1 ? 's' : ''}
                                </span>
                                <div className="flex gap-1.5">
                                    {deadline.exam_type && deadline.exam_type !== 'ALL' && (
                                        <span className="px-2 py-0.5 bg-zinc-900 text-white font-mono text-[0.7rem] font-medium rounded">
                                            {deadline.exam_type}
                                        </span>
                                    )}
                                    {deadline.is_mandatory && (
                                        <span className="px-2 py-0.5 bg-red-50 border border-red-200 text-red-700 font-mono text-[0.7rem] font-medium rounded">
                                            Obligatoire
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {filteredDeadlines.length === 0 && (
                <div className="text-center py-14 bg-white rounded-xl border border-dashed border-zinc-300">
                    <CalendarRange size={30} strokeWidth={1.5} className="mx-auto text-zinc-300 mb-3" />
                    <h2 className="text-sm font-semibold text-zinc-900 mb-1">Aucune échéance</h2>
                    <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                        {showUpcomingOnly ? 'Toutes les échéances à venir sont à jour.' : 'Planifiez votre première échéance pédagogique.'}
                    </p>
                </div>
            )}

            {/* Modal Créer une échéance */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-zinc-950/50 backdrop-blur-[2px] flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-xl border border-zinc-200 shadow-xl max-w-lg w-full overflow-hidden">
                        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
                            <div>
                                <h2 className="text-base font-semibold text-zinc-950">Nouvelle échéance</h2>
                                <p className="text-xs text-zinc-500 mt-0.5">Planning BTS NDRC</p>
                            </div>
                            <button onClick={() => setShowCreateModal(false)} className="p-1.5 text-zinc-400 hover:text-zinc-700 rounded-lg hover:bg-zinc-100">
                                <X size={16} strokeWidth={1.75} />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-zinc-700 mb-1.5">Titre de l&apos;échéance *</label>
                                <input
                                    type="text"
                                    value={newDeadline.title}
                                    onChange={(e) => setNewDeadline({ ...newDeadline, title: e.target.value })}
                                    className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 outline-none"
                                    placeholder="Ex: Dossier professionnel E6"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-zinc-700 mb-1.5">Type de document *</label>
                                    <select
                                        value={newDeadline.document_type}
                                        onChange={(e) => setNewDeadline({ ...newDeadline, document_type: e.target.value })}
                                        className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:border-blue-700 outline-none"
                                    >
                                        {DOCUMENT_TYPES.map(type => (
                                            <option key={type.value} value={type.value}>{type.label}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-zinc-700 mb-1.5">Date limite *</label>
                                    <input
                                        type="date"
                                        value={newDeadline.due_date}
                                        onChange={(e) => setNewDeadline({ ...newDeadline, due_date: e.target.value })}
                                        className="w-full px-3 py-2 text-sm font-mono bg-white border border-zinc-200 rounded-lg focus:border-blue-700 outline-none"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-zinc-700 mb-1.5">Épreuve concernée</label>
                                <select
                                    value={newDeadline.exam_type}
                                    onChange={(e) => setNewDeadline({ ...newDeadline, exam_type: e.target.value })}
                                    className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:border-blue-700 outline-none"
                                >
                                    {EXAM_TYPES.map(type => (
                                        <option key={type.value} value={type.value}>{type.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-zinc-700 mb-1.5">Consignes</label>
                                <textarea
                                    value={newDeadline.description}
                                    onChange={(e) => setNewDeadline({ ...newDeadline, description: e.target.value })}
                                    className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:border-blue-700 outline-none min-h-[88px] resize-none"
                                    placeholder="Précisez les attendus ou le format du livrable..."
                                />
                            </div>

                            <label className="flex items-center gap-2.5 cursor-pointer pt-1">
                                <input
                                    type="checkbox"
                                    checked={newDeadline.is_mandatory}
                                    onChange={(e) => setNewDeadline({ ...newDeadline, is_mandatory: e.target.checked })}
                                    className="w-4 h-4 rounded border-zinc-300"
                                />
                                <span className="text-xs font-medium text-zinc-700">Rendu obligatoire</span>
                            </label>
                        </div>

                        <div className="px-6 py-4 bg-zinc-50 border-t border-zinc-200 flex justify-end gap-2">
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className="px-4 py-2 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={createDeadline}
                                disabled={!newDeadline.title || !newDeadline.due_date || loading}
                                className="px-4 py-2 text-xs font-medium bg-blue-700 text-white rounded-lg hover:bg-blue-800 disabled:opacity-50"
                            >
                                {loading ? 'Création...' : 'Créer l\'échéance'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
