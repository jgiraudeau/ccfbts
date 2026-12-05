"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    User, FileText, Upload, Plus, Trash2, BarChart2,
    CalendarRange, Bell, Home, ChevronRight, Lock,
    CheckCircle2, Clock, AlertCircle, TrendingUp, LogOut, Download, Paperclip, MessageSquare
} from 'lucide-react';
import BrandLogo from './BrandLogo';

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type Tab = 'home' | 'evaluations' | 'fiches' | 'account';

const DOMAIN_LABELS: Record<string, string> = {
    E6_DISTRIBUTION: "Implanter & Promouvoir (Distributeur)",
    E6_PARTENARIAT: "Développer un réseau de partenaires",
    E6_VD: "Créer & Animer un réseau de vente directe",
    E4_CIBLER_PROSPECTER: "Cibler & Prospecter",
    E4_NEGOCIER: "Négociation-Vente",
    E4_EVENEMENT: "Événement Commercial",
    E4_INFO: "Information Commerciale",
};

const RATING_VALUES: Record<string, number> = { TI: 5, I: 10, S: 15, TS: 20 };
const RATING_COLORS: Record<string, string> = {
    TI: "bg-red-50 text-red-700 border border-red-200",
    I: "bg-amber-50 text-amber-700 border border-amber-200",
    S: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    TS: "bg-blue-50 text-blue-700 border border-blue-200",
};
const RATING_FULL: Record<string, string> = {
    TI: "Très Insuffisant",
    I: "Insuffisant",
    S: "Satisfaisant",
    TS: "Très Satisfaisant",
};

interface StudentPortalProps {
    students: any[];
    onBack: () => void;
    currentUser: any;
    defaultType?: string;
}

export default function StudentPortal({ students, onBack, currentUser, defaultType }: StudentPortalProps) {
    const [activeTab, setActiveTab] = useState<Tab>(defaultType ? 'fiches' : 'home');
    const [submissions, setSubmissions] = useState<any[]>([]);
    const [myEvaluations, setMyEvaluations] = useState<any[]>([]);
    const [deadlines, setDeadlines] = useState<any[]>([]);
    const [showUploadForm, setShowUploadForm] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [newSubmission, setNewSubmission] = useState({
        title: '', message: '', type: defaultType || 'E4_SITUATION', file: null as File | null,
    });

    const studentId = currentUser?.id;

    useEffect(() => {
        if (!studentId) return;
        fetchAll();
    }, [studentId]);

    const fetchAll = async () => {
        const token = localStorage.getItem('token');
        const headers: any = { 'Authorization': `Bearer ${token}` };

        try {
            const res = await fetch(`${API_URL}/api/submissions/${studentId}`);
            if (res.ok) setSubmissions(await res.json());
        } catch (e) { console.error(e); }

        try {
            const res = await fetch(`${API_URL}/api/evaluations/my`, { headers });
            if (res.ok) setMyEvaluations(await res.json());
        } catch (e) { console.error(e); }

        try {
            const res = await fetch(`${API_URL}/api/deadlines`, { headers });
            if (res.ok) setDeadlines(await res.json());
        } catch (e) { console.error(e); }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) setNewSubmission(prev => ({ ...prev, file: e.target.files![0] }));
    };

    const handleSubmit = async () => {
        if (!studentId || !newSubmission.title || !newSubmission.file) {
            alert("Veuillez remplir le titre et sélectionner un fichier.");
            return;
        }
        setIsSubmitting(true);
        try {
            const token = localStorage.getItem('token');
            const formData = new FormData();
            formData.append('file', newSubmission.file);
            const uploadRes = await fetch(`${API_URL}/api/tracking/submissions/upload`, {
                method: 'POST', headers: { 'Authorization': `Bearer ${token}` }, body: formData,
            });
            if (!uploadRes.ok) {
                const errData = await uploadRes.json().catch(() => ({}));
                alert(`Erreur upload : ${errData.detail || uploadRes.statusText}`);
                return;
            }
            const uploadData = await uploadRes.json();

            const res = await fetch(`${API_URL}/api/submissions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({
                    student_id: studentId,
                    title: newSubmission.title,
                    content: newSubmission.message || "",
                    submission_type: newSubmission.type,
                    date: new Date().toISOString().split('T')[0],
                    file_url: uploadData.file_url,
                    file_name: uploadData.file_name,
                }),
            });
            if (res.ok) {
                fetchAll();
                setShowUploadForm(false);
                setNewSubmission({ title: '', message: '', type: defaultType || 'E4_SITUATION', file: null });
                alert("Document déposé avec succès.");
            } else {
                const errData = await res.json().catch(() => ({}));
                alert(`Erreur : ${errData.detail || 'Le dépôt a échoué.'}`);
            }
        } catch (e) {
            alert("Erreur réseau. Vérifiez votre connexion et réessayez.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Supprimer ce document ?")) return;
        const token = localStorage.getItem('token');
        await fetch(`${API_URL}/api/tracking/submissions/${id}`, {
            method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` },
        });
        fetchAll();
    };

    const handleChangePassword = async () => {
        const oldPass = prompt("Entrez votre code actuel :");
        if (!oldPass) return;
        const newPass = prompt("Entrez votre nouveau code (4 chiffres) :");
        if (!newPass || newPass.length !== 4) { alert("Le code doit contenir 4 caractères."); return; }
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/api/auth/student/password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ student_id: studentId, old_password: oldPass, new_password: newPass }),
        });
        if (res.ok) alert("Code modifié avec succès.");
        else alert("Erreur : ancien code incorrect.");
    };

    const currentStudent = students.find(s => s.id === studentId) || currentUser;

    const handleExportData = () => {
        const dataToExport = {
            student: currentStudent,
            evaluations: myEvaluations,
            submissions: submissions.map(s => ({
                title: s.title,
                type: s.submission_type,
                date: s.date || s.submitted_at,
                grade: s.grade,
                feedback: s.feedback
            })),
            export_date: new Date().toISOString(),
            info: "Données exportées conformément au RGPD (Droit à la portabilité)."
        };

        const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `mes-donnees-${currentStudent?.name?.replace(/\s+/g, '-').toLowerCase() || 'eleve'}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const handleDeleteAccount = async () => {
        if (!confirm("Supprimer votre compte et TOUTES vos données ? Cette action est irréversible.")) return;
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/api/auth/my-account`, {
            method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` },
        });
        if (res.ok) { localStorage.removeItem('token'); alert("Compte supprimé."); onBack(); }
        else alert("Erreur lors de la suppression.");
    };

    const evalAvg = myEvaluations.length > 0 ? (() => {
        const allVals = myEvaluations.flatMap(ev =>
            Object.values(ev.ratings || {}).map((r: any) => RATING_VALUES[r] || 0)
        );
        return allVals.length > 0 ? (allVals.reduce((a, b) => a + b, 0) / allVals.length) : 0;
    })() : null;

    const activeExamCode = defaultType === 'E4_SITUATION' ? 'E4' : defaultType === 'E6_CR' ? 'E6' : null;

    const visibleSubmissions = activeExamCode
        ? submissions.filter(s =>
            s.submission_type === defaultType ||
            s.exam_type === activeExamCode
        )
        : submissions;

    const visibleDeadlines = activeExamCode
        ? deadlines.filter(d => !d.exam_type || d.exam_type === 'ALL' || d.exam_type === activeExamCode)
        : deadlines;

    const fichesWithGrade = visibleSubmissions.filter(s => s.grade !== null && s.grade !== undefined);
    const ficheAvg = fichesWithGrade.length > 0
        ? fichesWithGrade.reduce((a, s) => a + parseFloat(s.grade), 0) / fichesWithGrade.length
        : null;

    const today = new Date();
    const upcomingDeadlines = visibleDeadlines
        .filter(d => new Date(d.due_date) >= today)
        .sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime());
    const pastDueDeadlines = visibleDeadlines
        .filter(d => new Date(d.due_date) < today)
        .sort((a, b) => new Date(b.due_date).getTime() - new Date(a.due_date).getTime());

    const tabs: { id: Tab; label: string; icon: any; badge?: number }[] = [
        { id: 'home', label: 'Vue d\'ensemble', icon: Home },
        { id: 'evaluations', label: 'Évaluations', icon: BarChart2, badge: myEvaluations.length || undefined },
        { id: 'fiches', label: activeExamCode ? `Documents ${activeExamCode}` : 'Mes fiches', icon: FileText, badge: visibleSubmissions.length || undefined },
        { id: 'account', label: 'Mon compte', icon: User },
    ];

    const isEmbedded = !!defaultType;

    return (
        <div className={isEmbedded ? "bg-zinc-50 min-h-full" : "min-h-screen bg-zinc-50 flex flex-col"}>
            {/* HEADER (uniquement en mode standalone) */}
            {!isEmbedded && (
                <header className="h-14 bg-white border-b border-zinc-200 sticky top-0 z-40 px-4">
                    <div className="max-w-3xl h-full mx-auto flex items-center justify-between">
                        <BrandLogo size="sm" variant="dark" subtitle="Portail Élève" />

                        <div className="flex items-center gap-3">
                            {upcomingDeadlines.length > 0 && (
                                <button
                                    onClick={() => setActiveTab('home')}
                                    className="relative p-2 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-colors"
                                    title={`${upcomingDeadlines.length} échéances à venir`}
                                >
                                    <Bell size={16} strokeWidth={1.75} />
                                    <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-blue-700 text-white text-[9px] font-mono font-semibold rounded-full flex items-center justify-center">
                                        {upcomingDeadlines.length}
                                    </span>
                                </button>
                            )}
                            <div className="w-px h-5 bg-zinc-200" />
                            <button
                                onClick={onBack}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 rounded-lg transition-colors border border-zinc-200"
                            >
                                <LogOut size={14} strokeWidth={1.75} />
                                <span className="hidden sm:inline">Déconnexion</span>
                            </button>
                        </div>
                    </div>
                </header>
            )}

            {/* NAVIGATION TABS */}
            <div className={`bg-white border-b border-zinc-200 ${isEmbedded ? '' : 'sticky top-14 z-30'}`}>
                <nav className="max-w-3xl mx-auto flex overflow-x-auto px-2">
                    {tabs.map(tab => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-4 py-3 text-xs font-medium whitespace-nowrap border-b-2 transition-colors flex-1 justify-center ${
                                    isActive
                                        ? 'border-blue-700 text-blue-700 font-semibold'
                                        : 'border-transparent text-zinc-500 hover:text-zinc-900'
                                }`}
                            >
                                <Icon size={15} strokeWidth={1.75} />
                                <span className="hidden sm:inline">{tab.label}</span>
                                {tab.badge !== undefined && (
                                    <span className={`font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                                        isActive ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-zinc-100 text-zinc-600'
                                    }`}>
                                        {tab.badge}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </nav>
            </div>

            {/* CONTENT */}
            <main className="max-w-3xl w-full mx-auto px-4 py-6 pb-16 flex-1">
                {/* ── TAB: ACCUEIL ── */}
                {activeTab === 'home' && (
                    <div className="space-y-5 animate-fade-in">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white rounded-xl p-5 border border-zinc-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-medium text-zinc-500">Moy. formative</span>
                                    <BarChart2 size={15} strokeWidth={1.75} className="text-zinc-400" />
                                </div>
                                <div className={`font-mono text-2xl font-semibold tabular-nums ${evalAvg && evalAvg >= 10 ? 'text-emerald-700' : evalAvg ? 'text-red-700' : 'text-zinc-300'}`}>
                                    {evalAvg ? evalAvg.toFixed(1) : '—'}
                                    {evalAvg && <span className="text-xs font-normal text-zinc-400"> /20</span>}
                                </div>
                                <p className="font-mono text-[11px] text-zinc-400 mt-1">{myEvaluations.length} évaluation{myEvaluations.length > 1 ? 's' : ''}</p>
                            </div>
                            <div className="bg-white rounded-xl p-5 border border-zinc-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-medium text-zinc-500">Moy. fiches</span>
                                    <FileText size={15} strokeWidth={1.75} className="text-zinc-400" />
                                </div>
                                <div className={`font-mono text-2xl font-semibold tabular-nums ${ficheAvg && ficheAvg >= 10 ? 'text-emerald-700' : ficheAvg ? 'text-red-700' : 'text-zinc-300'}`}>
                                    {ficheAvg ? ficheAvg.toFixed(1) : '—'}
                                    {ficheAvg && <span className="text-xs font-normal text-zinc-400"> /20</span>}
                                </div>
                                <p className="font-mono text-[11px] text-zinc-400 mt-1">{submissions.length} dépôt{submissions.length > 1 ? 's' : ''}</p>
                            </div>
                        </div>

                        {/* Échéances à venir */}
                        <div className="bg-white rounded-xl border border-zinc-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
                            <div className="px-5 py-3.5 border-b border-zinc-200 bg-zinc-50/70 flex items-center justify-between">
                                <h2 className="text-sm font-semibold text-zinc-950 flex items-center gap-2">
                                    <CalendarRange className="text-blue-700" size={15} strokeWidth={1.75} />
                                    Prochaines échéances
                                </h2>
                                <span className="font-mono text-[11px] text-zinc-400">{upcomingDeadlines.length} à venir</span>
                            </div>
                            {upcomingDeadlines.length === 0 ? (
                                <div className="px-5 py-8 text-center text-zinc-500 text-xs">
                                    <CheckCircle2 size={24} strokeWidth={1.5} className="mx-auto mb-2 text-emerald-600" />
                                    Aucune échéance en attente.
                                </div>
                            ) : (
                                <ul className="divide-y divide-zinc-100">
                                    {upcomingDeadlines.slice(0, 5).map(dl => {
                                        const daysLeft = Math.ceil((new Date(dl.due_date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                                        const isUrgent = daysLeft <= 3;
                                        return (
                                            <li key={dl.id} className="px-5 py-3.5 flex justify-between items-center hover:bg-zinc-50/70 transition-colors">
                                                <div className="flex items-start gap-3">
                                                    <div className={`mt-0.5 p-1.5 rounded-md border ${isUrgent ? 'bg-red-50 text-red-700 border-red-200' : 'bg-zinc-100 text-zinc-600 border-zinc-200'}`}>
                                                        {isUrgent ? <AlertCircle size={13} strokeWidth={1.75} /> : <Clock size={13} strokeWidth={1.75} />}
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-zinc-900 text-sm">{dl.title}</p>
                                                        <p className="font-mono text-[11px] text-zinc-400 mt-0.5">
                                                            {dl.exam_type && <span className="text-blue-700 mr-1.5">{dl.exam_type}</span>}
                                                            {dl.document_type}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="text-right shrink-0">
                                                    <p className={`font-mono text-[11px] font-medium px-2 py-0.5 rounded border ${isUrgent ? 'bg-red-50 text-red-700 border-red-200' : 'bg-zinc-100 text-zinc-700 border-zinc-200'}`}>
                                                        {daysLeft === 0 ? "Aujourd'hui" : daysLeft === 1 ? 'Demain' : `J-${daysLeft}`}
                                                    </p>
                                                    <p className="font-mono text-[10px] text-zinc-400 mt-1">
                                                        {new Date(dl.due_date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                                                    </p>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>

                        {/* Dernières évals */}
                        {myEvaluations.length > 0 && (
                            <div className="bg-white rounded-xl border border-zinc-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
                                <div className="px-5 py-3.5 border-b border-zinc-200 bg-zinc-50/70 flex items-center justify-between">
                                    <h2 className="text-sm font-semibold text-zinc-950 flex items-center gap-2">
                                        <TrendingUp className="text-blue-700" size={15} strokeWidth={1.75} />
                                        Dernières évaluations
                                    </h2>
                                    <button onClick={() => setActiveTab('evaluations')} className="text-xs text-blue-700 font-medium hover:underline inline-flex items-center gap-0.5">
                                        Tout voir <ChevronRight size={13} strokeWidth={1.75} />
                                    </button>
                                </div>
                                <ul className="divide-y divide-zinc-100">
                                    {myEvaluations.slice(0, 3).map((ev: any) => {
                                        const vals = Object.values(ev.ratings || {}).map((r: any) => RATING_VALUES[r] || 0);
                                        const avg = vals.length > 0 ? (vals.reduce((a: number, b: number) => a + b, 0) / vals.length) : 0;
                                        return (
                                            <li key={ev.id} className="px-5 py-3.5 flex justify-between items-center">
                                                <div>
                                                    <p className="font-medium text-zinc-900 text-sm">{DOMAIN_LABELS[ev.domainId] || ev.domainId}</p>
                                                    <p className="font-mono text-[11px] text-zinc-400">{ev.date ? new Date(ev.date).toLocaleDateString('fr-FR') : ''} · Formative</p>
                                                </div>
                                                <span className={`font-mono font-semibold text-base tabular-nums ${avg >= 10 ? 'text-emerald-700' : 'text-red-700'}`}>
                                                    {avg.toFixed(1)}<span className="text-xs text-zinc-400 font-normal">/20</span>
                                                </span>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        )}

                        {pastDueDeadlines.length > 0 && (
                            <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
                                <div className="px-5 py-3 border-b border-zinc-200 bg-zinc-50/70">
                                    <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
                                        <Clock size={12} strokeWidth={1.75} />
                                        Échéances passées
                                    </h2>
                                </div>
                                <ul className="divide-y divide-zinc-100">
                                    {pastDueDeadlines.slice(0, 3).map(dl => (
                                        <li key={dl.id} className="px-5 py-3 flex justify-between items-center opacity-60">
                                            <p className="text-xs text-zinc-600 line-through">{dl.title}</p>
                                            <p className="font-mono text-[11px] text-zinc-400">{new Date(dl.due_date).toLocaleDateString('fr-FR')}</p>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}

                {/* ── TAB: ÉVALUATIONS ── */}
                {activeTab === 'evaluations' && (
                    <div className="space-y-4 animate-fade-in">
                        <div className="bg-zinc-950 text-white rounded-xl p-5 border border-zinc-800">
                            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400 mb-1">
                                Moyenne générale · Évaluations formatives
                            </p>
                            <div className="font-mono text-3xl font-semibold tabular-nums">
                                {evalAvg ? evalAvg.toFixed(1) : '—'}<span className="text-sm text-zinc-400 font-normal"> /20</span>
                            </div>
                            <p className="text-xs text-zinc-400 mt-1.5">
                                {myEvaluations.length} évaluation{myEvaluations.length > 1 ? 's' : ''} · Notes CCF non affichées (réglementation examen)
                            </p>
                        </div>

                        {myEvaluations.length === 0 ? (
                            <div className="bg-white rounded-xl p-10 text-center border border-zinc-200">
                                <BarChart2 size={28} strokeWidth={1.5} className="mx-auto mb-3 text-zinc-300" />
                                <p className="text-sm font-medium text-zinc-900">Aucune évaluation formative</p>
                                <p className="text-xs text-zinc-500 mt-1">Vos résultats formatifs apparaîtront ici dès leur saisie.</p>
                            </div>
                        ) : (
                            myEvaluations.map((ev: any) => {
                                const vals = Object.values(ev.ratings || {}).map((r: any) => RATING_VALUES[r] || 0);
                                const avg = vals.length > 0 ? (vals.reduce((a: number, b: number) => a + b, 0) / vals.length) : 0;
                                const isE4 = ev.domainId?.startsWith('E4');
                                return (
                                    <div key={ev.id} className="bg-white rounded-xl border border-zinc-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
                                        <div className="flex items-center justify-between px-5 py-4 bg-zinc-50/70 border-b border-zinc-200">
                                            <div>
                                                <h3 className="font-semibold text-sm text-zinc-950">
                                                    {DOMAIN_LABELS[ev.domainId] || ev.domainId || 'Évaluation'}
                                                </h3>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded bg-zinc-900 text-white">
                                                        {isE4 ? 'E4' : 'E6'}
                                                    </span>
                                                    <span className="font-mono text-[11px] text-zinc-500">
                                                        {ev.date ? new Date(ev.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className={`font-mono text-xl font-semibold tabular-nums ${avg >= 10 ? 'text-emerald-700' : 'text-red-700'}`}>
                                                {avg.toFixed(1)}<span className="text-xs font-normal text-zinc-400">/20</span>
                                            </div>
                                        </div>

                                        <div className="px-5 py-4">
                                            <p className="font-mono text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-3">
                                                Compétences évaluées
                                            </p>
                                            <div className="space-y-2">
                                                {Object.entries(ev.ratings || {}).map(([skillId, rating]: [string, any]) => (
                                                    <div key={skillId} className="flex items-center justify-between gap-2 text-xs">
                                                        <span className="text-zinc-600 flex-1 truncate">{skillId}</span>
                                                        <div className="flex items-center gap-2 shrink-0">
                                                            <span className={`font-mono text-[11px] font-medium px-2 py-0.5 rounded ${RATING_COLORS[rating] || 'bg-zinc-100 text-zinc-600'}`}>
                                                                {rating} · {RATING_FULL[rating]}
                                                            </span>
                                                            <span className="font-mono text-[11px] text-zinc-400 w-10 text-right tabular-nums">{RATING_VALUES[rating]}/20</span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {ev.comment && (
                                            <div className="mx-5 mb-5 bg-zinc-50 border border-zinc-200 rounded-lg p-3">
                                                <p className="font-mono text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                                                    <MessageSquare size={11} strokeWidth={1.75} className="text-blue-700" />
                                                    Observation du formateur
                                                </p>
                                                <p className="text-xs text-zinc-700 leading-relaxed">{ev.comment}</p>
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>
                )}

                {/* ── TAB: MES FICHES ── */}
                {activeTab === 'fiches' && (
                    <div className="space-y-4 animate-fade-in">
                        <div className="flex justify-between items-center gap-3">
                            <div>
                                <h2 className="text-base font-semibold text-zinc-950">
                                    {activeExamCode ? `Documents déposés — Bloc ${activeExamCode}` : 'Documents déposés'}
                                </h2>
                                {ficheAvg !== null && (
                                    <p className="text-xs text-zinc-500 mt-0.5">
                                        Moyenne fiches notées : <span className={`font-mono font-semibold ${ficheAvg >= 10 ? 'text-emerald-700' : 'text-red-700'}`}>{ficheAvg.toFixed(1)}/20</span>
                                    </p>
                                )}
                            </div>
                            <button
                                onClick={() => setShowUploadForm(!showUploadForm)}
                                className="bg-blue-700 text-white px-3.5 py-2 rounded-lg inline-flex items-center gap-1.5 font-medium hover:bg-blue-800 transition-colors text-xs"
                            >
                                <Plus size={14} strokeWidth={1.75} /> {activeExamCode ? `Déposer en ${activeExamCode}` : 'Nouveau dépôt'}
                            </button>
                        </div>

                        {showUploadForm && (
                            <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-sm animate-fade-in space-y-4">
                                <h3 className="text-sm font-semibold text-zinc-950">Déposer un document</h3>
                                <div>
                                    <label className="block text-xs font-medium text-zinc-700 mb-1.5">Titre *</label>
                                    <input
                                        type="text"
                                        value={newSubmission.title}
                                        onChange={e => setNewSubmission({ ...newSubmission, title: e.target.value })}
                                        className="w-full px-3 py-2 border border-zinc-200 rounded-lg focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 outline-none text-sm"
                                        placeholder="Ex: Fiche situation négociation — Entreprise X"
                                    />
                                </div>
                                {!defaultType && (
                                    <div>
                                        <label className="block text-xs font-medium text-zinc-700 mb-1.5">Type de document</label>
                                        <select
                                            value={newSubmission.type}
                                            onChange={e => setNewSubmission({ ...newSubmission, type: e.target.value })}
                                            className="w-full px-3 py-2 border border-zinc-200 rounded-lg focus:border-blue-700 outline-none text-sm bg-white"
                                        >
                                            <option value="E4_SITUATION">Fiche Situation E4 (Négociation)</option>
                                            <option value="E6_CR">Fiche Animation Commerciale (E6)</option>
                                            <option value="AUTRE">Autre Document / Preuve</option>
                                        </select>
                                    </div>
                                )}
                                <div>
                                    <label className="block text-xs font-medium text-zinc-700 mb-1.5">Fichier *</label>
                                    <div className="border border-dashed border-zinc-300 rounded-lg p-5 text-center hover:border-blue-700 transition-colors cursor-pointer relative bg-zinc-50/50">
                                        <input type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,.heic,.odt,.rtf,.txt,.xls,.xlsx,.pptx" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                                        <Upload size={18} strokeWidth={1.75} className="mx-auto mb-1.5 text-blue-700" />
                                        {newSubmission.file
                                            ? <p className="text-blue-700 font-medium text-xs">{newSubmission.file.name}</p>
                                            : <p className="text-zinc-600 text-xs">Cliquez pour sélectionner un fichier</p>}
                                        <p className="font-mono text-[10px] text-zinc-400 mt-1">PDF · DOCX · XLSX · PPTX · Images</p>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-zinc-700 mb-1.5">Message (optionnel)</label>
                                    <textarea
                                        value={newSubmission.message}
                                        onChange={e => setNewSubmission({ ...newSubmission, message: e.target.value })}
                                        className="w-full p-3 border border-zinc-200 rounded-lg h-20 focus:border-blue-700 outline-none resize-none text-xs"
                                        placeholder="Précision à transmettre au formateur..."
                                    />
                                </div>
                                <div className="flex justify-end gap-2">
                                    <button onClick={() => setShowUploadForm(false)} className="px-4 py-2 bg-white border border-zinc-200 text-zinc-700 font-medium rounded-lg hover:bg-zinc-50 text-xs">
                                        Annuler
                                    </button>
                                    <button onClick={handleSubmit} disabled={isSubmitting} className="px-4 py-2 bg-blue-700 text-white font-medium rounded-lg hover:bg-blue-800 disabled:opacity-50 text-xs">
                                        {isSubmitting ? 'Envoi...' : 'Transmettre'}
                                    </button>
                                </div>
                            </div>
                        )}

                        {visibleSubmissions.length === 0 ? (
                            <div className="bg-white rounded-xl p-10 text-center border border-zinc-200">
                                <FileText size={28} strokeWidth={1.5} className="mx-auto mb-3 text-zinc-300" />
                                <p className="text-sm font-medium text-zinc-900">
                                    {activeExamCode ? `Aucun document ${activeExamCode} déposé` : 'Aucun document déposé'}
                                </p>
                                <p className="text-xs text-zinc-500 mt-1">
                                    {activeExamCode
                                        ? `Déposez vos livrables ${activeExamCode} pour les transmettre à votre formateur.`
                                        : 'Déposez vos fiches E4 et dossiers E6 pour les transmettre.'}
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {visibleSubmissions.map(sub => (
                                    <div key={sub.id} className="bg-white rounded-xl border border-zinc-200 p-4 hover:border-zinc-300 transition-colors">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-start gap-3 flex-1 min-w-0">
                                                <div className="p-2 rounded-lg bg-zinc-100 border border-zinc-200 text-zinc-600 shrink-0">
                                                    <FileText size={16} strokeWidth={1.75} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="font-semibold text-zinc-950 text-sm truncate">{sub.deadline_title || sub.title || 'Document'}</h4>
                                                    <div className="flex flex-wrap items-center gap-2 mt-1">
                                                        <span className="font-mono text-[10px] font-medium uppercase px-2 py-0.5 rounded bg-zinc-100 border border-zinc-200 text-zinc-700">
                                                            {sub.submission_type === 'E4_SITUATION' ? 'Fiche E4' : sub.submission_type === 'E6_CR' ? 'Fiche E6' : 'Autre'}
                                                        </span>
                                                        {sub.grade !== null && sub.grade !== undefined && (
                                                            <span className={`font-mono text-[11px] font-semibold px-2 py-0.5 rounded border tabular-nums ${
                                                                parseFloat(sub.grade) >= 10
                                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                                    : 'bg-red-50 text-red-700 border-red-200'
                                                            }`}>
                                                                {sub.grade}/20
                                                            </span>
                                                        )}
                                                        <span className="font-mono text-[11px] text-zinc-400">
                                                            {sub.submitted_at || sub.date ? new Date(sub.submitted_at || sub.date).toLocaleDateString('fr-FR') : ''}
                                                        </span>
                                                    </div>
                                                    {sub.file_name && (
                                                        <p className="font-mono text-[11px] text-zinc-400 mt-1.5 truncate flex items-center gap-1">
                                                            <Paperclip size={11} strokeWidth={1.75} />
                                                            {sub.file_name}
                                                        </p>
                                                    )}
                                                    {sub.feedback && (
                                                        <div className="mt-2.5 bg-zinc-50 border border-zinc-200 rounded-lg p-2.5">
                                                            <p className="font-mono text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-0.5">Feedback formateur</p>
                                                            <p className="text-xs text-zinc-700">{sub.feedback}</p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex gap-1 shrink-0">
                                                {sub.file_url && (
                                                    <a
                                                        href={`${API_URL}${sub.file_url}`}
                                                        download target="_blank" rel="noreferrer"
                                                        className="p-2 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-colors"
                                                        title="Télécharger"
                                                    >
                                                        <Download size={15} strokeWidth={1.75} />
                                                    </a>
                                                )}
                                                <button
                                                    onClick={() => handleDelete(sub.id)}
                                                    className="p-2 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Supprimer"
                                                >
                                                    <Trash2 size={15} strokeWidth={1.75} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {visibleDeadlines.length > 0 && (
                            <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden mt-6">
                                <div className="px-5 py-3.5 border-b border-zinc-200 bg-zinc-50/70">
                                    <h3 className="font-semibold text-zinc-950 flex items-center gap-2 text-sm">
                                        <CalendarRange className="text-blue-700" size={15} strokeWidth={1.75} />
                                        {activeExamCode ? `Échéances ${activeExamCode}` : 'Toutes les échéances'}
                                    </h3>
                                </div>
                                <ul className="divide-y divide-zinc-100">
                                    {visibleDeadlines.map(dl => {
                                        const daysLeft = Math.ceil((new Date(dl.due_date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                                        const isPast = daysLeft < 0;
                                        const isUrgent = !isPast && daysLeft <= 3;
                                        return (
                                            <li key={dl.id} className={`px-5 py-3.5 flex justify-between items-center ${isPast ? 'opacity-50' : ''}`}>
                                                <div>
                                                    <p className={`font-medium text-sm ${isPast ? 'line-through text-zinc-400' : 'text-zinc-900'}`}>{dl.title}</p>
                                                    <p className="font-mono text-[11px] text-zinc-400 mt-0.5">
                                                        {dl.exam_type && <span className="text-blue-700 mr-1.5">{dl.exam_type}</span>}
                                                        {dl.document_type}
                                                        {dl.is_mandatory && <span className="ml-1.5 text-red-700">· Obligatoire</span>}
                                                    </p>
                                                    {dl.description && <p className="text-xs text-zinc-500 mt-1">{dl.description}</p>}
                                                </div>
                                                <div className="text-right shrink-0 ml-3">
                                                    <p className={`font-mono text-[11px] font-medium px-2 py-0.5 rounded border ${isPast ? 'bg-zinc-100 text-zinc-500 border-zinc-200' : isUrgent ? 'bg-red-50 text-red-700 border-red-200' : 'bg-zinc-100 text-zinc-700 border-zinc-200'}`}>
                                                        {isPast ? 'Passée' : daysLeft === 0 ? "Auj." : `J-${daysLeft}`}
                                                    </p>
                                                    <p className="font-mono text-[10px] text-zinc-400 mt-1">
                                                        {new Date(dl.due_date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                                                    </p>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        )}
                    </div>
                )}

                {/* ── TAB: MON COMPTE ── */}
                {activeTab === 'account' && (
                    <div className="space-y-4 animate-fade-in">
                        <div className="bg-white rounded-xl border border-zinc-200 p-5">
                            <div className="flex items-center gap-4 mb-5">
                                <div className="w-12 h-12 rounded-lg bg-zinc-950 text-white font-mono text-sm font-semibold flex items-center justify-center">
                                    {currentStudent?.name?.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() || '??'}
                                </div>
                                <div>
                                    <h3 className="font-semibold text-lg text-zinc-950">{currentStudent?.name}</h3>
                                    <p className="font-mono text-xs text-zinc-500">BTS NDRC · Espace Élève</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="bg-zinc-50 border border-zinc-200 rounded-lg p-3.5">
                                    <p className="text-zinc-500 text-xs mb-1">Fiches déposées</p>
                                    <p className="font-mono font-semibold text-zinc-950 text-xl tabular-nums">{submissions.length}</p>
                                </div>
                                <div className="bg-zinc-50 border border-zinc-200 rounded-lg p-3.5">
                                    <p className="text-zinc-500 text-xs mb-1">Évaluations formatives</p>
                                    <p className="font-mono font-semibold text-zinc-950 text-xl tabular-nums">{myEvaluations.length}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl border border-zinc-200 p-5">
                            <h2 className="text-sm font-semibold text-zinc-950 flex items-center gap-2 mb-3">
                                <Lock className="text-blue-700" size={15} strokeWidth={1.75} />
                                Sécurité du compte
                            </h2>
                            <div className="flex items-center justify-between gap-4">
                                <div>
                                    <p className="font-medium text-zinc-800 text-sm">Code personnel de connexion</p>
                                    <p className="text-xs text-zinc-500 mt-0.5">Modifiez votre code d&apos;accès à l&apos;espace élève.</p>
                                </div>
                                <button
                                    onClick={handleChangePassword}
                                    className="shrink-0 text-zinc-700 font-medium border border-zinc-200 bg-white px-3.5 py-2 rounded-lg hover:bg-zinc-50 transition-colors text-xs"
                                >
                                    Modifier
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="bg-white border border-zinc-200 rounded-xl p-5">
                                <h2 className="font-semibold text-zinc-950 mb-1 text-sm">Portabilité RGPD</h2>
                                <p className="text-xs text-zinc-500 mb-4 leading-relaxed">
                                    Exportez l&apos;ensemble de vos données (évaluations, historique) au format JSON (art. 20).
                                </p>
                                <button
                                    onClick={handleExportData}
                                    className="inline-flex items-center gap-1.5 text-zinc-800 font-medium border border-zinc-200 bg-zinc-50 px-3.5 py-2 rounded-lg hover:bg-zinc-100 transition-colors text-xs"
                                >
                                    <Download size={14} strokeWidth={1.75} /> Exporter (.json)
                                </button>
                            </div>

                            <div className="bg-white border border-red-200 rounded-xl p-5">
                                <h2 className="font-semibold text-red-700 mb-1 text-sm">Suppression du compte</h2>
                                <p className="text-xs text-zinc-500 mb-4 leading-relaxed">
                                    Supprime définitivement votre compte et vos documents (RGPD art. 17).
                                </p>
                                <button
                                    onClick={handleDeleteAccount}
                                    className="text-red-700 font-medium border border-red-200 bg-red-50 px-3.5 py-2 rounded-lg hover:bg-red-100 transition-colors text-xs"
                                >
                                    Supprimer mon compte
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>

            {!isEmbedded && (
                <footer className="py-5 border-t border-zinc-200 text-xs text-zinc-500 print:hidden bg-white">
                    <div className="max-w-3xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-3">
                        <span className="font-mono text-[11px] text-zinc-400">© {new Date().getFullYear()} CCF.NDRC — BTS NDRC</span>
                        <div className="flex items-center gap-5">
                            <Link href="/privacy" className="hover:text-zinc-900 transition-colors">
                                Politique de confidentialité
                            </Link>
                            <Link href="/legal" className="hover:text-zinc-900 transition-colors">
                                Mentions légales
                            </Link>
                        </div>
                    </div>
                </footer>
            )}
        </div>
    );
}
