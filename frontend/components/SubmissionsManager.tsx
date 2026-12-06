import React, { useState, useEffect, useMemo } from 'react';
import {
    FileText, Search, Eye, CheckCircle2, Clock,
    AlertCircle, User, Calendar, ExternalLink, X
} from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface Submission {
    id: number;
    student_id: number;
    deadline_id: number | null;
    file_url: string | null;
    file_name: string | null;
    submitted_at: string;
    status: string;
    grade: number | null;
    feedback: string | null;
    student_name: string | null;
    deadline_title: string | null;
    submission_type?: string | null;
    exam_type?: string | null;
}

interface SubmissionsManagerProps {
    examFilter?: 'E4' | 'E6' | 'ALL';
}

export default function SubmissionsManager({ examFilter = 'ALL' }: SubmissionsManagerProps) {
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [deadlineExamMap, setDeadlineExamMap] = useState<Record<number, string>>({});
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [includeCommon, setIncludeCommon] = useState(false);
    const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
    const [showReviewModal, setShowReviewModal] = useState(false);

    const [reviewData, setReviewData] = useState({
        status: 'reviewed',
        grade: '',
        feedback: ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        const headers = {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
        };
        try {
            const [subRes, dlRes] = await Promise.all([
                fetch(`${API_URL}/api/tracking/submissions`, { headers }),
                fetch(`${API_URL}/api/deadlines`, { headers }).catch(() => null),
            ]);

            if (dlRes && dlRes.ok) {
                const deadlines = await dlRes.json();
                const map: Record<number, string> = {};
                deadlines.forEach((d: any) => {
                    if (d.id && d.exam_type) map[d.id] = d.exam_type;
                });
                setDeadlineExamMap(map);
            }

            if (subRes.ok) {
                const data = await subRes.json();
                setSubmissions(data);
            }
        } catch (error) {
            console.error('Error fetching submissions:', error);
        } finally {
            setLoading(false);
        }
    };

    const resolveExamBlock = (s: Submission): 'E4' | 'E6' | 'ALL' => {
        if (s.exam_type === 'E4' || s.submission_type === 'E4_SITUATION') return 'E4';
        if (s.exam_type === 'E6' || s.submission_type === 'E6_CR') return 'E6';
        if (s.deadline_id && deadlineExamMap[s.deadline_id]) {
            const fromDl = deadlineExamMap[s.deadline_id];
            if (fromDl === 'E4' || fromDl === 'E6') return fromDl;
        }
        const haystack = `${s.deadline_title || ''} ${s.file_name || ''}`.toUpperCase();
        if (/\bE4\b/.test(haystack)) return 'E4';
        if (/\bE6\b/.test(haystack)) return 'E6';
        return 'ALL';
    };

    const handleReview = (submission: Submission) => {
        setSelectedSubmission(submission);
        setReviewData({
            status: submission.status || 'reviewed',
            grade: submission.grade?.toString() || '',
            feedback: submission.feedback || ''
        });
        setShowReviewModal(true);
    };

    const submitReview = async () => {
        if (!selectedSubmission) return;

        try {
            const response = await fetch(`${API_URL}/api/tracking/submissions/${selectedSubmission.id}/review`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    status: reviewData.status,
                    grade: reviewData.grade ? parseFloat(reviewData.grade) : null,
                    feedback: reviewData.feedback
                })
            });

            if (response.ok) {
                setShowReviewModal(false);
                fetchData();
                alert('Évaluation enregistrée.');
            }
        } catch (error) {
            console.error('Error submitting review:', error);
            alert('Erreur lors de l\'enregistrement');
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'approved': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
            case 'rejected': return 'bg-red-50 text-red-700 border-red-200';
            case 'reviewed': return 'bg-blue-50 text-blue-700 border-blue-200';
            default: return 'bg-amber-50 text-amber-700 border-amber-200';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'approved': return <CheckCircle2 size={12} strokeWidth={1.75} />;
            case 'rejected': return <AlertCircle size={12} strokeWidth={1.75} />;
            case 'reviewed': return <Eye size={12} strokeWidth={1.75} />;
            default: return <Clock size={12} strokeWidth={1.75} />;
        }
    };

    const commonCount = useMemo(
        () => submissions.filter(s => resolveExamBlock(s) === 'ALL').length,
        [submissions, deadlineExamMap]
    );

    const filteredSubmissions = submissions.filter(s => {
        const block = resolveExamBlock(s);
        const matchesBlock =
            examFilter === 'ALL'
                ? true
                : block === examFilter || (includeCommon && block === 'ALL');

        const matchesSearch =
            (s.student_name?.toLowerCase().includes(searchTerm.toLowerCase()) || false) ||
            (s.deadline_title?.toLowerCase().includes(searchTerm.toLowerCase()) || false) ||
            (s.file_name?.toLowerCase().includes(searchTerm.toLowerCase()) || false);

        const matchesStatus = statusFilter === 'all' || s.status === statusFilter;

        return matchesBlock && matchesSearch && matchesStatus;
    });

    const reviewStatusOptions = [
        { id: 'reviewed', label: 'Relu', icon: Eye, activeClass: 'bg-blue-50 border-blue-700 text-blue-700' },
        { id: 'approved', label: 'Approuvé', icon: CheckCircle2, activeClass: 'bg-emerald-50 border-emerald-600 text-emerald-700' },
        { id: 'rejected', label: 'À reprendre', icon: AlertCircle, activeClass: 'bg-red-50 border-red-600 text-red-700' }
    ];

    const headerMeta = {
        E4: {
            eyebrow: 'Bloc E4 · Relation Client & Négociation',
            title: 'Documents déposés — E4',
            subtitle: 'Fiches de situation et livrables rattachés à l\'épreuve E4.'
        },
        E6: {
            eyebrow: 'Bloc E6 · Animation de Réseaux',
            title: 'Documents déposés — E6',
            subtitle: 'Comptes-rendus et dossiers rattachés à l\'épreuve E6.'
        },
        ALL: {
            eyebrow: 'Correction & archivage',
            title: 'Documents déposés',
            subtitle: 'Consultez, notez et validez les livrables remis par vos élèves.'
        }
    }[examFilter];

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-200 pb-5">
                <div>
                    <p className="font-mono text-xs uppercase tracking-[0.16em] text-blue-700 mb-1">
                        {headerMeta.eyebrow}
                    </p>
                    <h1 className="text-2xl font-semibold tracking-[-0.025em] text-zinc-950">
                        {headerMeta.title}
                    </h1>
                    <p className="text-sm text-zinc-500 mt-1">
                        {headerMeta.subtitle}
                    </p>
                </div>

                <div className="flex bg-zinc-100 p-1 rounded-lg border border-zinc-200/80 self-start md:self-auto overflow-x-auto max-w-full">
                    {['all', 'pending', 'reviewed', 'approved'].map((status) => (
                        <button
                            key={status}
                            onClick={() => setStatusFilter(status)}
                            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                                statusFilter === status
                                    ? 'bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                                    : 'text-zinc-500 hover:text-zinc-900'
                            }`}
                        >
                            {status === 'all' ? 'Tous' : status === 'pending' ? 'À corriger' : status === 'reviewed' ? 'Relus' : 'Approuvés'}
                        </button>
                    ))}
                </div>
            </div>

            {/* Recherche & option communs */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={16} strokeWidth={1.75} />
                    <input
                        type="text"
                        placeholder={`Rechercher un étudiant ou un document ${examFilter !== 'ALL' ? examFilter : ''}...`}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white rounded-xl border border-zinc-200 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 outline-none transition-all"
                    />
                </div>
                {examFilter !== 'ALL' && commonCount > 0 && (
                    <label className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-white border border-zinc-200 rounded-xl text-xs font-medium text-zinc-600 cursor-pointer shrink-0 hover:bg-zinc-50">
                        <input
                            type="checkbox"
                            checked={includeCommon}
                            onChange={(e) => setIncludeCommon(e.target.checked)}
                            className="w-3.5 h-3.5 rounded border-zinc-300"
                        />
                        <span>Inclure non classés ({commonCount})</span>
                    </label>
                )}
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-20">
                    <div className="w-6 h-6 border-2 border-blue-700 border-t-transparent rounded-full animate-spin mb-3" />
                    <p className="text-xs font-mono text-zinc-500 uppercase tracking-wider">Chargement...</p>
                </div>
            ) : filteredSubmissions.length === 0 ? (
                <div className="text-center py-14 bg-white rounded-xl border border-dashed border-zinc-300">
                    <FileText size={30} strokeWidth={1.5} className="mx-auto text-zinc-300 mb-3" />
                    <h2 className="text-sm font-semibold text-zinc-900 mb-1">
                        Aucun document {examFilter !== 'ALL' ? examFilter : ''}
                    </h2>
                    <p className="text-xs text-zinc-500">
                        Aucune soumission ne correspond à ce bloc ou aux filtres actifs.
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filteredSubmissions.map((submission) => {
                        const block = resolveExamBlock(submission);
                        return (
                            <div
                                key={submission.id}
                                className="bg-white rounded-xl p-5 border border-zinc-200 hover:border-zinc-300 transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                            >
                                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                                            <span className={`px-2 py-0.5 rounded font-mono text-[0.7rem] font-semibold border ${
                                                block === 'E4'
                                                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                                                    : block === 'E6'
                                                        ? 'bg-zinc-900 text-white border-zinc-900'
                                                        : 'bg-zinc-100 text-zinc-600 border-zinc-200'
                                            }`}>
                                                {block === 'ALL' ? 'COMMUN' : block}
                                            </span>
                                            <span className={`px-2 py-0.5 rounded-md text-xs font-medium border inline-flex items-center gap-1.5 ${getStatusStyle(submission.status)}`}>
                                                {getStatusIcon(submission.status)}
                                                {submission.status === 'pending' ? 'En attente' :
                                                    submission.status === 'reviewed' ? 'Relu' :
                                                        submission.status === 'approved' ? 'Approuvé' : 'À reprendre'}
                                            </span>
                                            <span className="font-mono text-xs text-zinc-400">
                                                {submission.deadline_title || 'Sans échéance'}
                                            </span>
                                        </div>
                                        <h3 className="text-sm font-semibold text-zinc-950 truncate">
                                            {submission.file_name || 'Document sans nom'}
                                        </h3>
                                        <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-zinc-500">
                                            <span className="inline-flex items-center gap-1.5 font-medium text-zinc-700">
                                                <User size={13} strokeWidth={1.75} className="text-zinc-400" />
                                                {submission.student_name}
                                            </span>
                                            <span className="inline-flex items-center gap-1.5 font-mono text-xs">
                                                <Calendar size={12} strokeWidth={1.75} className="text-zinc-400" />
                                                {formatDate(submission.submitted_at)}
                                            </span>
                                        </div>
                                    </div>

                                    {submission.grade !== null && (
                                        <div className="lg:px-5 lg:border-l border-zinc-200">
                                            <p className="font-mono text-[0.7rem] text-zinc-400 uppercase tracking-wider">Note</p>
                                            <p className="font-mono text-lg font-semibold text-zinc-950 tabular-nums">
                                                {submission.grade}<span className="text-xs font-normal text-zinc-400">/20</span>
                                            </p>
                                        </div>
                                    )}

                                    <div className="flex items-center gap-2 lg:ml-auto">
                                        {submission.file_url && (
                                            <a
                                                href={`${API_URL}${submission.file_url}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="p-2 bg-white border border-zinc-200 text-zinc-600 rounded-lg hover:bg-zinc-50 hover:text-zinc-950 transition-colors"
                                                title="Ouvrir le document"
                                            >
                                                <ExternalLink size={15} strokeWidth={1.75} />
                                            </a>
                                        )}
                                        <button
                                            onClick={() => handleReview(submission)}
                                            className="px-3.5 py-2 bg-zinc-950 text-white text-xs font-medium rounded-lg hover:bg-zinc-800 transition-colors inline-flex items-center gap-1.5"
                                        >
                                            <Eye size={14} strokeWidth={1.75} />
                                            {submission.grade !== null ? 'Modifier' : 'Évaluer'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Modal de notation */}
            {showReviewModal && selectedSubmission && (
                <div className="fixed inset-0 bg-zinc-950/50 backdrop-blur-[2px] flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-xl border border-zinc-200 shadow-xl max-w-md w-full overflow-hidden">
                        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
                            <div>
                                <h2 className="text-base font-semibold text-zinc-950">Évaluer le document</h2>
                                <p className="text-xs text-zinc-500 mt-0.5">{selectedSubmission.student_name}</p>
                            </div>
                            <button onClick={() => setShowReviewModal(false)} className="p-1.5 text-zinc-400 hover:text-zinc-700 rounded-lg hover:bg-zinc-100">
                                <X size={16} strokeWidth={1.75} />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-zinc-700 mb-2">Statut</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {reviewStatusOptions.map((s) => (
                                        <button
                                            key={s.id}
                                            type="button"
                                            onClick={() => setReviewData({ ...reviewData, status: s.id })}
                                            className={`flex flex-col items-center gap-1.5 py-2.5 px-2 rounded-lg border text-xs font-medium transition-colors ${
                                                reviewData.status === s.id
                                                    ? s.activeClass
                                                    : 'border-zinc-200 bg-white text-zinc-500 hover:bg-zinc-50'
                                            }`}
                                        >
                                            <s.icon size={15} strokeWidth={1.75} />
                                            <span>{s.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-zinc-700 mb-1.5">Note (facultatif)</label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        min="0"
                                        max="20"
                                        step="0.5"
                                        value={reviewData.grade}
                                        onChange={(e) => setReviewData({ ...reviewData, grade: e.target.value })}
                                        className="w-full px-3 py-2 text-sm font-mono bg-white border border-zinc-200 rounded-lg focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 outline-none"
                                        placeholder="15.5"
                                    />
                                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-xs text-zinc-400">/ 20</span>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-zinc-700 mb-1.5">Commentaire</label>
                                <textarea
                                    value={reviewData.feedback}
                                    onChange={(e) => setReviewData({ ...reviewData, feedback: e.target.value })}
                                    className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 outline-none min-h-[100px] resize-none"
                                    placeholder="Points forts et axes d'amélioration..."
                                />
                            </div>
                        </div>

                        <div className="px-6 py-4 bg-zinc-50 border-t border-zinc-200 flex justify-end gap-2">
                            <button
                                onClick={() => setShowReviewModal(false)}
                                className="px-4 py-2 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={submitReview}
                                className="px-4 py-2 text-xs font-medium bg-blue-700 text-white rounded-lg hover:bg-blue-800"
                            >
                                Enregistrer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
