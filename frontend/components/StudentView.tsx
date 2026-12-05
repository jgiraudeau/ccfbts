import React, { useMemo } from 'react';
import {
    ArrowLeft, Activity, Crosshair, History, Pencil, Trash2,
    Download, FileText, Printer, Plus, ClipboardCheck
} from "lucide-react";
import { calculateGrade } from '../app/types';
import { Line, Radar } from 'react-chartjs-2';
import { DOMAINS as ALL_DOMAINS } from '../app/constants';

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface StudentViewProps {
    student: any;
    evaluations: any[];
    finalEvaluation: any;
    classAverages: any;
    selectedBlock?: 'E4' | 'E6';
    onBack: () => void;
    onEdit: (item: any, type: string) => void;
    onDelete: (id: number, type: string) => void;
    onNewEvaluation?: (type: 'continuous' | 'final' | 'final_E4' | 'final_E6') => void;
    submissions?: any[];
}

const getInitials = (name: string) => {
    if (!name) return '??';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
};

export default function StudentView({ student, evaluations, finalEvaluation, classAverages, selectedBlock = 'E6', onBack, onEdit, onDelete, onNewEvaluation, submissions = [] }: StudentViewProps) {
    const DOMAINS = useMemo(() => {
        const filtered: Record<string, any> = {};
        Object.keys(ALL_DOMAINS).forEach(key => {
            const domain = ALL_DOMAINS[key];
            if (domain.exam === selectedBlock) {
                filtered[key] = domain;
            }
        });
        return filtered;
    }, [selectedBlock]);

    const allHistory = useMemo(() => {
        const continuous = evaluations.map(e => ({
            ...e,
            type: 'continuous',
            title: DOMAINS[e.domainId]?.subtitle || e.domainId
        }));
        const final = finalEvaluation ? [{ ...finalEvaluation, type: 'final', title: 'CCF Final', date: finalEvaluation.date }] : [];
        return [...continuous, ...final].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [evaluations, finalEvaluation, DOMAINS]);

    const studentAverage = useMemo(() => {
        let total = 0, count = 0;

        evaluations.forEach(ev => {
            const g = calculateGrade(ev.ratings);
            if (g) { total += parseFloat(g); count++; }
        });

        if (finalEvaluation) {
            const fg = calculateGrade(finalEvaluation.ratings);
            if (fg) { total += parseFloat(fg); count++; }
        }

        return count > 0 ? (total / count).toFixed(1) : null;
    }, [evaluations, finalEvaluation]);

    const studentDomainAverages = useMemo(() => {
        const avgs: any = {};
        Object.keys(DOMAINS).forEach(domainId => {
            const domainEvals = evaluations.filter(e => e.domainId === domainId);
            let total = 0, count = 0;
            domainEvals.forEach(e => {
                const g = calculateGrade(e.ratings);
                if (g) { total += parseFloat(g); count++; }
            });
            avgs[domainId] = count > 0 ? (total / count).toFixed(1) : 0;
        });
        return avgs;
    }, [evaluations, DOMAINS]);

    const lineData = {
        labels: [...allHistory].reverse().map(h => new Date(h.date).toLocaleDateString()),
        datasets: [
            {
                label: 'Étudiant',
                data: [...allHistory].reverse().map(h => parseFloat(calculateGrade(h.ratings) || "0")),
                borderColor: '#1d4ed8',
                backgroundColor: 'rgba(29, 78, 216, 0.08)',
                tension: 0.25,
                fill: true,
                borderWidth: 2
            },
            {
                label: 'Moyenne classe',
                data: new Array(allHistory.length).fill(classAverages.global),
                borderColor: '#a1a1aa',
                borderDash: [4, 4],
                borderWidth: 1.5,
                pointRadius: 0
            }
        ]
    };

    const radarData = {
        labels: Object.values(DOMAINS).map(d => d.subtitle),
        datasets: [
            {
                label: 'Étudiant',
                data: Object.keys(DOMAINS).map(key => parseFloat(studentDomainAverages[key] || 0)),
                borderColor: '#1d4ed8',
                backgroundColor: 'rgba(29, 78, 216, 0.14)',
                borderWidth: 2
            },
            {
                label: 'Moyenne classe',
                data: Object.keys(DOMAINS).map(key => parseFloat(classAverages.domains[key] || 0)),
                borderColor: '#a1a1aa',
                backgroundColor: 'rgba(161, 161, 170, 0.14)',
                borderWidth: 1.5
            }
        ]
    };

    return (
        <div className="animate-fade-in space-y-6">
            <button onClick={onBack} className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-950 transition-colors">
                <ArrowLeft size={15} strokeWidth={1.75} /> Retour
            </button>

            {/* Header */}
            <div className="bg-white rounded-xl border border-zinc-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
                <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-lg bg-zinc-950 text-white font-mono text-lg font-semibold flex items-center justify-center shrink-0">
                            {getInitials(student.name)}
                        </div>
                        <div>
                            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-blue-700">Dossier étudiant</p>
                            <h1 className="text-2xl font-semibold text-zinc-950 tracking-[-0.02em]">{student.name}</h1>
                            <p className="text-xs text-zinc-500 mt-0.5 font-mono">
                                {student.class_name || 'BTS NDRC'} · Bloc {selectedBlock}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-6">
                        <div className="text-right">
                            <p className="font-mono text-[10px] text-zinc-400 uppercase tracking-wider">Moyenne</p>
                            <div className="font-mono text-2xl font-semibold text-zinc-950 tabular-nums">
                                {studentAverage || "—"}<span className="text-xs text-zinc-400 font-normal">/20</span>
                            </div>
                        </div>
                        <div className="w-px h-10 bg-zinc-200" />
                        <div className="text-right">
                            <p className="font-mono text-[10px] text-zinc-400 uppercase tracking-wider">Fiches</p>
                            <div className="font-mono text-2xl font-semibold text-blue-700 tabular-nums">{submissions.length}</div>
                        </div>
                    </div>
                </div>

                {onNewEvaluation && (
                    <div className="border-t border-zinc-200 bg-zinc-50/70 px-6 py-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mr-2">Évaluer</span>
                            <button
                                onClick={() => onNewEvaluation('continuous')}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-700 text-white rounded-lg text-xs font-medium hover:bg-blue-800 transition-colors"
                            >
                                <Plus size={14} strokeWidth={1.75} /> Formative
                            </button>
                            <button
                                onClick={() => onNewEvaluation('final_E4')}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-zinc-800 rounded-lg border border-zinc-200 text-xs font-medium hover:bg-zinc-100 transition-colors"
                            >
                                <ClipboardCheck size={14} strokeWidth={1.75} /> CCF E4
                            </button>
                            <button
                                onClick={() => onNewEvaluation('final_E6')}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-zinc-800 rounded-lg border border-zinc-200 text-xs font-medium hover:bg-zinc-100 transition-colors"
                            >
                                <ClipboardCheck size={14} strokeWidth={1.75} /> CCF E6
                            </button>
                            {finalEvaluation && (
                                <button
                                    onClick={() => onEdit(finalEvaluation, 'final')}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-950 text-white rounded-lg text-xs font-medium hover:bg-zinc-800 transition-colors ml-auto"
                                >
                                    <Printer size={14} strokeWidth={1.75} /> Imprimer grille officielle
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Graphiques */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white rounded-xl border border-zinc-200 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                    <h3 className="text-xs font-mono font-semibold uppercase tracking-[0.14em] text-zinc-500 mb-4 flex items-center gap-2">
                        <Activity size={14} strokeWidth={1.75} className="text-blue-700" /> Évolution des résultats
                    </h3>
                    <div className="h-60">
                        <Line data={lineData} options={{ maintainAspectRatio: false }} />
                    </div>
                </div>
                <div className="bg-white rounded-xl border border-zinc-200 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                    <h3 className="text-xs font-mono font-semibold uppercase tracking-[0.14em] text-zinc-500 mb-4 flex items-center gap-2">
                        <Crosshair size={14} strokeWidth={1.75} className="text-blue-700" /> Profil de compétences
                    </h3>
                    <div className="h-60">
                        <Radar data={radarData} options={{ maintainAspectRatio: false, scales: { r: { min: 0, max: 20 } } }} />
                    </div>
                </div>
            </div>

            {/* Historique */}
            <div className="bg-white rounded-xl border border-zinc-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
                <div className="px-5 py-3.5 border-b border-zinc-200 bg-zinc-50/70 flex items-center gap-2">
                    <History size={15} strokeWidth={1.75} className="text-zinc-400" />
                    <h3 className="text-sm font-semibold text-zinc-950">Historique des évaluations</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 font-mono uppercase text-[11px] tracking-wider">
                            <tr>
                                <th className="px-5 py-3 font-medium">Date</th>
                                <th className="px-5 py-3 font-medium">Type</th>
                                <th className="px-5 py-3 font-medium">Intitulé</th>
                                <th className="px-5 py-3 font-medium text-center">Note</th>
                                <th className="px-5 py-3 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100">
                            {allHistory.length === 0 ? (
                                <tr><td colSpan={5} className="px-5 py-8 text-center text-zinc-400">Aucune évaluation enregistrée.</td></tr>
                            ) : (
                                allHistory.map((item: any) => {
                                    const grade = calculateGrade(item.ratings);
                                    return (
                                        <tr key={item.id} className="hover:bg-zinc-50/80 transition-colors">
                                            <td className="px-5 py-3 font-mono text-zinc-500">{new Date(item.date).toLocaleDateString()}</td>
                                            <td className="px-5 py-3">
                                                <span className={`px-2 py-0.5 rounded font-mono text-[11px] font-medium border ${
                                                    item.type === 'final'
                                                        ? 'bg-zinc-950 text-white border-zinc-950'
                                                        : 'bg-blue-50 text-blue-700 border-blue-200'
                                                }`}>
                                                    {item.type === 'final' ? 'CCF Final' : 'Formative'}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3 font-medium text-zinc-900 text-sm">{item.title}</td>
                                            <td className="px-5 py-3 text-center font-mono tabular-nums">
                                                <span className={`font-semibold text-sm ${parseFloat(grade || "0") >= 10 ? 'text-emerald-700' : 'text-red-700'}`}>
                                                    {grade}/20
                                                </span>
                                            </td>
                                            <td className="px-5 py-3 text-right">
                                                <div className="inline-flex gap-1">
                                                    <button
                                                        onClick={() => onEdit(item, item.type)}
                                                        className="p-1.5 text-zinc-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                                                        title={item.type === 'final' ? "Modifier / Imprimer la grille" : "Modifier"}
                                                    >
                                                        {item.type === 'final' ? <Printer size={15} strokeWidth={1.75} /> : <Pencil size={15} strokeWidth={1.75} />}
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            if (confirm('Supprimer cette évaluation définitivement ?')) onDelete(item.id, item.type);
                                                        }}
                                                        className="p-1.5 text-zinc-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                        title="Supprimer"
                                                    >
                                                        <Trash2 size={15} strokeWidth={1.75} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <StudentSubmissionsList studentId={student.id} />
        </div>
    );
}

function StudentSubmissionsList({ studentId }: { studentId: number }) {
    const [submissions, setSubmissions] = React.useState<any[]>([]);

    React.useEffect(() => {
        const fetchSubs = async () => {
            try {
                const token = localStorage.getItem('token');
                const headers: any = {};
                if (token) headers['Authorization'] = `Bearer ${token}`;

                const res = await fetch(`${API_URL}/api/tracking/submissions?student_id=${studentId}`, { headers });

                if (res.ok) {
                    const data = await res.json();
                    if (Array.isArray(data)) {
                        setSubmissions(data.filter((s: any) => s.student_id === studentId));
                    }
                } else {
                    const oldRes = await fetch(`${API_URL}/api/submissions/${studentId}`);
                    if (oldRes.ok) {
                        const data = await oldRes.json();
                        setSubmissions(data);
                    }
                }
            } catch (e) {
                console.error(e);
            }
        };
        fetchSubs();
    }, [studentId]);

    return (
        <div className="bg-white rounded-xl border border-zinc-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-zinc-200 bg-zinc-50/70 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <FileText size={15} strokeWidth={1.75} className="text-zinc-400" />
                    <h3 className="text-sm font-semibold text-zinc-950">Documents remis par l&apos;étudiant</h3>
                </div>
                <span className="font-mono text-[11px] bg-white border border-zinc-200 text-zinc-600 px-2 py-0.5 rounded">
                    {submissions.length}
                </span>
            </div>

            <div className="p-5 grid gap-3 md:grid-cols-2">
                {submissions.length === 0 ? (
                    <div className="col-span-2 text-center py-8">
                        <FileText size={24} strokeWidth={1.5} className="mx-auto text-zinc-300 mb-2" />
                        <p className="text-xs text-zinc-500">Aucun document déposé pour le moment.</p>
                    </div>
                ) : (
                    submissions.map(sub => (
                        <div key={sub.id || Math.random()} className="bg-white border border-zinc-200 rounded-xl p-4 hover:border-zinc-300 transition-colors flex flex-col">
                            <div className="flex justify-between items-start gap-2 mb-3">
                                <div className="min-w-0">
                                    <h4 className="text-sm font-semibold text-zinc-950 truncate">{sub.deadline_title || sub.title || 'Document sans titre'}</h4>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="font-mono text-[10px] uppercase font-medium px-2 py-0.5 rounded bg-zinc-100 border border-zinc-200 text-zinc-700">
                                            {sub.submission_type === 'E4_SITUATION' ? 'E4' :
                                                sub.submission_type === 'E6_CR' ? 'E6' : 'Autre'}
                                        </span>
                                        <span className="font-mono text-[11px] text-zinc-400">
                                            {sub.submitted_at || sub.date ? new Date(sub.submitted_at || sub.date).toLocaleDateString() : ''}
                                        </span>
                                    </div>
                                </div>
                                {sub.grade !== null && sub.grade !== undefined && (
                                    <span className={`font-mono font-semibold text-xs px-2 py-0.5 rounded border tabular-nums ${
                                        parseFloat(sub.grade) >= 10
                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                            : 'bg-red-50 text-red-700 border-red-200'
                                    }`}>
                                        {sub.grade}/20
                                    </span>
                                )}
                            </div>

                            {sub.feedback && (
                                <div className="bg-zinc-50 p-2.5 rounded-lg mb-3 text-xs text-zinc-700 border border-zinc-200">
                                    <span className="font-mono block text-[10px] uppercase text-zinc-400 mb-1">Commentaire</span>
                                    {sub.feedback}
                                </div>
                            )}

                            {sub.content && (
                                <div className="text-xs text-zinc-500 bg-zinc-50 p-2.5 rounded-lg mb-3 line-clamp-3">
                                    {sub.content}
                                </div>
                            )}

                            <div className="mt-auto pt-3 border-t border-zinc-100">
                                {sub.file_url ? (
                                    <a
                                        href={`${API_URL}${sub.file_url}`}
                                        download
                                        target="_blank"
                                        rel="noreferrer"
                                        className="w-full flex items-center justify-center gap-1.5 bg-zinc-950 hover:bg-zinc-800 text-white py-2 rounded-lg font-medium text-xs transition-colors"
                                    >
                                        <Download size={14} strokeWidth={1.75} /> Télécharger
                                    </a>
                                ) : (
                                    <button disabled className="w-full bg-zinc-100 text-zinc-400 py-2 rounded-lg font-medium text-xs flex items-center justify-center gap-1.5 cursor-not-allowed">
                                        <FileText size={14} strokeWidth={1.75} /> Aucun fichier joint
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
