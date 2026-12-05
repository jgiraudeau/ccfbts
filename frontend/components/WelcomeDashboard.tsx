import React from 'react';
import {
    LayoutGrid, Users, CalendarRange, ClipboardCheck,
    FolderOpen, Terminal, ArrowUpRight
} from 'lucide-react';

interface WelcomeDashboardProps {
    onNavigate: (viewId: string) => void;
}

export default function WelcomeDashboard({ onNavigate }: WelcomeDashboardProps) {
    const trackingModules = [
        {
            id: 'dashboard',
            code: 'MOD-01',
            icon: LayoutGrid,
            title: 'Tableau de bord',
            description: 'Supervisez les dépôts récents, le taux de complétion par classe et les actions en attente.',
        },
        {
            id: 'classes',
            code: 'MOD-02',
            icon: Users,
            title: 'Classes & élèves',
            description: 'Administrez vos promotions, générez les codes d\'accès et suivez les périodes de stage.',
        },
        {
            id: 'planning',
            code: 'MOD-03',
            icon: CalendarRange,
            title: 'Planning annuel',
            description: 'Programmez les jalons de remise E4/E6 et pilotez le calendrier pédagogique.',
        }
    ];

    const evaluationModules = [
        {
            id: 'evaluation',
            code: 'CCF-01',
            icon: ClipboardCheck,
            title: 'Grilles CCF E4 / E6',
            description: 'Évaluez sur le référentiel officiel, calculez les notes et exportez les dossiers.',
        },
        {
            id: 'scenario',
            code: 'CCF-02',
            icon: Terminal,
            title: 'Générateur de scénarios',
            description: 'Produisez des mises en situation professionnelle E4 contextualisées par IA.',
        },
        {
            id: 'documents',
            code: 'CCF-03',
            icon: FolderOpen,
            title: 'Documents déposés',
            description: 'Consultez, notez et commentez les fiches E4 et dossiers E6 remis par vos étudiants.',
        }
    ];

    const renderModuleCard = (mod: typeof trackingModules[0]) => {
        const Icon = mod.icon;
        return (
            <button
                key={mod.id}
                type="button"
                onClick={() => onNavigate(mod.id)}
                className="text-left bg-white rounded-xl p-5 border border-zinc-200 hover:border-zinc-300 hover:shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all group flex flex-col justify-between"
            >
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-9 h-9 rounded-lg bg-zinc-100 border border-zinc-200/80 text-zinc-700 group-hover:bg-blue-50 group-hover:text-blue-700 group-hover:border-blue-200 flex items-center justify-center transition-colors">
                            <Icon size={18} strokeWidth={1.75} />
                        </div>
                        <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[10px] text-zinc-400 tracking-wider">{mod.code}</span>
                            <ArrowUpRight size={15} strokeWidth={1.75} className="text-zinc-300 group-hover:text-blue-700 transition-colors" />
                        </div>
                    </div>
                    <h3 className="text-[15px] font-semibold text-zinc-950 mb-1.5 group-hover:text-blue-700 transition-colors">
                        {mod.title}
                    </h3>
                    <p className="text-xs text-zinc-500 leading-relaxed">
                        {mod.description}
                    </p>
                </div>
            </button>
        );
    };

    return (
        <div className="p-6 lg:p-8 max-w-6xl mx-auto space-y-10 animate-fade-in">
            {/* Header */}
            <div className="border-b border-zinc-200 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-blue-700 mb-1.5">
                        Espace Formateur
                    </p>
                    <h1 className="text-2xl font-semibold tracking-[-0.025em] text-zinc-950">
                        Vue d&apos;ensemble de la plateforme
                    </h1>
                    <p className="text-sm text-zinc-500 mt-1">
                        Accès direct aux modules de suivi pédagogique et aux grilles officielles BTS NDRC.
                    </p>
                </div>
                <span className="font-mono text-xs text-zinc-500 bg-white border border-zinc-200 px-3 py-1.5 rounded-lg self-start sm:self-auto">
                    Référentiel E4 · E6
                </span>
            </div>

            {/* Suivi pédagogique */}
            <section>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xs font-mono font-semibold uppercase tracking-[0.14em] text-zinc-500">
                        Suivi des promotions
                    </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {trackingModules.map(renderModuleCard)}
                </div>
            </section>

            {/* Évaluation & CCF */}
            <section>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xs font-mono font-semibold uppercase tracking-[0.14em] text-zinc-500">
                        Évaluation &amp; CCF
                    </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {evaluationModules.map(renderModuleCard)}
                </div>
            </section>

            {/* Workflow rapide */}
            <section className="bg-white rounded-xl border border-zinc-200 p-6">
                <div className="flex items-center justify-between mb-5">
                    <h2 className="text-sm font-semibold text-zinc-950">Flux de mise en route</h2>
                    <span className="font-mono text-[11px] text-zinc-400">3 ÉTAPES</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="flex items-start gap-3">
                        <span className="font-mono text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 w-7 h-7 rounded-md flex items-center justify-center shrink-0">
                            01
                        </span>
                        <div>
                            <p className="text-sm font-medium text-zinc-900">Structurer vos classes</p>
                            <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">
                                Créez vos groupes et importez les étudiants depuis le module Classes &amp; élèves.
                            </p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <span className="font-mono text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 w-7 h-7 rounded-md flex items-center justify-center shrink-0">
                            02
                        </span>
                        <div>
                            <p className="text-sm font-medium text-zinc-900">Planifier les échéances</p>
                            <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">
                                Définissez les dates limites de dépôt E4 et E6 dans le Planning annuel.
                            </p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <span className="font-mono text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 w-7 h-7 rounded-md flex items-center justify-center shrink-0">
                            03
                        </span>
                        <div>
                            <p className="text-sm font-medium text-zinc-900">Évaluer en continu &amp; CCF</p>
                            <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">
                                Validez les livrables et renseignez les grilles formatives et certificatives.
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
