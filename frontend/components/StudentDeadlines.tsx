import React, { useState, useEffect } from 'react';
import {
    CalendarRange, Upload, FileText, CheckCircle2, Clock,
    AlertCircle, Download, Eye, MessageSquare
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
}

interface Submission {
    id: number;
    deadline_id: number;
    file_url: string | null;
    file_name: string | null;
    submitted_at: string;
    status: string;
    grade: number | null;
    feedback: string | null;
    deadline_title: string | null;
}

export default function StudentDeadlines() {
    const [deadlines, setDeadlines] = useState<Deadline[]>([]);
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploadingFor, setUploadingFor] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<'upcoming' | 'submitted'>('upcoming');
    const [examFilter, setExamFilter] = useState<'ALL' | 'E4' | 'E6'>('ALL');

    useEffect(() => {
        fetchDeadlines();
        fetchSubmissions();
    }, []);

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

    const fetchSubmissions = async () => {
        try {
            const response = await fetch(`${API_URL}/api/tracking/submissions`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                setSubmissions(data);
            }
        } catch (error) {
            console.error('Error fetching submissions:', error);
        }
    };

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>, deadlineId: number) => {
        const file = event.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            setUploadingFor(deadlineId);
        }
    };

    const submitDocument = async (deadlineId: number) => {
        if (!selectedFile) return;

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('file', selectedFile);

            const uploadResponse = await fetch(`${API_URL}/api/tracking/submissions/upload`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: formData
            });

            if (!uploadResponse.ok) {
                const errData = await uploadResponse.json().catch(() => ({}));
                alert(`Erreur upload : ${errData.detail || uploadResponse.statusText}`);
                return;
            }

            const uploadData = await uploadResponse.json();

            const submitResponse = await fetch(`${API_URL}/api/tracking/submissions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    deadline_id: deadlineId,
                    file_url: uploadData.file_url,
                    file_name: uploadData.file_name
                })
            });

            if (submitResponse.ok) {
                setSelectedFile(null);
                setUploadingFor(null);
                await fetchSubmissions();
                await fetchDeadlines();
                setActiveTab('submitted');
                alert('Document soumis avec succès.');
            } else {
                const errData = await submitResponse.json().catch(() => ({}));
                alert(`Erreur : ${errData.detail || 'La soumission a échoué.'}`);
            }
        } catch (error) {
            console.error('Error submitting document:', error);
            alert('Erreur réseau. Vérifiez votre connexion et réessayez.');
        } finally {
            setLoading(false);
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

    const getDaysUntil = (dueDate: string) => {
        const today = new Date();
        const due = new Date(dueDate);
        const diffTime = due.getTime() - today.getTime();
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    };

    const isSubmitted = (deadlineId: number) => {
        return submissions.some(s => s.deadline_id === deadlineId);
    };

    const getStatusBadge = (status: string) => {
        const badges = {
            'pending': { style: 'bg-amber-50 text-amber-700 border-amber-200', label: 'En attente', icon: Clock },
            'reviewed': { style: 'bg-blue-50 text-blue-700 border-blue-200', label: 'Relu', icon: Eye },
            'approved': { style: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Approuvé', icon: CheckCircle2 },
            'rejected': { style: 'bg-red-50 text-red-700 border-red-200', label: 'À reprendre', icon: AlertCircle }
        };
        const badge = badges[status as keyof typeof badges] || badges.pending;
        const Icon = badge.icon;
        return (
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 border text-xs rounded-md font-medium ${badge.style}`}>
                <Icon size={12} strokeWidth={1.75} />
                {badge.label}
            </span>
        );
    };

    const matchesExam = (examType: string | null | undefined) => {
        if (examFilter === 'ALL') return true;
        return examType === examFilter || examType === 'ALL' || !examType;
    };

    const upcomingDeadlines = deadlines.filter(d => !isSubmitted(d.id) && matchesExam(d.exam_type));
    const submittedDeadlines = [...submissions]
        .filter(s => {
            if (examFilter === 'ALL') return true;
            const dl = deadlines.find(d => d.id === s.deadline_id);
            return matchesExam(dl?.exam_type);
        })
        .sort((a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime());

    return (
        <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 pb-5">
                <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-blue-700 mb-1">
                        Calendrier &amp; dépôts
                    </p>
                    <h1 className="text-2xl font-semibold tracking-[-0.025em] text-zinc-950">
                        Mes échéances
                    </h1>
                    <p className="text-sm text-zinc-500 mt-1">
                        Déposez vos documents attendus et suivez vos évaluations.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                    <div className="flex bg-zinc-100 p-1 rounded-lg border border-zinc-200/80">
                        {(['ALL', 'E4', 'E6'] as const).map(code => (
                            <button
                                key={code}
                                onClick={() => setExamFilter(code)}
                                className={`px-2.5 py-1.5 rounded-md font-mono text-xs font-medium transition-all ${
                                    examFilter === code
                                        ? 'bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)] font-semibold'
                                        : 'text-zinc-500 hover:text-zinc-900'
                                }`}
                            >
                                {code === 'ALL' ? 'Tous' : code}
                            </button>
                        ))}
                    </div>

                    <div className="flex bg-zinc-100 p-1 rounded-lg border border-zinc-200/80">
                        <button
                            onClick={() => setActiveTab('upcoming')}
                            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-medium transition-all ${
                                activeTab === 'upcoming'
                                    ? 'bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                                    : 'text-zinc-500 hover:text-zinc-900'
                            }`}
                        >
                            <Clock size={14} strokeWidth={1.75} />
                            À rendre ({upcomingDeadlines.length})
                        </button>
                        <button
                            onClick={() => setActiveTab('submitted')}
                            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-medium transition-all ${
                                activeTab === 'submitted'
                                    ? 'bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                                    : 'text-zinc-500 hover:text-zinc-900'
                            }`}
                        >
                            <CheckCircle2 size={14} strokeWidth={1.75} />
                            Rendus ({submittedDeadlines.length})
                        </button>
                    </div>
                </div>
            </div>

            {/* À rendre */}
            {activeTab === 'upcoming' && (
                <div className="space-y-3">
                    {upcomingDeadlines.length === 0 ? (
                        <div className="text-center py-14 bg-white rounded-xl border border-zinc-200">
                            <CheckCircle2 size={32} strokeWidth={1.5} className="mx-auto text-emerald-600 mb-3" />
                            <p className="text-sm font-medium text-zinc-900">Tous vos documents sont à jour.</p>
                            <p className="text-xs text-zinc-500 mt-1">Aucune échéance en attente pour le moment.</p>
                        </div>
                    ) : (
                        upcomingDeadlines.map((deadline) => {
                            const daysUntil = getDaysUntil(deadline.due_date);
                            const isUrgent = daysUntil <= 3;
                            const isOverdue = daysUntil < 0;

                            return (
                                <div
                                    key={deadline.id}
                                    className={`bg-white rounded-xl border p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] ${
                                        isOverdue
                                            ? 'border-red-200'
                                            : isUrgent
                                                ? 'border-amber-200'
                                                : 'border-zinc-200'
                                    }`}
                                >
                                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
                                        <div className="space-y-1.5">
                                            <h3 className="text-base font-semibold text-zinc-950">
                                                {deadline.title}
                                            </h3>
                                            {deadline.description && (
                                                <p className="text-xs text-zinc-500 leading-relaxed">{deadline.description}</p>
                                            )}
                                            <div className="flex flex-wrap items-center gap-2 pt-1">
                                                <span className={`inline-flex items-center gap-1.5 font-mono text-xs ${isOverdue ? 'text-red-700 font-medium' : 'text-zinc-600'}`}>
                                                    <CalendarRange size={13} strokeWidth={1.75} className="text-zinc-400" />
                                                    {formatDate(deadline.due_date)}
                                                </span>
                                                {!isOverdue ? (
                                                    <span className={`px-2 py-0.5 rounded font-mono text-[11px] font-medium border ${
                                                        isUrgent
                                                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                                                            : 'bg-zinc-100 text-zinc-700 border-zinc-200'
                                                    }`}>
                                                        {daysUntil === 0 ? "Aujourd'hui" : `J-${daysUntil}`}
                                                    </span>
                                                ) : (
                                                    <span className="px-2 py-0.5 bg-red-50 text-red-700 border border-red-200 rounded font-mono text-[11px] font-medium inline-flex items-center gap-1">
                                                        <AlertCircle size={11} strokeWidth={1.75} />
                                                        En retard
                                                    </span>
                                                )}
                                                {deadline.exam_type && deadline.exam_type !== 'ALL' && (
                                                    <span className="px-2 py-0.5 bg-zinc-900 text-white rounded font-mono text-[10px] font-medium">
                                                        {deadline.exam_type}
                                                    </span>
                                                )}
                                                {deadline.is_mandatory && (
                                                    <span className="px-2 py-0.5 bg-red-50 text-red-700 border border-red-200 rounded font-mono text-[10px] font-medium">
                                                        Obligatoire
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-2 items-center pt-3 border-t border-zinc-100">
                                        <input
                                            type="file"
                                            id={`file-${deadline.id}`}
                                            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,.heic,.odt,.rtf,.txt,.xls,.xlsx,.pptx"
                                            onChange={(e) => handleFileSelect(e, deadline.id)}
                                            className="hidden"
                                        />
                                        <label
                                            htmlFor={`file-${deadline.id}`}
                                            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-zinc-200 text-zinc-700 text-xs font-medium rounded-lg hover:bg-zinc-50 cursor-pointer transition-colors"
                                        >
                                            <Upload size={14} strokeWidth={1.75} />
                                            {uploadingFor === deadline.id && selectedFile
                                                ? selectedFile.name
                                                : 'Choisir un fichier'}
                                        </label>
                                        {uploadingFor === deadline.id && selectedFile && (
                                            <button
                                                onClick={() => submitDocument(deadline.id)}
                                                disabled={loading}
                                                className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-700 text-white text-xs font-medium rounded-lg hover:bg-blue-800 transition-colors disabled:opacity-50"
                                            >
                                                {loading ? 'Envoi...' : 'Soumettre'}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            )}

            {/* Rendus */}
            {activeTab === 'submitted' && (
                <div className="space-y-3">
                    {submittedDeadlines.length === 0 ? (
                        <div className="text-center py-14 bg-white rounded-xl border border-zinc-200">
                            <FileText size={32} strokeWidth={1.5} className="mx-auto text-zinc-300 mb-3" />
                            <p className="text-sm font-medium text-zinc-900">Aucun document soumis</p>
                            <p className="text-xs text-zinc-500 mt-1">Vos dépôts apparaîtront ici dès leur transmission.</p>
                        </div>
                    ) : (
                        submittedDeadlines.map((submission) => (
                            <div
                                key={submission.id}
                                className="bg-white rounded-xl border border-zinc-200 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                            >
                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
                                    <div className="space-y-1.5">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="text-sm font-semibold text-zinc-950">
                                                {submission.deadline_title || 'Document'}
                                            </h3>
                                            {getStatusBadge(submission.status)}
                                        </div>
                                        <p className="font-mono text-[11px] text-zinc-500">
                                            Soumis le {formatDate(submission.submitted_at)}
                                        </p>
                                    </div>

                                    {submission.grade !== null && (
                                        <div className="font-mono text-sm font-semibold text-zinc-950 bg-zinc-100 border border-zinc-200 px-3 py-1 rounded-lg tabular-nums shrink-0 self-start">
                                            {submission.grade}<span className="text-zinc-400 font-normal">/20</span>
                                        </div>
                                    )}
                                </div>

                                {submission.feedback && (
                                    <div className="bg-zinc-50 border border-zinc-200 p-3.5 rounded-lg mb-4">
                                        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-500 mb-1 flex items-center gap-1.5">
                                            <MessageSquare size={12} strokeWidth={1.75} className="text-blue-700" />
                                            Commentaire du formateur
                                        </p>
                                        <p className="text-xs text-zinc-700 leading-relaxed">{submission.feedback}</p>
                                    </div>
                                )}

                                {submission.file_url && (
                                    <div className="pt-3 border-t border-zinc-100">
                                        <a
                                            href={`${API_URL}${submission.file_url}`}
                                            download
                                            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-zinc-200 text-zinc-700 text-xs font-medium rounded-lg hover:bg-zinc-50 transition-colors"
                                        >
                                            <Download size={14} strokeWidth={1.75} />
                                            Télécharger mon document
                                        </a>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}
