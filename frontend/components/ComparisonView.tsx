import React, { useState, useMemo } from 'react';
import {
    ArrowLeft, TrendingUp, TrendingDown, MessageSquare, Store, Network, Handshake, Save
} from "lucide-react";
import { calculateGrade, RATINGS, Domain } from '../app/types';

const DOMAINS: Record<string, Domain> = {
    E6_DISTRIBUTION: { id: 'distrib', title: "E6.1", subtitle: "Distributeur", color: "", gradient: "from-zinc-900 to-zinc-800", icon: Store, skills: [] },
    E6_PARTENARIAT: { id: 'partenariat', title: "E6.2", subtitle: "Partenariat", color: "", gradient: "from-zinc-900 to-zinc-800", icon: Handshake, skills: [] },
    E6_VD: { id: 'vd', title: "E6.3", subtitle: "Vente Directe", color: "", gradient: "from-zinc-900 to-zinc-800", icon: Network, skills: [] }
};

const CCF_GRILLE = {
    sections: [
        { id: 'E6_DISTRIBUTION', skills: [{ id: 'ccf_distrib_1' }, { id: 'ccf_distrib_2' }] },
        { id: 'E6_PARTENARIAT', skills: [{ id: 'ccf_part_1' }, { id: 'ccf_part_2' }] },
        { id: 'E6_VD', skills: [{ id: 'ccf_vd_1' }, { id: 'ccf_vd_2' }] }
    ]
};

interface ComparisonViewProps {
    student: any;
    evaluations: any[];
    finalEvaluation: any;
    reflexiveData: any;
    onSaveReflexive: (studentId: number, data: any) => void;
    onBack: () => void;
}

const getInitials = (name: string) => {
    if (!name) return '??';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
};

export default function ComparisonView({ student, evaluations, finalEvaluation, reflexiveData, onSaveReflexive, onBack }: ComparisonViewProps) {
    const continuousAverages = useMemo(() => {
        if (!student) return {};
        const avgs: Record<string, string | null> = {};
        Object.keys(DOMAINS).forEach(domainId => {
            const domainEvals = evaluations.filter(e => e.studentId === student.id && e.domainId === domainId);
            let total = 0, count = 0;
            domainEvals.forEach(e => {
                const g = calculateGrade(e.ratings);
                if (g) { total += parseFloat(g); count++; }
            });
            avgs[domainId] = count > 0 ? (total / count).toFixed(1) : null;
        });
        return avgs;
    }, [student, evaluations]);

    const finalScores = useMemo(() => {
        if (!finalEvaluation) return {};
        const scores: Record<string, string | null> = {};

        CCF_GRILLE.sections.forEach(section => {
            const skillIds = section.skills.map(s => s.id);
            let total = 0, count = 0;

            skillIds.forEach(sid => {
                const rId = finalEvaluation.ratings[sid];
                const r = RATINGS.find(rt => rt.id === rId);
                if (r) { total += r.value; count++; }
            });
            scores[section.id] = count > 0 ? (total / count).toFixed(1) : null;
        });
        return scores;
    }, [finalEvaluation]);

    const [reflexiveInputs, setReflexiveInputs] = useState(reflexiveData || {});

    if (!student) return null;

    const handleReflexiveChange = (domainId: string, text: string) => {
        setReflexiveInputs((prev: any) => ({ ...prev, [domainId]: text }));
    };

    const saveAnalysis = () => {
        onSaveReflexive(student.id, reflexiveInputs);
    };

    return (
        <div className="animate-fade-in space-y-6">
            <button onClick={onBack} className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-950 transition-colors">
                <ArrowLeft size={15} strokeWidth={1.75} /> Retour
            </button>

            <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-zinc-950 text-white font-mono text-sm font-semibold flex items-center justify-center shrink-0">
                    {getInitials(student.name)}
                </div>
                <div>
                    <p className="font-mono text-xs uppercase tracking-[0.14em] text-blue-700">Analyse comparative</p>
                    <h1 className="text-xl font-semibold text-zinc-950">{student.name}</h1>
                    <p className="text-xs text-zinc-500 mt-0.5">Écarts entre évaluations formatives et épreuve certificative CCF</p>
                </div>
            </div>

            <div className="grid gap-4">
                {Object.entries(DOMAINS).map(([domainId, domainData]) => {
                    const contScore = continuousAverages[domainId];
                    const finScore = finalScores[domainId];
                    const gap = (contScore && finScore) ? (parseFloat(finScore) - parseFloat(contScore)).toFixed(1) : null;
                    const gapColor = gap && parseFloat(gap) > 0 ? 'text-emerald-700' : (gap && parseFloat(gap) < 0 ? 'text-red-700' : 'text-zinc-500');

                    return (
                        <div key={domainId} className="bg-white rounded-xl border border-zinc-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
                            <div className="px-5 py-3.5 border-b border-zinc-200 bg-zinc-50/70 flex items-center gap-2.5">
                                <domainData.icon size={15} strokeWidth={1.75} className="text-blue-700" />
                                <span className="font-mono text-xs font-semibold text-zinc-500">{domainData.title}</span>
                                <h3 className="text-sm font-semibold text-zinc-950">{domainData.subtitle}</h3>
                            </div>

                            <div className="p-5 space-y-5">
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                                    <div className="bg-zinc-50 rounded-lg p-4 border border-zinc-200">
                                        <div className="font-mono text-[0.7rem] text-zinc-500 uppercase tracking-wider mb-1">Moy. formative</div>
                                        <div className="font-mono text-xl font-semibold text-zinc-800 tabular-nums">{contScore || '—'}</div>
                                    </div>
                                    <div className="bg-white rounded-lg p-4 border border-zinc-200 flex flex-col items-center justify-center">
                                        <div className="font-mono text-[0.7rem] text-zinc-400 uppercase tracking-wider mb-1">Écart</div>
                                        {gap !== null ? (
                                            <div className={`font-mono text-xl font-semibold tabular-nums flex items-center gap-1 ${gapColor}`}>
                                                {parseFloat(gap) > 0 ? '+' : ''}{gap}
                                                {parseFloat(gap) >= 0 ? <TrendingUp size={15} strokeWidth={1.75} /> : <TrendingDown size={15} strokeWidth={1.75} />}
                                            </div>
                                        ) : <div className="font-mono text-zinc-300">—</div>}
                                    </div>
                                    <div className="bg-zinc-950 text-white rounded-lg p-4">
                                        <div className="font-mono text-[0.7rem] text-zinc-400 uppercase tracking-wider mb-1">Note CCF</div>
                                        <div className="font-mono text-xl font-semibold text-white tabular-nums">{finScore || '—'}</div>
                                    </div>
                                </div>

                                <div className="bg-zinc-50 rounded-lg p-4 border border-zinc-200">
                                    <label className="text-xs font-medium text-zinc-700 mb-2 flex items-center gap-1.5">
                                        <MessageSquare size={14} strokeWidth={1.75} className="text-blue-700" />
                                        Analyse réflexive de l&apos;écart
                                    </label>
                                    <textarea
                                        className="w-full bg-white border border-zinc-200 rounded-lg p-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 outline-none transition-all"
                                        rows={3}
                                        placeholder="Facteurs explicatifs de l'écart et actions correctives engagées..."
                                        value={reflexiveInputs[domainId] || ''}
                                        onChange={(e) => handleReflexiveChange(domainId, e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="flex justify-end pt-2">
                <button
                    onClick={saveAnalysis}
                    className="bg-blue-700 hover:bg-blue-800 text-white px-5 py-2.5 rounded-lg text-xs font-medium inline-flex items-center gap-2 transition-colors"
                >
                    <Save size={14} strokeWidth={1.75} /> Enregistrer l&apos;analyse
                </button>
            </div>
        </div>
    );
}
