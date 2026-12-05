import React, { useState } from 'react';
import { ArrowLeft, FileText, Calendar, User, Trash2, Eye, Download } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface SubmissionsViewProps {
    students: any[];
    submissions: any[];
    defaultFilter?: string;
    onRefresh: () => void;
    onBack: () => void;
}

export default function SubmissionsView({ students, submissions, defaultFilter = 'all', onRefresh, onBack }: SubmissionsViewProps) {
    const [selectedSubmission, setSelectedSubmission] = useState<any>(null);
    const [filterType, setFilterType] = useState<string>(defaultFilter);

    const handleDelete = async (id: number) => {
        if (!confirm("Supprimer cette soumission ?")) return;
        try {
            const res = await fetch(`${API_URL}/api/submissions/${id}`, { method: 'DELETE' });
            if (res.ok) {
                onRefresh();
                setSelectedSubmission(null);
            }
        } catch (e) {
            console.error("Failed to delete", e);
        }
    };

    const getStudentName = (studentId: number) => {
        const student = students.find(s => s.id === studentId);
        return student ? student.name : `Étudiant #${studentId}`;
    };

    const filteredSubmissions = filterType === 'all'
        ? submissions
        : submissions.filter(s => s.submission_type === filterType);

    const submissionsByStudent = filteredSubmissions.reduce((acc: any, sub: any) => {
        if (!acc[sub.student_id]) acc[sub.student_id] = [];
        acc[sub.student_id].push(sub);
        return acc;
    }, {});

    return (
        <div className="animate-fade-in space-y-6">
            <button
                onClick={onBack}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-950 transition-colors"
            >
                <ArrowLeft size={15} strokeWidth={1.75} /> Retour au tableau de bord
            </button>

            <div className="bg-white rounded-xl border border-zinc-200 p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-zinc-200">
                    <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-blue-700 mb-1">Archives</p>
                        <h2 className="text-lg font-semibold text-zinc-950">Documents déposés</h2>
                    </div>
                    <div className="flex bg-zinc-100 p-1 rounded-lg border border-zinc-200/80 self-start sm:self-auto">
                        {[
                            { value: 'all', label: `Tous (${submissions.length})` },
                            { value: 'E4_SITUATION', label: 'E4' },
                            { value: 'E6_CR', label: 'E6' }
                        ].map(tab => (
                            <button
                                key={tab.value}
                                onClick={() => setFilterType(tab.value)}
                                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                                    filterType === tab.value
                                        ? 'bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                                        : 'text-zinc-500 hover:text-zinc-900'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {filteredSubmissions.length === 0 ? (
                    <div className="text-center py-12 text-zinc-400">
                        <FileText size={32} strokeWidth={1.5} className="mx-auto mb-3 opacity-60" />
                        <p className="text-sm text-zinc-500">Aucun document déposé pour le moment.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                            {Object.keys(submissionsByStudent).map(studentId => {
                                const studentSubs = submissionsByStudent[studentId];
                                return (
                                    <div key={studentId} className="border border-zinc-200 rounded-xl p-4">
                                        <h3 className="text-sm font-semibold text-zinc-950 mb-3 flex items-center justify-between">
                                            <span className="inline-flex items-center gap-2">
                                                <User size={15} strokeWidth={1.75} className="text-zinc-400" />
                                                {getStudentName(parseInt(studentId))}
                                            </span>
                                            <span className="font-mono text-[11px] bg-zinc-100 border border-zinc-200 text-zinc-600 px-2 py-0.5 rounded">
                                                {studentSubs.length} doc{studentSubs.length > 1 ? 's' : ''}
                                            </span>
                                        </h3>
                                        <div className="space-y-1.5">
                                            {studentSubs.map((sub: any) => (
                                                <button
                                                    key={sub.id}
                                                    type="button"
                                                    onClick={() => setSelectedSubmission(sub)}
                                                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                                                        selectedSubmission?.id === sub.id
                                                            ? 'bg-blue-50/60 border-blue-700'
                                                            : 'bg-zinc-50/70 hover:bg-zinc-100/70 border-transparent'
                                                    }`}
                                                >
                                                    <div className="flex justify-between items-start gap-2">
                                                        <div className="min-w-0">
                                                            <p className="font-medium text-zinc-900 text-xs truncate">{sub.title}</p>
                                                            <div className="flex items-center gap-3 mt-1 text-[11px] font-mono text-zinc-500">
                                                                <span className="inline-flex items-center gap-1">
                                                                    <Calendar size={11} strokeWidth={1.75} />
                                                                    {new Date(sub.date).toLocaleDateString()}
                                                                </span>
                                                                <span className="px-1.5 py-0.5 bg-white border border-zinc-200 rounded text-[10px] text-zinc-700">
                                                                    {sub.submission_type === 'E4_SITUATION' ? 'E4' : 'E6'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <Eye size={14} strokeWidth={1.75} className="text-zinc-400 shrink-0 mt-0.5" />
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="bg-zinc-50 rounded-xl p-5 border border-zinc-200">
                            {selectedSubmission ? (
                                <div className="space-y-4">
                                    <div className="flex justify-between items-start gap-3">
                                        <div>
                                            <h3 className="text-base font-semibold text-zinc-950">{selectedSubmission.title}</h3>
                                            <p className="text-xs text-zinc-500 mt-0.5">
                                                Par {getStudentName(selectedSubmission.student_id)}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => handleDelete(selectedSubmission.id)}
                                            className="p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            title="Supprimer"
                                        >
                                            <Trash2 size={16} strokeWidth={1.75} />
                                        </button>
                                    </div>

                                    <div className="flex items-center gap-3 text-xs font-mono text-zinc-500">
                                        <span className="inline-flex items-center gap-1.5">
                                            <Calendar size={13} strokeWidth={1.75} />
                                            {new Date(selectedSubmission.date).toLocaleDateString('fr-FR', {
                                                day: 'numeric',
                                                month: 'short',
                                                year: 'numeric'
                                            })}
                                        </span>
                                        <span className="px-2 py-0.5 bg-white border border-zinc-200 rounded text-[11px] text-zinc-700">
                                            {selectedSubmission.submission_type}
                                        </span>
                                    </div>

                                    <div className="border-t border-zinc-200 pt-4 space-y-3">
                                        {selectedSubmission.file_url && (
                                            <a
                                                href={`${API_URL}${selectedSubmission.file_url}`}
                                                download
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1.5 bg-blue-700 hover:bg-blue-800 text-white px-3.5 py-2 rounded-lg font-medium text-xs transition-colors"
                                            >
                                                <Download size={14} strokeWidth={1.75} /> Télécharger le document
                                            </a>
                                        )}

                                        {selectedSubmission.content && (
                                            <div className="bg-white rounded-lg p-4 border border-zinc-200">
                                                <p className="font-mono text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Contenu</p>
                                                <pre className="whitespace-pre-wrap text-xs text-zinc-700 font-sans leading-relaxed">
                                                    {selectedSubmission.content}
                                                </pre>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-14 text-zinc-400">
                                    <Eye size={28} strokeWidth={1.5} className="mx-auto mb-2.5 opacity-60" />
                                    <p className="text-xs text-zinc-500">Sélectionnez un document pour afficher son aperçu.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
