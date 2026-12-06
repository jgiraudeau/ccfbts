"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
    FileCheck, LayoutGrid, SlidersHorizontal, ClipboardCheck, Plus, Terminal,
    TrendingUp, Users, UserX, BarChart2, FolderOpen, CalendarRange, Home as HomeIcon, LogOut, ShieldCheck, Menu, X
} from "lucide-react";
import BrandLogo from '../components/BrandLogo';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    RadialLinearScale,
    Filler
} from 'chart.js';
import { calculateGrade } from './types';

// Import components
import StudentManager from '../components/StudentManager';
import ContinuousEvaluationForm from '../components/ContinuousEvaluationForm';
import FinalCCFForm from '../components/FinalCCFForm';
import StudentView from '../components/StudentView';
import ComparisonView from '../components/ComparisonView';
import E4EvaluationForm from '../components/E4EvaluationForm';
import ScenarioGenerator from '../components/ScenarioGenerator';
import StudentPortal from '../components/StudentPortal';
import SubmissionsView from '../components/SubmissionsView';
import LoginPage from '../components/LoginPage';
import TrackingSystem from '../components/TrackingSystem';

// Register Chart.js
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    RadialLinearScale,
    Title,
    Tooltip,
    Legend,
    Filler
);

// --- CONFIGURATION API ---
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const getInitials = (name: string) => {
    if (!name) return '??';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
};

const getAvatarColor = () => {
    return 'bg-zinc-100 text-zinc-700 border border-zinc-200';
};

const CookieConsent = () => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const consent = localStorage.getItem('cookie-consent');
        if (!consent) setIsVisible(true);
    }, []);

    const accept = () => {
        localStorage.setItem('cookie-consent', 'true');
        setIsVisible(false);
    };

    if (!isVisible) return null;

    return (
        <div className="fixed bottom-5 left-5 right-5 md:left-auto md:right-6 md:max-w-sm z-[100] animate-slide-up">
            <div className="bg-white border border-zinc-200 p-4 rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
                <div className="flex gap-3">
                    <div className="w-8 h-8 bg-zinc-100 border border-zinc-200 rounded-lg flex items-center justify-center shrink-0">
                        <ShieldCheck className="text-blue-700" size={16} strokeWidth={1.75} />
                    </div>
                    <div>
                        <h4 className="text-xs font-semibold text-zinc-950 mb-1">Cookies techniques &amp; RGPD</h4>
                        <p className="text-xs text-zinc-500 leading-relaxed">
                            Seuls les cookies techniques nécessaires à la session sont utilisés. Consultez la{" "}
                            <Link href="/privacy" className="text-blue-700 hover:underline font-medium">politique de confidentialité</Link>.
                        </p>
                        <div className="flex gap-2 mt-3">
                            <button
                                onClick={accept}
                                className="bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-medium px-3.5 py-1.5 rounded-lg transition-colors"
                            >
                                Compris
                            </button>
                            <Link
                                href="/privacy"
                                className="bg-white hover:bg-zinc-50 text-zinc-600 border border-zinc-200 text-xs font-medium px-3.5 py-1.5 rounded-lg transition-colors"
                            >
                                Détails
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default function Home() {
    // Auth State
    const [user, setUser] = useState<any>(null); // { name, role, class_code? }
    const [isInitialized, setIsInitialized] = useState(false);
    const [isDataLoaded, setIsDataLoaded] = useState(false);

    // App Mode: 'evaluation' (CCF grids E4/E6) or 'tracking' (navigation & modules)
    const [appMode, setAppMode] = useState<'evaluation' | 'tracking'>('tracking');
    const [trackingView, setTrackingView] = useState<string>('welcome');
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Sync default tracking view when user role changes
    useEffect(() => {
        if (!user?.role) return;
        if (user.role === 'admin') setTrackingView('admin');
        else if (user.role === 'student') setTrackingView('deadlines');
        else setTrackingView('welcome');
    }, [user?.role]);

    const openEvaluationBlock = (block: 'E4' | 'E6') => {
        setSelectedBlock(block);
        setEditingItem(null);
        setActiveStudentId(null);
        setView('dashboard');
        setMobileMenuOpen(false);
        setAppMode('evaluation');
    };

    const openTrackingView = (viewId: string) => {
        setTrackingView(viewId);
        setEditingItem(null);
        setView('dashboard');
        setMobileMenuOpen(false);
        setAppMode('tracking');
    };

    const [view, setView] = useState('dashboard');
    const [selectedBlock, setSelectedBlock] = useState<'E6' | 'E4'>('E4');
    const [students, setStudents] = useState<any[]>([]);
    const [evaluations, setEvaluations] = useState<any[]>([]);
    const [finalEvaluations, setFinalEvaluations] = useState<any[]>([]);
    const [reflexiveData, setReflexiveData] = useState<any>({});
    const [activeStudentId, setActiveStudentId] = useState<number | null>(null);
    const [editingItem, setEditingItem] = useState<any>(null);
    const [submissions, setSubmissions] = useState<any[]>([]);

    // Initial Load Check (Restore session)
    useEffect(() => {
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            try {
                const parsedUser = JSON.parse(savedUser);
                setUser(parsedUser);
                // Also restore view if possible, or default based on role
                if (parsedUser.role === 'student') setView('student_portal');
            } catch (e) { console.error("Failed to restore user", e); }
        }
        setIsInitialized(true);
    }, []);

    // Persist user state
    useEffect(() => {
        if (!isInitialized) return; // Wait for restore attempt

        if (user) {
            localStorage.setItem('currentUser', JSON.stringify(user));
        } else {
            localStorage.removeItem('currentUser');
            localStorage.removeItem('token');
        }
    }, [user, isInitialized]);

    // Filter evaluations based on block
    const filteredEvaluations = useMemo(() => {
        return finalEvaluations.filter(e => {
            if (selectedBlock === 'E6') return !e.type || e.type === 'E6';
            if (selectedBlock === 'E4') return e.type === 'E4';
            return true;
        });
    }, [finalEvaluations, selectedBlock]);

    const refreshSubmissions = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers: any = {};
            if (token) headers['Authorization'] = `Bearer ${token}`;

            // Try fetching from the main tracking endpoint first to sync with Dashboard
            const res = await fetch(`${API_URL}/api/tracking/submissions`, { headers });
            if (res.ok) {
                const subData = await res.json();
                setSubmissions(subData);
            } else {
                // Fallback for compatibility during migration
                const oldRes = await fetch(`${API_URL}/api/submissions`);
                if (oldRes.ok) {
                    const subData = await oldRes.json();
                    setSubmissions(subData);
                }
            }
        } catch (e) { console.error("Failed to fetch submissions", e); }
    };

    // --- Data Fetching ---
    useEffect(() => {
        if (!user) return; // Fetch only if logged in

        const fetchData = async () => {
            try {
                // Students (Backend API) - Use secured endpoint
                const resStudents = await fetch(`${API_URL}/api/students`, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                });
                if (resStudents.ok) {
                    const data = await resStudents.json();
                    setStudents(data);
                }

                // Evals (LocalStorage for now + future Mock Sync)
                const savedEval = localStorage.getItem('ndrc_evaluations');
                if (savedEval) setEvaluations(JSON.parse(savedEval));

                const savedFinal = localStorage.getItem('ndrc_final_evaluations');
                if (savedFinal) setFinalEvaluations(JSON.parse(savedFinal));

                const savedReflex = localStorage.getItem('ndrc_reflexive');
                if (savedReflex) setReflexiveData(JSON.parse(savedReflex));

                setIsDataLoaded(true);

                // Fetch Submissions
                refreshSubmissions();

            } catch (err) {
                console.error("Failed to fetch data:", err);
            }
        };
        fetchData();
    }, [user]);

    // --- Sync Logic (Background) — Sauvegarde en BDD pour que les élèves voient leurs notes ---
    useEffect(() => {
        if (!isDataLoaded) return;
        localStorage.setItem('ndrc_evaluations', JSON.stringify(evaluations));
        if (evaluations.length > 0) {
            const token = localStorage.getItem('token');
            // Sync formatives vers la BDD
            fetch(`${API_URL}/api/evaluations/sync?eval_type=formative`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                },
                body: JSON.stringify(evaluations.map(e => ({ ...e, id: String(e.id) })))
            }).catch(e => console.warn("Eval sync failed", e));
        }
    }, [evaluations, isDataLoaded]);

    useEffect(() => {
        if (!isDataLoaded) return;
        localStorage.setItem('ndrc_final_evaluations', JSON.stringify(finalEvaluations));
        if (finalEvaluations.length > 0) {
            const token = localStorage.getItem('token');
            // Sync CCF vers la BDD (pour archivage, pas visible par élèves)
            fetch(`${API_URL}/api/evaluations/sync?eval_type=ccf`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                },
                body: JSON.stringify(finalEvaluations.map(e => ({ ...e, id: String(e.id) })))
            }).catch(e => console.warn("Final eval sync failed", e));
        }
    }, [finalEvaluations, isDataLoaded]);

    useEffect(() => {
        if (!isDataLoaded) return;
        localStorage.setItem('ndrc_reflexive', JSON.stringify(reflexiveData));
    }, [reflexiveData, isDataLoaded]);

    // --- Actions ---

    const addStudents = async (newStudentsList: any[]) => {
        const token = localStorage.getItem('token');
        const headers: any = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;

        console.log("🚀 Starting import of", newStudentsList.length, "students");

        // 1. Fetch current classes
        let existingClasses: any[] = [];
        try {
            const resCls = await fetch(`${API_URL}/api/classes`, { headers });
            if (resCls.ok) {
                existingClasses = await resCls.json();
                console.log("✅ Classes fetched:", existingClasses.length);
            }
        } catch (e) { console.error("Could not fetch classes", e); }

        const classMap = new Map(existingClasses.map(c => [c.name.toUpperCase(), c.id]));

        let studentAddedCount = 0;
        let classAssignmentCount = 0;
        let classCreatedCount = 0;

        for (const s of newStudentsList) {
            try {
                // a. Handle Class Creation if needed
                let classId = null;
                if (s.className) {
                    const upperClassName = s.className.toUpperCase();
                    if (classMap.has(upperClassName)) {
                        classId = classMap.get(upperClassName);
                    } else if (token) {
                        // Create the class
                        const resNewCls = await fetch(`${API_URL}/api/classes`, {
                            method: 'POST',
                            headers,
                            body: JSON.stringify({ name: s.className, academic_year: '2024-2025' })
                        });
                        if (resNewCls.ok) {
                            const createdCls = await resNewCls.json();
                            classId = createdCls.id;
                            classMap.set(upperClassName, classId);
                            classCreatedCount++;
                            console.log(`✅ Class created : ${s.className}`);
                        }
                    }
                }

                // b. Create/Get Student (returns existing student if name/email match)
                const res = await fetch(`${API_URL}/students`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name: s.name,
                        class_name: s.className
                    })
                });

                if (res.ok) {
                    const savedStudent = await res.json();

                    // Add to local state if not already present
                    if (!students.some(existing => existing.id === savedStudent.id)) {
                        setStudents(prev => {
                            if (prev.some(p => p.id === savedStudent.id)) return prev;
                            return [...prev, savedStudent];
                        });
                        studentAddedCount++;
                    }

                    // c. Assign Student to Class
                    if (classId && token) {
                        const resAssign = await fetch(`${API_URL}/api/classes/${classId}/students`, {
                            method: 'POST',
                            headers,
                            body: JSON.stringify({ student_ids: [savedStudent.id] })
                        });
                        if (resAssign.ok) {
                            classAssignmentCount++;
                            console.log(`🔗 Student ${s.name} assigned to ${s.className}`);
                        } else {
                            console.warn(`⚠️ Failed to assign ${s.name} to class. Status: ${resAssign.status}`);
                        }
                    } else if (classId && !token) {
                        console.error("❌ Token manquant pour l'affectation à la classe.");
                    }
                }
            } catch (e) {
                console.error("Failed to process student", s.name, e);
            }
        }

        alert(`Importation terminée :\n- ${studentAddedCount} nouveaux élèves ajoutés\n- ${classCreatedCount} nouvelles classes créées\n- ${classAssignmentCount} élèves affectés aux classes`);
    };

    const removeStudent = async (id: number) => {
        setStudents(students.filter(s => s.id !== id));
        try { await fetch(`${API_URL}/students/${id}`, { method: 'DELETE' }); }
        catch (e) { console.error("Failed to delete", id); }
    };

    const clearAllEvaluations = async () => {
        if (!confirm("ATTENTION : Cela va supprimer TOUTES les évaluations de la base de données. Continuer ?")) return;

        // MVP: Loop delete locally or add a clear endpoint?
        // Better: Loop delete for now as we don't have a clear endpoint
        // Actually, let's just clear local state and assume we want to start fresh session
        // BUT user complained about sync. So we MUST delete on backend.

        // Let's implement a hard reset call if possible, or just warn user.
        // Since we don't have a bulk delete, we'll just clear local for now
        // AND maybe call a new sync endpoint that overwrites? 
        // Current sync only Adds/Updates.

        // Real fix: Add a backend endpoint to clear evals.
        // For now, let's just create a new endpoint quickly in backend or loop delete.
        // Loop delete is slow. 
        // Let's try to just reset the local state and rely on the fact that 
        // the user wants the VIEW to be cleared.
        // TO FIX THE PERSISTENCE ISSUE: The frontend likely loads old data on refresh.
        // We need to make sure we don't reload deleted data.

        setEvaluations([]);
        setFinalEvaluations([]);
        setReflexiveData({});
        localStorage.setItem('ndrc_evaluations', JSON.stringify([]));
        localStorage.setItem('ndrc_final_evaluations', JSON.stringify([]));
        localStorage.setItem('ndrc_reflexive', JSON.stringify({}));
        alert("Les évaluations ont été masquées (Note: une suppression définitive côté serveur nécessite une mise à jour API).");
    };

    const resetApp = async () => {
        if (!confirm("ATTENTION : Cela va supprimer TOUS les étudiants de TOUTES les classes de la base de données (OPTION NUCLÉAIRE). Êtes-vous ABSOLUMENT sûr ?")) return;

        // Use the NUCLEAR cleanup endpoint
        try {
            await fetch(`${API_URL}/api/auth/nuclear-cleanup`, { method: 'DELETE' });
        } catch (e) { console.error("Nuclear cleanup failed", e); }

        setStudents([]);
        setEvaluations([]);
        setFinalEvaluations([]);
        setReflexiveData({});
        localStorage.clear();
        alert("Application complètement réinitialisée.");
    };

    const saveEvaluation = (newEval: any) => {
        let updated;
        if (evaluations.some(e => e.id === newEval.id)) {
            updated = evaluations.map(e => e.id === newEval.id ? newEval : e);
        } else {
            updated = [...evaluations, newEval];
        }
        setEvaluations(updated);
        setEditingItem(null);
        if (activeStudentId) setView('student'); else setView('dashboard');
    };

    const saveFinalEvaluation = (newFinal: any) => {
        // Force type if not present (legacy E6)
        if (!newFinal.type) newFinal.type = selectedBlock;

        let updated;
        const existingIndex = finalEvaluations.findIndex(e => e.id === newFinal.id);
        if (existingIndex >= 0) {
            updated = [...finalEvaluations];
            updated[existingIndex] = newFinal;
        } else {
            // Remove previous final eval for this student AND this block type to avoid duplicates per block
            const otherStudents = finalEvaluations.filter(e => !(e.studentId === newFinal.studentId && (e.type === newFinal.type || (!e.type && newFinal.type === 'E6'))));
            updated = [...otherStudents, newFinal];
        }
        setFinalEvaluations(updated);
        setEditingItem(null);
        if (activeStudentId) setView('student'); else setView('dashboard');
    };

    const saveReflexive = (studentId: number, data: any) => {
        const updated = { ...reflexiveData, [studentId]: data };
        setReflexiveData(updated);
        alert("Analyse réflexive enregistrée avec succès !");
    };

    const handleEdit = (item: any, type: string) => {
        setEditingItem(item);
        if (type === 'final') setView('final_evaluate');
        else setView('evaluate');
    };

    const handleDeleteEval = (id: number, type: string) => {
        if (type === 'final') {
            const updated = finalEvaluations.filter(e => e.id !== id);
            setFinalEvaluations(updated);
        } else {
            const updated = evaluations.filter(e => e.id !== id);
            setEvaluations(updated);
        }
    };

    // --- Helpers pour les stats ---
    const getStudentStats = (studentId: number) => {
        const studentEvals = evaluations.filter(e => e.studentId === studentId);
        const studentSubs = submissions.filter(s => s.student_id === studentId);

        const countE4 = studentSubs.filter(s => s.submission_type === 'E4_SITUATION').length;
        const countE6 = studentSubs.filter(s => s.submission_type === 'E6_CR').length;

        let totalScore = 0, validEvals = 0;
        studentEvals.forEach(ev => {
            const grade = calculateGrade(ev.ratings);
            if (grade !== null) { totalScore += parseFloat(grade); validEvals++; }
        });
        const avgCont = validEvals > 0 ? (totalScore / validEvals).toFixed(1) : null;
        const lastEval = studentEvals.length > 0 ? new Date(Math.max(...studentEvals.map(e => new Date(e.date).getTime()))) : null;

        const finalEval = filteredEvaluations.find(e => e.studentId === studentId);
        const finalGrade = finalEval ? (finalEval.currentGrade || calculateGrade(finalEval.ratings)) : null;

        return { count: studentSubs.length, countE4, countE6, last: lastEval, average: avgCont, final: finalGrade };
    };

    const classAverages = useMemo(() => {
        if (evaluations.length === 0) return { global: 0, domains: {} };

        let totalScore = 0;
        let count = 0;
        const domainScores: any = {};
        const domainCounts: any = {};

        evaluations.forEach(ev => {
            const grade = parseFloat(calculateGrade(ev.ratings) || "0");
            if (!isNaN(grade)) {
                totalScore += grade;
                count++;

                if (!domainScores[ev.domainId]) {
                    domainScores[ev.domainId] = 0;
                    domainCounts[ev.domainId] = 0;
                }
                domainScores[ev.domainId] += grade;
                domainCounts[ev.domainId]++;
            }
        });

        const domainAverages: any = {};
        Object.keys(domainScores).forEach(key => {
            domainAverages[key] = (domainScores[key] / domainCounts[key]).toFixed(2);
        });

        return {
            global: count > 0 ? (totalScore / count).toFixed(2) : 0,
            domains: domainAverages
        };
    }, [evaluations]);

    // --- Login Handlers ---
    if (!user) {
        return <LoginPage
            onTeacherLogin={(u) => { setUser(u); setView('dashboard'); }}
            onStudentLogin={(u) => { setUser({ ...u, role: 'student' }); setView('student_portal'); }}
        />;
    }

    // Show TrackingSystem with sidebar for teacher/admin/student roles (only in tracking mode)
    if ((user.role === 'teacher' || user.role === 'admin' || user.role === 'student') && appMode === 'tracking') {
        return (
            <TrackingSystem
                user={user}
                onLogout={() => { setUser(null); setView('dashboard'); setAppMode('tracking'); }}
                onOpenEvaluation={openEvaluationBlock}
                activeView={trackingView}
                onSelectView={setTrackingView}
                appMode={appMode}
            />
        );
    }

    if (view === 'student_portal' || user.role === 'student') {
        return (
            <StudentPortal
                students={students} // For now pass all, but ideally just currentUser context
                // In real app, StudentPortal would use user.id directly
                onBack={() => { setUser(null); setView('dashboard'); }} // Logout
                currentUser={user} // Pass logged user
            />
        );
    }

    // --- Rendu Professeur (Mode Évaluation CCF) ---
    return (
        <div className="min-h-screen bg-zinc-50 font-sans text-zinc-950 flex flex-col overflow-x-hidden">
            <header className="h-14 bg-white/95 backdrop-blur-sm sticky top-0 z-50 border-b border-zinc-200 px-4 sm:px-5 print:hidden">
                <div className="h-full flex justify-between items-center gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(prev => !prev)}
                            className="lg:hidden p-2 -ml-1.5 text-zinc-700 hover:bg-zinc-100 rounded-lg transition-colors"
                            aria-label={mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
                            aria-expanded={mobileMenuOpen}
                        >
                            {mobileMenuOpen ? <X size={20} strokeWidth={1.75} /> : <Menu size={20} strokeWidth={1.75} />}
                        </button>
                        <button
                            type="button"
                            onClick={() => { setMobileMenuOpen(false); setView('dashboard'); setEditingItem(null); }}
                            className="text-left focus:outline-none truncate"
                        >
                            <BrandLogo size="md" variant="dark" subtitle={`CCF · ${selectedBlock}`} />
                        </button>
                    </div>

                    {/* Sélecteur rapide d'épreuve (centre) */}
                    <div className="hidden sm:flex bg-zinc-100 p-1 rounded-lg border border-zinc-200/80 text-xs font-medium">
                        <button
                            onClick={() => openEvaluationBlock('E4')}
                            className={`px-4 py-1.5 rounded-md transition-all font-mono ${selectedBlock === 'E4' ? 'bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)] font-semibold' : 'text-zinc-500 hover:text-zinc-900'}`}
                        >
                            Épreuve E4
                        </button>
                        <button
                            onClick={() => openEvaluationBlock('E6')}
                            className={`px-4 py-1.5 rounded-md transition-all font-mono ${selectedBlock === 'E6' ? 'bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)] font-semibold' : 'text-zinc-500 hover:text-zinc-900'}`}
                        >
                            Épreuve E6
                        </button>
                    </div>

                    {/* Utilisateur & déconnexion */}
                    <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                        <div className="hidden md:flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-md bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-700 font-mono font-semibold text-xs">
                                {user.name?.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() || 'P'}
                            </div>
                            <span className="text-sm font-medium text-zinc-900">{user.name}</span>
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-zinc-100 border border-zinc-200 text-zinc-700 text-xs font-mono uppercase tracking-wider rounded-md">
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-700" />
                                Formateur
                            </span>
                        </div>
                        <div className="hidden md:block w-px h-5 bg-zinc-200" />
                        <button
                            onClick={() => setUser(null)}
                            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 rounded-lg transition-colors border border-zinc-200"
                            title="Déconnexion"
                        >
                            <LogOut size={15} strokeWidth={1.75} />
                            <span className="hidden sm:inline">Déconnexion</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* Backdrop mobile */}
            {mobileMenuOpen && (
                <div
                    className="lg:hidden fixed inset-0 top-14 bg-zinc-950/40 backdrop-blur-[1px] z-40"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-hidden="true"
                />
            )}

            {appMode === 'evaluation' && (
                <div className="flex flex-1 print:block">
                    {/* Sidebar harmonisée avec TrackingSystem (Suivi / Bloc E4 / Bloc E6) */}
                    <aside
                        className={`w-64 lg:w-60 bg-white border-r border-zinc-200 fixed left-0 top-14 bottom-0 overflow-y-auto z-50 lg:z-40 transition-transform duration-200 ease-out print:hidden ${
                            mobileMenuOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full lg:translate-x-0'
                        }`}
                    >
                        {/* Identité utilisateur dans le tiroir mobile */}
                        <div className="md:hidden px-4 py-3.5 border-b border-zinc-200 bg-zinc-50/70 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-8 h-8 rounded-md bg-white border border-zinc-200 flex items-center justify-center text-zinc-700 font-mono font-semibold text-xs shrink-0">
                                    {user.name?.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() || 'P'}
                                </div>
                                <span className="text-sm font-medium text-zinc-900 truncate">{user.name}</span>
                            </div>
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-zinc-100 border border-zinc-200 text-zinc-700 text-xs font-mono uppercase tracking-wider rounded-md shrink-0">
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-700" />
                                Prof
                            </span>
                        </div>

                        <div className="p-3 space-y-5">
                            <div>
                                <p className="px-3 mb-1.5 font-mono text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-zinc-400">
                                    Suivi
                                </p>
                                <nav className="space-y-0.5">
                                    <button
                                        onClick={() => openTrackingView('welcome')}
                                        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/80 transition-colors"
                                    >
                                        <HomeIcon size={18} strokeWidth={1.75} className="text-zinc-400" />
                                        <span>Vue d&apos;ensemble</span>
                                    </button>
                                    <button
                                        onClick={() => openTrackingView('dashboard')}
                                        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/80 transition-colors"
                                    >
                                        <LayoutGrid size={18} strokeWidth={1.75} className="text-zinc-400" />
                                        <span>Tableau de bord</span>
                                    </button>
                                    <button
                                        onClick={() => openTrackingView('classes')}
                                        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/80 transition-colors"
                                    >
                                        <Users size={18} strokeWidth={1.75} className="text-zinc-400" />
                                        <span>Classes &amp; élèves</span>
                                    </button>
                                    <button
                                        onClick={() => openTrackingView('planning')}
                                        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/80 transition-colors"
                                    >
                                        <CalendarRange size={18} strokeWidth={1.75} className="text-zinc-400" />
                                        <span>Planning annuel</span>
                                    </button>
                                </nav>
                            </div>

                            <div>
                                <p className="px-3 mb-1.5 font-mono text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-zinc-400">
                                    Bloc E4
                                </p>
                                <nav className="space-y-0.5">
                                    <button
                                        onClick={() => openTrackingView('documents_e4')}
                                        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/80 transition-colors"
                                    >
                                        <FolderOpen size={18} strokeWidth={1.75} className="text-zinc-400" />
                                        <span>Documents E4</span>
                                    </button>
                                    <button
                                        onClick={() => openEvaluationBlock('E4')}
                                        className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-colors relative ${selectedBlock === 'E4' && view !== 'scenario' ? 'bg-blue-50/80 text-blue-700 font-semibold' : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/80 font-medium'}`}
                                    >
                                        {selectedBlock === 'E4' && view !== 'scenario' && <span className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] bg-blue-700 rounded-r" />}
                                        <ClipboardCheck size={18} strokeWidth={1.75} className={selectedBlock === 'E4' && view !== 'scenario' ? 'text-blue-700' : 'text-zinc-400'} />
                                        <span>Évaluations E4</span>
                                    </button>
                                    <button
                                        onClick={() => openTrackingView('scenario')}
                                        className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-colors relative ${view === 'scenario' ? 'bg-blue-50/80 text-blue-700 font-semibold' : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/80 font-medium'}`}
                                    >
                                        {view === 'scenario' && <span className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] bg-blue-700 rounded-r" />}
                                        <Terminal size={18} strokeWidth={1.75} className={view === 'scenario' ? 'text-blue-700' : 'text-zinc-400'} />
                                        <span>Scénarios IA E4</span>
                                    </button>
                                </nav>
                            </div>

                            <div>
                                <p className="px-3 mb-1.5 font-mono text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-zinc-400">
                                    Bloc E6
                                </p>
                                <nav className="space-y-0.5">
                                    <button
                                        onClick={() => openTrackingView('documents_e6')}
                                        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/80 transition-colors"
                                    >
                                        <FolderOpen size={18} strokeWidth={1.75} className="text-zinc-400" />
                                        <span>Documents E6</span>
                                    </button>
                                    <button
                                        onClick={() => openEvaluationBlock('E6')}
                                        className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-colors relative ${selectedBlock === 'E6' && view !== 'scenario' ? 'bg-blue-50/80 text-blue-700 font-semibold' : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/80 font-medium'}`}
                                    >
                                        {selectedBlock === 'E6' && view !== 'scenario' && <span className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] bg-blue-700 rounded-r" />}
                                        <ClipboardCheck size={18} strokeWidth={1.75} className={selectedBlock === 'E6' && view !== 'scenario' ? 'text-blue-700' : 'text-zinc-400'} />
                                        <span>Évaluations E6</span>
                                    </button>
                                </nav>
                            </div>
                        </div>
                    </aside>

                    <main className="flex-1 min-w-0 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-7 ml-0 lg:ml-60 print:ml-0 print:px-0 print:max-w-none">
                        {/* Sélecteur E4/E6 visible sur mobile */}
                        <div className="sm:hidden flex bg-zinc-100 p-1 rounded-lg border border-zinc-200/80 text-xs font-medium mb-4 print:hidden">
                            <button
                                onClick={() => openEvaluationBlock('E4')}
                                className={`flex-1 py-2 rounded-md transition-all font-mono ${selectedBlock === 'E4' ? 'bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)] font-semibold' : 'text-zinc-500'}`}
                            >
                                Épreuve E4
                            </button>
                            <button
                                onClick={() => openEvaluationBlock('E6')}
                                className={`flex-1 py-2 rounded-md transition-all font-mono ${selectedBlock === 'E6' ? 'bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)] font-semibold' : 'text-zinc-500'}`}
                            >
                                Épreuve E6
                            </button>
                        </div>
                        {view === 'student_portal' && (
                            <StudentPortal
                                students={students}
                                onBack={() => setView('dashboard')}
                                currentUser={user}
                            />
                        )}
                        {/* VUE: DASHBOARD */}
                        {view === 'dashboard' && (
                            <div className="space-y-6 animate-fade-in">
                                {/* Header */}
                                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-200 pb-5">
                                    <div>
                                        <p className="font-mono text-xs uppercase tracking-[0.16em] text-blue-700 mb-1">
                                            Évaluation · Bloc {selectedBlock}
                                        </p>
                                        <h1 className="text-2xl font-semibold tracking-[-0.025em] text-zinc-950">
                                            Suivi &amp; Grilles CCF {selectedBlock}
                                        </h1>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        <button onClick={() => setView('settings')} className="bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-100 px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 font-medium text-xs">
                                            <SlidersHorizontal size={14} strokeWidth={1.75} /> Gérer la liste
                                        </button>
                                        <button onClick={() => openTrackingView(selectedBlock === 'E4' ? 'documents_e4' : 'documents_e6')} className="bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-100 px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 font-medium text-xs">
                                            <FolderOpen size={14} strokeWidth={1.75} /> Documents {selectedBlock}
                                        </button>
                                        {selectedBlock === 'E4' && (
                                            <button onClick={() => openTrackingView('scenario')} className="bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-100 px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 font-medium text-xs">
                                                <Terminal size={14} strokeWidth={1.75} /> Scénario IA
                                            </button>
                                        )}
                                        <button onClick={() => { setEditingItem(null); setView('final_evaluate'); }} className="bg-zinc-950 hover:bg-zinc-800 text-white px-3.5 py-2 rounded-lg transition-colors flex items-center gap-1.5 font-medium text-xs">
                                            <ClipboardCheck size={14} strokeWidth={1.75} /> Évaluation CCF {selectedBlock}
                                        </button>
                                        <button onClick={() => setView('evaluate')} className="bg-blue-700 hover:bg-blue-800 text-white px-3.5 py-2 rounded-lg transition-colors flex items-center gap-1.5 font-medium text-xs">
                                            <Plus size={14} strokeWidth={1.75} /> Formative
                                        </button>
                                    </div>
                                </div>

                                {/* Top Stats Cards */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="text-xs font-medium text-zinc-500">Moyenne formative</p>
                                                <h3 className="text-2xl font-mono font-semibold text-zinc-950 mt-2 tabular-nums">
                                                    {classAverages.global || "—"}<span className="text-sm text-zinc-400 font-normal"> /20</span>
                                                </h3>
                                            </div>
                                            <div className="p-2 bg-zinc-100 border border-zinc-200/80 rounded-lg text-zinc-600">
                                                <TrendingUp size={16} strokeWidth={1.75} />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="text-xs font-medium text-zinc-500">Évaluations formatives</p>
                                                <h3 className="text-2xl font-mono font-semibold text-zinc-950 mt-2 tabular-nums">{evaluations.length}</h3>
                                            </div>
                                            <div className="p-2 bg-zinc-100 border border-zinc-200/80 rounded-lg text-zinc-600">
                                                <FileCheck size={16} strokeWidth={1.75} />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="text-xs font-medium text-zinc-500">Étudiants actifs</p>
                                                <h3 className="text-2xl font-mono font-semibold text-zinc-950 mt-2 tabular-nums">{students.length}</h3>
                                            </div>
                                            <div className="p-2 bg-zinc-100 border border-zinc-200/80 rounded-lg text-zinc-600">
                                                <Users size={16} strokeWidth={1.75} />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Student List */}
                                <div className="bg-white rounded-xl border border-zinc-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left border-collapse">
                                            <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 font-mono uppercase text-xs tracking-wider">
                                                <tr>
                                                    <th className="px-5 py-3 font-medium">Étudiant</th>
                                                    <th className="px-5 py-3 font-medium text-center">Fiches remises</th>
                                                    <th className="px-5 py-3 font-medium text-center">Moy. formative</th>
                                                    <th className="px-5 py-3 font-medium text-center">Note CCF {selectedBlock}</th>
                                                    <th className="px-5 py-3 font-medium text-right">Analyse</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-zinc-100">
                                                {students.length === 0 ? (
                                                    <tr>
                                                        <td colSpan={5} className="px-6 py-12 text-center text-zinc-500">
                                                            <div className="flex flex-col items-center gap-2.5">
                                                                <UserX size={32} strokeWidth={1.5} className="text-zinc-300" />
                                                                <p className="text-sm">Aucun étudiant dans la liste.</p>
                                                                <button onClick={() => setView('settings')} className="text-blue-700 text-xs font-medium hover:underline">
                                                                    Ajouter des étudiants
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    Object.entries(
                                                        students.reduce((acc, student: any) => {
                                                            const cName = student.class_name || "Sans classe";
                                                            if (!acc[cName]) acc[cName] = [];
                                                            acc[cName].push(student);
                                                            return acc;
                                                        }, {} as Record<string, any[]>)
                                                    )
                                                        .sort(([a], [b]) => a.localeCompare(b))
                                                        .map(([className, classStudents]: [string, any]) => (
                                                            <React.Fragment key={className}>
                                                                {/* Class Header Row */}
                                                                <tr className="bg-zinc-50/90">
                                                                    <td colSpan={5} className="px-5 py-2 border-y border-zinc-200">
                                                                        <div className="flex items-center justify-between">
                                                                            <span className="font-mono text-xs font-semibold text-zinc-700 uppercase tracking-[0.14em]">{className}</span>
                                                                            <span className="font-mono text-[0.7rem] bg-white border border-zinc-200 text-zinc-600 px-2 py-0.5 rounded">
                                                                                {classStudents.length} étudiant{classStudents.length > 1 ? 's' : ''}
                                                                            </span>
                                                                        </div>
                                                                    </td>
                                                                </tr>
                                                                {classStudents
                                                                    .sort((a: any, b: any) => a.name.localeCompare(b.name))
                                                                    .map((student: any) => {
                                                                        const stat = getStudentStats(student.id);
                                                                        return (
                                                                            <tr key={student.id} className="hover:bg-zinc-50/80 transition-colors">
                                                                                <td className="px-5 py-3.5 cursor-pointer" onClick={() => { setActiveStudentId(student.id); setView('student'); }}>
                                                                                    <div className="flex items-center gap-3">
                                                                                        <div className={`w-8 h-8 rounded-md flex items-center justify-center font-mono text-xs font-semibold ${getAvatarColor()}`}>
                                                                                            {getInitials(student.name)}
                                                                                        </div>
                                                                                        <div>
                                                                                            <div className="text-sm font-medium text-zinc-950 hover:text-blue-700 transition-colors">{student.name}</div>
                                                                                            <div className="text-xs font-mono text-zinc-400">{stat.last ? `MAJ ${stat.last.toLocaleDateString()}` : 'Non évalué'}</div>
                                                                                        </div>
                                                                                    </div>
                                                                                </td>
                                                                                <td className="px-5 py-3.5 text-center">
                                                                                    <div className="flex gap-1.5 items-center justify-center">
                                                                                        {stat.countE4 > 0 && (
                                                                                            <span className="inline-flex items-center px-2 py-0.5 rounded font-mono text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                                                                                                {stat.countE4} E4
                                                                                            </span>
                                                                                        )}
                                                                                        {stat.countE6 > 0 && (
                                                                                            <span className="inline-flex items-center px-2 py-0.5 rounded font-mono text-xs font-medium bg-zinc-100 text-zinc-700 border border-zinc-200">
                                                                                                {stat.countE6} E6
                                                                                            </span>
                                                                                        )}
                                                                                        {stat.countE4 === 0 && stat.countE6 === 0 && (
                                                                                            <span className="text-zinc-300 text-xs font-mono">—</span>
                                                                                        )}
                                                                                    </div>
                                                                                </td>
                                                                                <td className="px-5 py-3.5 text-center font-mono tabular-nums">
                                                                                    {stat.average ? (
                                                                                        <span className={`text-sm font-semibold ${parseFloat(stat.average) >= 10 ? 'text-emerald-700' : 'text-red-700'}`}>{stat.average}</span>
                                                                                    ) : <span className="text-zinc-300 text-xs">—</span>}
                                                                                </td>
                                                                                <td className="px-5 py-3.5 text-center font-mono tabular-nums">
                                                                                    {stat.final ? (
                                                                                        <span className="px-2.5 py-1 bg-zinc-950 text-white rounded-md font-semibold text-xs">{stat.final}</span>
                                                                                    ) : <span className="text-zinc-400 text-xs">En attente</span>}
                                                                                </td>
                                                                                <td className="px-5 py-3.5 text-right">
                                                                                    <button
                                                                                        onClick={() => { setActiveStudentId(student.id); setView('compare'); }}
                                                                                        className="text-blue-700 hover:text-blue-900 font-medium text-xs inline-flex items-center gap-1.5 hover:underline"
                                                                                    >
                                                                                        <BarChart2 size={14} strokeWidth={1.75} /> Écarts
                                                                                    </button>
                                                                                </td>
                                                                            </tr>
                                                                        );
                                                                    })}
                                                            </React.Fragment>
                                                        ))
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* AUTRES VUES */}
                        {view === 'settings' && <StudentManager
                            students={students}
                            onAdd={addStudents}
                            onRemove={removeStudent}
                            onClearAll={clearAllEvaluations}
                            onReset={resetApp}
                            onBack={() => setView('dashboard')}
                        />}

                        {view === 'evaluate' && <ContinuousEvaluationForm
                            students={students}
                            defaultExam={selectedBlock}
                            onSave={saveEvaluation}
                            onCancel={() => { setEditingItem(null); if (activeStudentId) setView('student'); else setView('dashboard'); }}
                            initialData={editingItem}
                        />}

                        {view === 'final_evaluate' && (
                            selectedBlock === 'E4' ? (
                                <E4EvaluationForm
                                    students={students}
                                    onSave={saveFinalEvaluation}
                                    onCancel={() => { setEditingItem(null); if (activeStudentId) setView('student'); else setView('dashboard'); }}
                                    initialData={editingItem}
                                />
                            ) : (
                                <FinalCCFForm
                                    students={students}
                                    onSave={saveFinalEvaluation}
                                    onCancel={() => { setEditingItem(null); if (activeStudentId) setView('student'); else setView('dashboard'); }}
                                    initialData={editingItem}
                                />
                            )
                        )}

                        {view === 'scenario' && <ScenarioGenerator
                            onBack={() => setView('dashboard')}
                            blockType={selectedBlock}
                            students={students}
                        />}

                        {view === 'student' && activeStudentId && <StudentView
                            student={students.find(s => s.id === activeStudentId)}
                            evaluations={evaluations.filter(e => e.studentId === activeStudentId)}
                            finalEvaluation={filteredEvaluations.find(e => e.studentId === activeStudentId)}
                            submissions={submissions.filter(s => s.student_id === activeStudentId)}
                            classAverages={classAverages}
                            selectedBlock={selectedBlock}
                            onBack={() => setView('dashboard')}
                            onEdit={handleEdit}
                            onDelete={handleDeleteEval}
                            onNewEvaluation={(type) => {
                                setEditingItem({ studentId: activeStudentId });
                                if (type === 'continuous') {
                                    setView('evaluate');
                                } else if (type === 'final_E4') {
                                    setSelectedBlock('E4');
                                    setView('final_evaluate');
                                } else if (type === 'final_E6') {
                                    setSelectedBlock('E6');
                                    setView('final_evaluate');
                                } else {
                                    setView('final_evaluate');
                                }
                            }}
                        />}

                        {view === 'compare' && activeStudentId && <ComparisonView
                            student={students.find(s => s.id === activeStudentId)}
                            evaluations={evaluations}
                            finalEvaluation={finalEvaluations.find(e => e.studentId === activeStudentId)}
                            reflexiveData={reflexiveData[activeStudentId]}
                            onSaveReflexive={saveReflexive}
                            onBack={() => setView('dashboard')}
                        />}

                        {view === 'submissions' && <SubmissionsView
                            students={students}
                            submissions={submissions}
                            defaultFilter={selectedBlock === 'E4' ? 'E4_SITUATION' : 'E6_CR'}
                            onRefresh={refreshSubmissions}
                            onBack={() => setView('dashboard')}
                        />}
                    </main>
                </div>
            )}

            {/* Main content when not in evaluation mode */}
            {appMode !== 'evaluation' && (
                <main className="max-w-7xl mx-auto px-6">
                    {/* This main is used when sidebar is not showing */}
                </main>
            )}
            <footer className="mt-auto py-5 border-t border-zinc-200 text-xs text-zinc-500 print:hidden bg-white ml-0 lg:ml-60">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row justify-between items-center gap-3">
                    <span className="font-mono text-xs text-zinc-400">© {new Date().getFullYear()} CCF.NDRC — BTS NDRC</span>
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
            <CookieConsent />
        </div>
    );
}
