import React, { useState, useEffect } from 'react';
import {
    LayoutGrid, Users, CalendarRange, FileText, FolderOpen,
    ShieldCheck, LogOut, Home, ClipboardCheck, Terminal
} from 'lucide-react';
import Link from 'next/link';
import BrandLogo from './BrandLogo';

// Import tracking system components
import ClassManager from './ClassManager';
import PlanningManager from './PlanningManager';
import StudentDeadlines from './StudentDeadlines';
import TeacherDashboard from './TeacherDashboard';
import SubmissionsManager from './SubmissionsManager';
import ScenarioGenerator from './ScenarioGenerator';
import AdminPanel from './AdminPanel';
import WelcomeDashboard from './WelcomeDashboard';
import StudentPortal from './StudentPortal';

interface TrackingSystemProps {
    user: any;
    onLogout: () => void;
    onSwitchMode: () => void;
    appMode?: 'evaluation' | 'tracking';
    setAppMode?: (mode: 'evaluation' | 'tracking') => void;
}

export default function TrackingSystem({ user, onLogout, onSwitchMode, appMode = 'tracking' }: TrackingSystemProps) {
    const getDefaultView = (role: string) => {
        if (role === 'admin') return 'admin';
        if (role === 'student') return 'deadlines';
        return 'welcome';
    };

    const [activeView, setActiveView] = useState(() => getDefaultView(user?.role));
    const [students, setStudents] = useState<any[]>([]);

    useEffect(() => {
        setActiveView(getDefaultView(user?.role));
    }, [user?.role]);

    useEffect(() => {
        const fetchStudents = async () => {
            const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
            try {
                const response = await fetch(`${API_URL}/api/students`, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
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
        if (user.role === 'teacher') {
            fetchStudents();
        }
    }, [user.role]);

    // If we're in evaluation mode, don't render TrackingSystem - let page.tsx handle it
    if (appMode === 'evaluation') {
        return null;
    }

    const getAvailableViews = () => {
        if (user.role === 'admin') {
            return [
                { id: 'admin', label: 'Administration', icon: ShieldCheck, section: 'Système' },
                { id: 'dashboard', label: 'Tableau de bord', icon: LayoutGrid, section: 'Système' },
            ];
        } else if (user.role === 'teacher') {
            return [
                { id: 'welcome', label: 'Vue d\'ensemble', icon: Home, section: 'Suivi' },
                { id: 'dashboard', label: 'Tableau de bord', icon: LayoutGrid, section: 'Suivi' },
                { id: 'classes', label: 'Classes & élèves', icon: Users, section: 'Suivi' },
                { id: 'planning', label: 'Planning annuel', icon: CalendarRange, section: 'Suivi' },
                { id: 'documents', label: 'Documents déposés', icon: FolderOpen, section: 'Suivi' },
                { id: 'scenario', label: 'Scénarios IA (E4)', icon: Terminal, section: 'Évaluation' },
                { id: 'evaluation', label: 'Grilles CCF E4/E6', icon: ClipboardCheck, action: 'switchMode', section: 'Évaluation' },
            ];
        } else if (user.role === 'student') {
            return [
                { id: 'deadlines', label: 'Mes échéances', icon: CalendarRange, section: 'Portail' },
                { id: 'remise_e4', label: 'Dépôt fiche E4', icon: FileText, section: 'Portail' },
                { id: 'remise_e6', label: 'Dépôt dossier E6', icon: FolderOpen, section: 'Portail' },
            ];
        }
        return [];
    };

    const views = getAvailableViews();

    const renderContent = () => {
        if (user.role === 'admin') {
            if (activeView === 'admin') return <AdminPanel />;
            if (activeView === 'dashboard') return <TeacherDashboard />;
        }

        if (user.role === 'teacher') {
            if (activeView === 'welcome') return <WelcomeDashboard onNavigate={(id) => {
                if (id === 'evaluation') {
                    onSwitchMode();
                } else {
                    setActiveView(id);
                }
            }} />;
            if (activeView === 'dashboard') return <TeacherDashboard />;
            if (activeView === 'classes') return <ClassManager />;
            if (activeView === 'planning') return <PlanningManager />;
            if (activeView === 'documents') return <SubmissionsManager />;
            if (activeView === 'scenario') return <ScenarioGenerator onBack={() => setActiveView('welcome')} blockType="E4" students={students} />;
        }

        if (user.role === 'student') {
            if (activeView === 'deadlines') return <StudentDeadlines />;
            if (activeView === 'remise_e4') return <StudentPortal students={[user]} currentUser={user} onBack={() => { }} defaultType="E4_SITUATION" />;
            if (activeView === 'remise_e6') return <StudentPortal students={[user]} currentUser={user} onBack={() => { }} defaultType="E6_CR" />;
        }

        return <div className="text-center py-12 text-sm text-zinc-500">Vue non disponible</div>;
    };

    const getRoleBadge = () => {
        const badges = {
            admin: { dot: 'bg-zinc-900', text: 'text-zinc-700', label: 'Admin' },
            teacher: { dot: 'bg-blue-700', text: 'text-zinc-700', label: 'Formateur' },
            student: { dot: 'bg-emerald-600', text: 'text-zinc-700', label: 'Élève' }
        };
        const badge = badges[user.role as keyof typeof badges] || badges.student;
        return (
            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 bg-zinc-100 border border-zinc-200 ${badge.text} text-[11px] font-mono uppercase tracking-wider rounded-md`}>
                <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                {badge.label}
            </span>
        );
    };

    const sections = Array.from(new Set(views.map(v => v.section)));

    return (
        <div className="min-h-screen bg-zinc-50 text-zinc-950">
            {/* Top Navigation Bar */}
            <header className="h-14 bg-white/95 backdrop-blur-sm border-b border-zinc-200 sticky top-0 z-50">
                <div className="h-full px-5 flex justify-between items-center">
                    <BrandLogo size="sm" variant="dark" subtitle="BTS NDRC" />

                    <div className="flex items-center gap-3">
                        <div className="hidden md:flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-md bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-700 font-mono font-semibold text-[11px]">
                                {user.name?.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() || 'U'}
                            </div>
                            <span className="text-sm font-medium text-zinc-900">{user.name}</span>
                            {getRoleBadge()}
                        </div>
                        <div className="hidden md:block w-px h-5 bg-zinc-200" />
                        <button
                            onClick={onLogout}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 rounded-lg transition-colors border border-zinc-200"
                        >
                            <LogOut size={14} strokeWidth={1.75} />
                            <span className="hidden sm:inline">Déconnexion</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* Side Navigation + Content */}
            <div className="flex">
                <aside className="w-60 bg-white border-r border-zinc-200 fixed left-0 top-14 bottom-0 overflow-y-auto z-40 print:hidden">
                    <div className="p-3 space-y-5">
                        {sections.map((section) => (
                            <div key={section}>
                                <p className="px-3 mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
                                    {section}
                                </p>
                                <nav className="space-y-0.5">
                                    {views.filter(v => v.section === section).map((view) => {
                                        const Icon = view.icon;
                                        const isActive = activeView === view.id;
                                        return (
                                            <button
                                                key={view.id}
                                                onClick={() => {
                                                    if (view.action === 'switchMode') {
                                                        onSwitchMode();
                                                    } else {
                                                        setActiveView(view.id);
                                                    }
                                                }}
                                                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors relative ${
                                                    isActive
                                                        ? 'bg-blue-50/80 text-blue-700 font-semibold'
                                                        : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/80 font-medium'
                                                }`}
                                            >
                                                {isActive && (
                                                    <span className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] bg-blue-700 rounded-r" />
                                                )}
                                                <Icon size={16} strokeWidth={1.75} className={isActive ? 'text-blue-700' : 'text-zinc-400'} />
                                                <span>{view.label}</span>
                                            </button>
                                        );
                                    })}
                                </nav>
                            </div>
                        ))}
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 ml-60 min-h-[calc(100vh-3.5rem)] flex flex-col print:ml-0">
                    <div className="flex-1">
                        {renderContent()}
                    </div>
                    <footer className="py-5 border-t border-zinc-200 text-xs text-zinc-500 print:hidden bg-white">
                        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-3">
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
                </main>
            </div>
        </div>
    );
}
