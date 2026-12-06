import React, { useState, useEffect } from 'react';
import {
    Users, FileText, CheckCircle2, Clock, AlertCircle,
    TrendingUp, Eye, Filter, Download, User, Calendar, X
} from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface Student {
    id: number;
    name: string;
    email: string;
    class_name: string | null;
}

interface Submission {
    id: number;
    student_id: number;
    deadline_id: number;
    file_url: string | null;
    file_name: string | null;
    submitted_at: string;
    status: string;
    grade: number | null;
    feedback: string | null;
    student_name: string | null;
    deadline_title: string | null;
    submission_type?: string;
}

export default function TeacherDashboard() {
    const [students, setStudents] = useState<Student[]>([]);
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
    const [filterStatus, setFilterStatus] = useState<string>('all');
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
    const [reviewData, setReviewData] = useState({
        status: 'reviewed',
        grade: '',
        feedback: ''
    });

    useEffect(() => {
        fetchStudents();
        fetchSubmissions();
    }, []);

    const fetchStudents = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/students`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                setStudents(data);
            }
        } catch (error) {
            console.error('Error fetching students:', error);
        }
    };

    const fetchSubmissions = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/tracking/submissions`, {
                headers: {
                    'Authorization': `Bearer ${token}`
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

    const getStudentSubmissions = (studentId: number) => {
        return submissions.filter(s => s.student_id === studentId);
    };

    const openReviewModal = (submission: Submission) => {
        setSelectedSubmission(submission);
        setReviewData({
            status: submission.status || 'reviewed',
            grade: submission.grade !== null ? submission.grade.toString() : '',
            feedback: submission.feedback || ''
        });
        setShowReviewModal(true);
    };

    const submitReview = async () => {
        if (!selectedSubmission) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/tracking/submissions/${selectedSubmission.id}/review`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    status: reviewData.status,
                    grade: reviewData.grade ? parseFloat(reviewData.grade) : null,
                    feedback: reviewData.feedback
                })
            });

            if (response.ok) {
                setShowReviewModal(false);
                setSelectedSubmission(null);
                fetchSubmissions();
            }
        } catch (error) {
            console.error('Error submitting review:', error);
            alert('Erreur lors de l\'enregistrement');
        }
    };

    const getStudentStats = (studentId: number) => {
        const studentSubs = getStudentSubmissions(studentId);
        const total = studentSubs.length;
        const countE4 = studentSubs.filter(s => s.submission_type === 'E4_SITUATION').length;
        const countE6 = studentSubs.filter(s => s.submission_type === 'E6_CR').length;

        const graded = studentSubs.filter(s => s.grade !== null);
        const avgGrade = graded.length > 0
            ? graded.reduce((sum, s) => sum + (s.grade || 0), 0) / graded.length
            : null;
        const pending = studentSubs.filter(s => s.status === 'pending').length;

        return { total, countE4, countE6, avgGrade, pending };
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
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

    const filteredSubmissions = filterStatus === 'all'
        ? submissions
        : submissions.filter(s => s.status === filterStatus);

    const pendingCount = submissions.filter(s => s.status === 'pending').length;
    const totalSubmissions = submissions.length;
    const avgGrade = submissions.filter(s => s.grade !== null).length > 0
        ? submissions.filter(s => s.grade !== null).reduce((sum, s) => sum + (s.grade || 0), 0) / submissions.filter(s => s.grade !== null).length
        : null;

    const displayedSubmissions = selectedStudent
        ? filteredSubmissions.filter(s => s.student_id === selectedStudent.id)
        : filteredSubmissions;

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6 animate-fade-in">
            {/* Header */}
            <div className="border-b border-zinc-200 pb-5">
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-blue-700 mb-1">
                    Supervision
                </p>
                <h1 className="text-2xl font-semibold tracking-[-0.025em] text-zinc-950">
                    Tableau de bord
                </h1>
                <p className="text-sm text-zinc-500 mt-1">
                    Suivi centralisé des étudiants et des documents déposés.
                </p>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border border-zinc-200 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-zinc-500">Élèves</span>
                        <Users size={15} strokeWidth={1.75} className="text-zinc-400" />
                    </div>
                    <p className="text-2xl font-mono font-semibold text-zinc-950 tabular-nums">{students.length}</p>
                </div>

                <div className="bg-white rounded-xl border border-zinc-200 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-zinc-500">Dépôts</span>
                        <FileText size={15} strokeWidth={1.75} className="text-zinc-400" />
                    </div>
                    <p className="text-2xl font-mono font-semibold text-zinc-950 tabular-nums">{totalSubmissions}</p>
                </div>

                <div className="bg-white rounded-xl border border-zinc-200 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-zinc-500">À corriger</span>
                        <Clock size={15} strokeWidth={1.75} className={pendingCount > 0 ? 'text-amber-600' : 'text-zinc-400'} />
                    </div>
                    <p className={`text-2xl font-mono font-semibold tabular-nums ${pendingCount > 0 ? 'text-amber-700' : 'text-zinc-950'}`}>
                        {pendingCount}
                    </p>
                </div>

                <div className="bg-white rounded-xl border border-zinc-200 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-zinc-500">Moyenne</span>
                        <TrendingUp size={15} strokeWidth={1.75} className="text-zinc-400" />
                    </div>
                    <p className="text-2xl font-mono font-semibold text-zinc-950 tabular-nums">
                        {avgGrade !== null ? avgGrade.toFixed(1) : '—'}
                        {avgGrade !== null && <span className="text-xs font-normal text-zinc-400"> /20</span>}
                    </p>
                </div>
            </div>

            {/* Filtres */}
            <div className="bg-white rounded-xl border border-zinc-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 flex-wrap">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-500">
                        <Filter size={14} strokeWidth={1.75} />
                        <span>Statut</span>
                    </div>
                    <div className="flex gap-1 bg-zinc-100 p-1 rounded-lg overflow-x-auto max-w-full">
                        {[
                            { value: 'all', label: 'Tous' },
                            { value: 'pending', label: 'En attente' },
                            { value: 'reviewed', label: 'Relus' },
                            { value: 'approved', label: 'Approuvés' }
                        ].map(filter => (
                            <button
                                key={filter.value}
                                onClick={() => setFilterStatus(filter.value)}
                                className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                                    filterStatus === filter.value
                                        ? 'bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                                        : 'text-zinc-500 hover:text-zinc-900'
                                }`}
                            >
                                {filter.label}
                            </button>
                        ))}
                    </div>
                </div>
                {selectedStudent && (
                    <button
                        onClick={() => setSelectedStudent(null)}
                        className="text-xs font-medium text-blue-700 hover:underline flex items-center gap-1"
                    >
                        <X size={13} strokeWidth={1.75} />
                        Afficher tous les élèves
                    </button>
                )}
            </div>

            {/* Master / Detail */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Colonne élèves */}
                <div className="lg:col-span-1 space-y-4">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xs font-mono font-semibold uppercase tracking-[0.14em] text-zinc-500">
                            Étudiants
                        </h2>
                        <span className="font-mono text-xs bg-zinc-100 border border-zinc-200 text-zinc-600 px-2 py-0.5 rounded">
                            {students.length}
                        </span>
                    </div>

                    <div className="space-y-5 lg:overflow-y-auto lg:max-h-[calc(100vh-320px)] lg:pr-1">
                        {Object.entries(
                            students.reduce((acc, student) => {
                                const cName = student.class_name || "Sans classe";
                                if (!acc[cName]) acc[cName] = [];
                                acc[cName].push(student);
                                return acc;
                            }, {} as Record<string, Student[]>)
                        )
                            .sort(([a], [b]) => a.localeCompare(b))
                            .map(([className, classStudents]) => (
                                <div key={className} className="space-y-2">
                                    <div className="flex items-center justify-between px-2.5 py-1.5 bg-zinc-100 border border-zinc-200/80 rounded-lg">
                                        <span className="font-mono text-xs font-semibold text-zinc-700 uppercase tracking-wider">{className}</span>
                                        <span className="font-mono text-[0.7rem] text-zinc-500">{classStudents.length}</span>
                                    </div>
                                    {classStudents.map((student) => {
                                        const stats = getStudentStats(student.id);
                                        const isSelected = selectedStudent?.id === student.id;
                                        return (
                                            <button
                                                key={student.id}
                                                type="button"
                                                onClick={() => setSelectedStudent(isSelected ? null : student)}
                                                className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                                                    isSelected
                                                        ? 'border-blue-700 bg-blue-50/40 ring-1 ring-blue-700/20'
                                                        : 'border-zinc-200 bg-white hover:border-zinc-300'
                                                }`}
                                            >
                                                <div className="flex justify-between items-start gap-2">
                                                    <div className="min-w-0">
                                                        <h3 className="text-sm font-semibold text-zinc-950 truncate">{student.name}</h3>
                                                        <p className="text-xs font-mono text-zinc-400 truncate mt-0.5">{student.email}</p>
                                                    </div>
                                                    {stats.pending > 0 && (
                                                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-amber-50 border border-amber-200 text-amber-700 rounded font-mono text-[0.7rem] shrink-0">
                                                            {stats.pending}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex flex-wrap gap-1.5 text-xs font-mono mt-2.5">
                                                    {stats.countE4 > 0 && (
                                                        <span className="text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded">
                                                            {stats.countE4} E4
                                                        </span>
                                                    )}
                                                    {stats.countE6 > 0 && (
                                                        <span className="text-zinc-700 bg-zinc-100 border border-zinc-200 px-1.5 py-0.5 rounded">
                                                            {stats.countE6} E6
                                                        </span>
                                                    )}
                                                    {stats.countE4 === 0 && stats.countE6 === 0 && (
                                                        <span className="text-zinc-400 bg-zinc-50 border border-zinc-200/70 px-1.5 py-0.5 rounded">
                                                            0 dépôt
                                                        </span>
                                                    )}
                                                    {stats.avgGrade !== null && (
                                                        <span className="text-zinc-900 bg-zinc-100 border border-zinc-200 px-1.5 py-0.5 rounded font-semibold tabular-nums">
                                                            {stats.avgGrade.toFixed(1)}/20
                                                        </span>
                                                    )}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            ))}
                    </div>
                </div>

                {/* Colonne soumissions */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xs font-mono font-semibold uppercase tracking-[0.14em] text-zinc-500">
                            {selectedStudent ? `Soumissions · ${selectedStudent.name}` : 'Toutes les soumissions'}
                        </h2>
                        <span className="font-mono text-xs text-zinc-400">
                            {displayedSubmissions.length} élément{displayedSubmissions.length > 1 ? 's' : ''}
                        </span>
                    </div>

                    <div className="space-y-3">
                        {displayedSubmissions.map((submission) => (
                            <div
                                key={submission.id}
                                className="bg-white rounded-xl border border-zinc-200 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-zinc-300 transition-colors"
                            >
                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
                                    <div className="space-y-1.5">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="text-sm font-semibold text-zinc-950">
                                                {submission.deadline_title || 'Document déposé'}
                                            </h3>
                                            {getStatusBadge(submission.status)}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-500">
                                            {!selectedStudent && submission.student_name && (
                                                <span className="inline-flex items-center gap-1.5 font-medium text-zinc-700">
                                                    <User size={13} strokeWidth={1.75} className="text-zinc-400" />
                                                    {submission.student_name}
                                                </span>
                                            )}
                                            <span className="inline-flex items-center gap-1.5 font-mono text-xs">
                                                <Calendar size={12} strokeWidth={1.75} className="text-zinc-400" />
                                                {formatDate(submission.submitted_at)}
                                            </span>
                                        </div>
                                    </div>

                                    {submission.grade !== null && (
                                        <div className="font-mono text-sm font-semibold text-zinc-950 bg-zinc-100 border border-zinc-200 px-3 py-1 rounded-lg tabular-nums shrink-0 self-start">
                                            {submission.grade}<span className="text-zinc-400 font-normal">/20</span>
                                        </div>
                                    )}
                                </div>

                                {submission.feedback && (
                                    <div className="bg-zinc-50 border border-zinc-200/80 px-3.5 py-2.5 rounded-lg mb-4">
                                        <p className="text-xs text-zinc-700 leading-relaxed">{submission.feedback}</p>
                                    </div>
                                )}

                                <div className="flex flex-wrap gap-2 pt-2 border-t border-zinc-100">
                                    {submission.file_url && (
                                        <a
                                            href={`${API_URL}${submission.file_url}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-zinc-200 text-zinc-700 text-xs font-medium rounded-lg hover:bg-zinc-50 transition-colors"
                                        >
                                            <Download size={14} strokeWidth={1.75} />
                                            Télécharger
                                        </a>
                                    )}
                                    <button
                                        onClick={() => openReviewModal(submission)}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-700 text-white text-xs font-medium rounded-lg hover:bg-blue-800 transition-colors"
                                    >
                                        <Eye size={14} strokeWidth={1.75} />
                                        {submission.grade !== null ? 'Modifier la note' : 'Évaluer'}
                                    </button>
                                </div>
                            </div>
                        ))}

                        {displayedSubmissions.length === 0 && (
                            <div className="text-center py-12 bg-white rounded-xl border border-zinc-200">
                                <FileText size={32} strokeWidth={1.5} className="mx-auto text-zinc-300 mb-3" />
                                <p className="text-sm text-zinc-500">Aucune soumission pour ce filtre.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal de notation */}
            {showReviewModal && selectedSubmission && (
                <div className="fixed inset-0 bg-zinc-950/50 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl border border-zinc-200 shadow-xl max-w-md w-full overflow-hidden">
                        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
                            <div>
                                <h2 className="text-base font-semibold text-zinc-950">Évaluer la soumission</h2>
                                <p className="text-xs text-zinc-500 mt-0.5">{selectedSubmission.student_name}</p>
                            </div>
                            <button
                                onClick={() => setShowReviewModal(false)}
                                className="p-1.5 text-zinc-400 hover:text-zinc-700 rounded-lg hover:bg-zinc-100"
                            >
                                <X size={16} strokeWidth={1.75} />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                                    Statut
                                </label>
                                <select
                                    value={reviewData.status}
                                    onChange={(e) => setReviewData({ ...reviewData, status: e.target.value })}
                                    className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 outline-none"
                                >
                                    <option value="reviewed">Relu</option>
                                    <option value="approved">Approuvé</option>
                                    <option value="rejected">À reprendre</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                                    Note sur 20
                                </label>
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
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                                    Commentaire
                                </label>
                                <textarea
                                    value={reviewData.feedback}
                                    onChange={(e) => setReviewData({ ...reviewData, feedback: e.target.value })}
                                    className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 outline-none"
                                    rows={4}
                                    placeholder="Observations et axes d'amélioration..."
                                />
                            </div>
                        </div>

                        <div className="px-6 py-4 bg-zinc-50 border-t border-zinc-200 flex justify-end gap-2">
                            <button
                                onClick={() => setShowReviewModal(false)}
                                className="px-4 py-2 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={submitReview}
                                className="px-4 py-2 text-xs font-medium bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition-colors"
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
