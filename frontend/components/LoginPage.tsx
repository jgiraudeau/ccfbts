"use client";

import React, { useState } from 'react';
import { User, Lock, Users, Briefcase, ShieldCheck, ClipboardCheck, LineChart, Terminal, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import BrandLogo from './BrandLogo';

interface LoginPageProps {
    onTeacherLogin: (user: any) => void;
    onStudentLogin: (user: any) => void;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function LoginPage({ onTeacherLogin, onStudentLogin }: LoginPageProps) {
    const [mode, setMode] = useState<'student' | 'teacher' | 'admin'>('student');

    // Admin Form
    const [aEmail, setAEmail] = useState('');
    const [aPassword, setAPassword] = useState('');

    // Teacher Form
    const [tEmail, setTEmail] = useState('');
    const [tPin, setTPin] = useState('');

    // Student Form
    const [sUsername, setSUsername] = useState('');
    const [sPassword, setSPassword] = useState('');
    const [sConsent, setSConsent] = useState(false);

    const handleAdminSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_URL}/api/auth/admin`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: aEmail, password: aPassword })
            });

            if (res.ok) {
                const userData = await res.json();
                if (userData.access_token) {
                    localStorage.setItem('token', userData.access_token);
                }
                onTeacherLogin(userData);
            } else {
                const errData = await res.json();
                alert(errData.detail || "Identifiants incorrects");
            }
        } catch (err) { alert("Erreur connexion"); }
    };

    const handleTeacherSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_URL}/api/auth/teacher`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: tEmail, pin: tPin })
            });

            if (res.ok) {
                const userData = await res.json();
                if (userData.access_token) {
                    localStorage.setItem('token', userData.access_token);
                }
                onTeacherLogin(userData);
            } else {
                const errData = await res.json();
                alert(errData.detail || "Identifiants incorrects");
            }
        } catch (err) { alert("Erreur connexion"); }
    };

    const handleStudentLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!sConsent) {
            alert("Veuillez accepter la politique de confidentialité pour continuer.");
            return;
        }

        try {
            const res = await fetch(`${API_URL}/api/auth/student`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: sUsername.toLowerCase().trim(),
                    password: sPassword
                })
            });

            if (res.ok) {
                const userData = await res.json();
                if (userData.access_token) {
                    localStorage.setItem('token', userData.access_token);
                }
                onStudentLogin(userData);
            } else {
                const errData = await res.json();
                alert(errData.detail || "Identifiant ou code incorrect");
            }
        } catch (err) { alert("Erreur d'authentification"); }
    };

    const inputClass =
        "w-full pl-10 pr-3.5 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-950 placeholder:text-zinc-400 hover:border-zinc-300 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 outline-none transition-all";

    return (
        <div className="min-h-screen bg-zinc-50 flex">
            {/* Panneau architectural gauche */}
            <aside className="hidden lg:flex lg:w-[44%] bg-tech-grid-dark text-white p-12 flex-col justify-between border-r border-zinc-800 relative">
                <div className="animate-fade-in">
                    <div className="flex items-center justify-between mb-16">
                        <BrandLogo size="md" variant="light" subtitle="Évaluation & Suivi" />
                        <span className="font-mono text-[11px] text-zinc-400 border border-zinc-800 bg-zinc-900/80 px-2.5 py-1 rounded-md tracking-wider">
                            BTS NDRC · E4 / E6
                        </span>
                    </div>

                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-blue-400 mb-4">
                        Environnement pédagogique
                    </p>
                    <h1 className="text-3xl xl:text-[38px] font-semibold tracking-[-0.03em] leading-[1.15] text-white mb-5 max-w-md">
                        Gestion rigoureuse des CCF et suivi de compétences.
                    </h1>
                    <p className="text-sm text-zinc-400 leading-relaxed max-w-md mb-12">
                        Centralisez les dépôts élèves, évaluez sur les grilles officielles E4 et E6, et pilotez la progression de vos classes sur une interface unifiée.
                    </p>

                    <div className="space-y-3 border-t border-zinc-800/90 pt-8">
                        <div className="flex items-start gap-3.5 py-2">
                            <div className="w-8 h-8 rounded-md bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0 mt-0.5 text-blue-400">
                                <ClipboardCheck size={16} strokeWidth={1.75} />
                            </div>
                            <div>
                                <h2 className="text-sm font-medium text-zinc-100">Grilles officielles E4 &amp; E6</h2>
                                <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">
                                    Calcul automatisé, suivi formatif continu et export prêt pour le jury CCF.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3.5 py-2">
                            <div className="w-8 h-8 rounded-md bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0 mt-0.5 text-blue-400">
                                <LineChart size={16} strokeWidth={1.75} />
                            </div>
                            <div>
                                <h2 className="text-sm font-medium text-zinc-100">Analyse d&apos;écarts &amp; traçabilité</h2>
                                <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">
                                    Suivi individuel des échéances, des fiches déposées et de l&apos;évolution des compétences.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3.5 py-2">
                            <div className="w-8 h-8 rounded-md bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0 mt-0.5 text-blue-400">
                                <Terminal size={16} strokeWidth={1.75} />
                            </div>
                            <div>
                                <h2 className="text-sm font-medium text-zinc-100">Génération de scénarios E4</h2>
                                <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">
                                    Production structurée de contextes de négociation et d&apos;objections assistée par IA.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="pt-8 border-t border-zinc-800/80 flex items-center justify-between text-[11px] font-mono text-zinc-500">
                    <span>ACCÈS SÉCURISÉ · RGPD</span>
                    <span>SESSION {new Date().getFullYear()}</span>
                </div>
            </aside>

            {/* Colonne Connexion */}
            <main className="w-full lg:w-[56%] flex flex-col items-center justify-center p-6 sm:p-12 bg-tech-grid-light">
                {/* Mobile Brand */}
                <div className="lg:hidden mb-8">
                    <BrandLogo size="lg" variant="dark" subtitle="BTS NDRC · E4 / E6" />
                </div>

                <div className="w-full max-w-[420px]">
                    <div className="mb-6">
                        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-500 mb-1.5">
                            Authentification
                        </p>
                        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-zinc-950">
                            Accéder à votre espace
                        </h2>
                    </div>

                    <div className="bg-white rounded-xl border border-zinc-200 shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden">
                        {/* Sélecteur de profil sobre */}
                        <div className="grid grid-cols-3 bg-zinc-100/80 p-1.5 gap-1 border-b border-zinc-200">
                            <button
                                type="button"
                                onClick={() => setMode('student')}
                                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-medium transition-all ${
                                    mode === 'student'
                                        ? 'bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-zinc-200/80'
                                        : 'text-zinc-500 hover:text-zinc-800'
                                }`}
                            >
                                <Users size={14} strokeWidth={1.75} />
                                <span>Élève</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setMode('teacher')}
                                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-medium transition-all ${
                                    mode === 'teacher'
                                        ? 'bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-zinc-200/80'
                                        : 'text-zinc-500 hover:text-zinc-800'
                                }`}
                            >
                                <Briefcase size={14} strokeWidth={1.75} />
                                <span>Formateur</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setMode('admin')}
                                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-medium transition-all ${
                                    mode === 'admin'
                                        ? 'bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-zinc-200/80'
                                        : 'text-zinc-500 hover:text-zinc-800'
                                }`}
                            >
                                <ShieldCheck size={14} strokeWidth={1.75} />
                                <span>Admin</span>
                            </button>
                        </div>

                        {/* Formulaires */}
                        <div className="p-6 sm:p-7">
                            {mode === 'admin' && (
                                <form onSubmit={handleAdminSubmit} className="space-y-4 animate-fade-in">
                                    <div className="pb-2">
                                        <h3 className="text-base font-semibold text-zinc-950">Administration</h3>
                                        <p className="text-xs text-zinc-500 mt-0.5">
                                            Gestion des comptes formateurs et supervision de la plateforme.
                                        </p>
                                    </div>

                                    <div className="space-y-3.5">
                                        <div>
                                            <label htmlFor="admin-email" className="block text-xs font-medium text-zinc-700 mb-1.5">
                                                Email administrateur
                                            </label>
                                            <div className="relative">
                                                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={15} strokeWidth={1.75} />
                                                <input
                                                    id="admin-email"
                                                    type="email"
                                                    required
                                                    value={aEmail}
                                                    onChange={e => setAEmail(e.target.value)}
                                                    className={inputClass}
                                                    placeholder="admin@etablissement.fr"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label htmlFor="admin-password" className="block text-xs font-medium text-zinc-700 mb-1.5">
                                                Mot de passe
                                            </label>
                                            <div className="relative">
                                                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={15} strokeWidth={1.75} />
                                                <input
                                                    id="admin-password"
                                                    type="password"
                                                    required
                                                    value={aPassword}
                                                    onChange={e => setAPassword(e.target.value)}
                                                    className={inputClass}
                                                    placeholder="••••••••••••"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        className="w-full mt-2 bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-medium py-2.5 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                                    >
                                        <span>Ouvrir la console admin</span>
                                        <ArrowRight size={15} strokeWidth={1.75} />
                                    </button>
                                </form>
                            )}

                            {mode === 'teacher' && (
                                <form onSubmit={handleTeacherSubmit} className="space-y-4 animate-fade-in">
                                    <div className="pb-2">
                                        <h3 className="text-base font-semibold text-zinc-950">Espace Formateur</h3>
                                        <p className="text-xs text-zinc-500 mt-0.5">
                                            Accédez à vos classes, grilles d&apos;évaluation et dépôts.
                                        </p>
                                    </div>

                                    <div className="space-y-3.5">
                                        <div>
                                            <label htmlFor="teacher-email" className="block text-xs font-medium text-zinc-700 mb-1.5">
                                                Email professionnel
                                            </label>
                                            <div className="relative">
                                                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={15} strokeWidth={1.75} />
                                                <input
                                                    id="teacher-email"
                                                    type="text"
                                                    required
                                                    value={tEmail}
                                                    onChange={e => setTEmail(e.target.value)}
                                                    className={inputClass}
                                                    placeholder="formateur@etablissement.fr"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label htmlFor="teacher-password" className="block text-xs font-medium text-zinc-700 mb-1.5">
                                                Mot de passe
                                            </label>
                                            <div className="relative">
                                                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={15} strokeWidth={1.75} />
                                                <input
                                                    id="teacher-password"
                                                    type="password"
                                                    required
                                                    value={tPin}
                                                    onChange={e => setTPin(e.target.value)}
                                                    className={inputClass}
                                                    placeholder="••••••••••••"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        className="w-full mt-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium py-2.5 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                                    >
                                        <span>Se connecter</span>
                                        <ArrowRight size={15} strokeWidth={1.75} />
                                    </button>
                                </form>
                            )}

                            {mode === 'student' && (
                                <form onSubmit={handleStudentLogin} className="space-y-4 animate-fade-in">
                                    <div className="pb-2">
                                        <h3 className="text-base font-semibold text-zinc-950">Portail Élève</h3>
                                        <p className="text-xs text-zinc-500 mt-0.5">
                                            Consultez vos échéances, déposez vos fiches et suivez vos évaluations.
                                        </p>
                                    </div>

                                    <div className="space-y-3.5">
                                        <div>
                                            <label htmlFor="student-username" className="block text-xs font-medium text-zinc-700 mb-1.5">
                                                Identifiant
                                            </label>
                                            <div className="relative">
                                                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={15} strokeWidth={1.75} />
                                                <input
                                                    id="student-username"
                                                    type="text"
                                                    required
                                                    value={sUsername}
                                                    onChange={e => setSUsername(e.target.value)}
                                                    className={`${inputClass} font-mono`}
                                                    placeholder="prenom-nom"
                                                />
                                            </div>
                                            <p className="text-[11px] text-zinc-400 mt-1">
                                                Identifiant communiqué par votre formateur.
                                            </p>
                                        </div>

                                        <div>
                                            <label htmlFor="student-password" className="block text-xs font-medium text-zinc-700 mb-1.5">
                                                Code d&apos;accès
                                            </label>
                                            <div className="relative">
                                                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={15} strokeWidth={1.75} />
                                                <input
                                                    id="student-password"
                                                    type="password"
                                                    required
                                                    value={sPassword}
                                                    onChange={e => setSPassword(e.target.value)}
                                                    className={inputClass}
                                                    placeholder="••••••••"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={sConsent}
                                            onChange={e => setSConsent(e.target.checked)}
                                            className="mt-0.5 w-4 h-4 rounded border-zinc-300"
                                        />
                                        <span className="text-xs text-zinc-500 leading-relaxed">
                                            J&apos;accepte la{" "}
                                            <Link href="/privacy" className="text-blue-700 hover:underline font-medium">
                                                politique de confidentialité
                                            </Link>{" "}
                                            et le traitement pédagogique de mes données.
                                        </span>
                                    </label>

                                    <button
                                        type="submit"
                                        disabled={!sConsent}
                                        className={`w-full mt-2 text-sm font-medium py-2.5 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 ${
                                            sConsent
                                                ? 'bg-blue-700 hover:bg-blue-800 text-white'
                                                : 'bg-zinc-100 text-zinc-400 border border-zinc-200 cursor-not-allowed'
                                        }`}
                                    >
                                        <span>Accéder au portail</span>
                                        <ArrowRight size={15} strokeWidth={1.75} />
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>

                    <div className="mt-6 flex items-center justify-between text-xs text-zinc-500 px-1">
                        <span className="font-mono text-[11px]">© {new Date().getFullYear()} CCF.NDRC</span>
                        <div className="flex items-center gap-4">
                            <Link href="/privacy" className="hover:text-zinc-900 transition-colors">
                                Confidentialité
                            </Link>
                            <Link href="/legal" className="hover:text-zinc-900 transition-colors">
                                Mentions légales
                            </Link>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
