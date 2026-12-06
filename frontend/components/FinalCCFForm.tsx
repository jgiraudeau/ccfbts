import React, { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, ClipboardCheck, Save, Printer, Download } from "lucide-react";
import { calculateGrade, RATINGS } from '../app/types';
import { exportHTMLToWord } from '../app/lib/exportUtils';

// Structure conforme à l'Annexe VII-2 de la circulaire officielle
const CCF_GRILLE = {
    title: "GRILLE D'AIDE À L'ÉVALUATION - CCF",
    sections: [
        {
            id: 'E6_DISTRIBUTION',
            title: "Implanter et promouvoir l'offre chez les distributeurs",
            skills: [
                { id: 'ccf_distrib_1', name: "Valoriser l'offre sur le lieu de vente", desc: "Rigueur dans le suivi de l'application des accords de référencement, utilisation pertinente des techniques d'implantation et de valorisation des produits" },
                { id: 'ccf_distrib_2', name: "Développer la présence dans le réseau de distributeurs", desc: "Repérage des opportunités de référencement, qualité du diagnostic rayon, réseau et zone de prospection, pertinence des propositions et des actions pour développer la présence de la marque/produit" }
            ]
        },
        {
            id: 'E6_PARTENARIAT',
            title: "Développer et piloter un réseau de partenaires",
            skills: [
                { id: 'ccf_part_1', name: "Participer au développement d'un réseau de partenaires", desc: "Pertinence de la sélection de partenaires" },
                { id: 'ccf_part_2', name: "Mobiliser un réseau de partenaires et évaluer les performances", desc: "Efficience et rentabilité des actions de dynamisation du réseau" }
            ]
        },
        {
            id: 'E6_VD',
            title: "Créer et animer un réseau de vente directe",
            skills: [
                { id: 'ccf_vd_1', name: "Prospecter, organiser des rencontres et vendre en réunion", desc: "Développement du fichier des conseillers, professionnalisme et efficacité commerciale lors des ventes en réunion" },
                { id: 'ccf_vd_2', name: "Recruter et former des vendeurs à domicile", desc: "Pertinence et efficacité des actions de recrutement et de formation" },
                { id: 'ccf_vd_3', name: "Impulser une dynamique de réseau", desc: "Cohérence de l'animation réseau avec les orientations commerciales, respect de la réglementation et de l'éthique" }
            ]
        }
    ]
};

interface FinalCCFFormProps {
    students: any[];
    onSave: (data: any) => void;
    onCancel: () => void;
    initialData: any;
}

export default function FinalCCFForm({ students, onSave, onCancel, initialData }: FinalCCFFormProps) {
    const [selectedStudent, setSelectedStudent] = useState('');
    const [ratings, setRatings] = useState<Record<string, string>>({});
    const [globalComment, setGlobalComment] = useState('');

    const currentGrade = useMemo(() => calculateGrade(ratings), [ratings]);
    const selectedStudentData = useMemo(() => students.find(s => s.id.toString() === selectedStudent), [students, selectedStudent]);

    useEffect(() => {
        if (initialData) {
            if (initialData.studentId) setSelectedStudent(initialData.studentId.toString());
            setRatings(initialData.ratings || {});
            setGlobalComment(initialData.globalComment || '');
        }
    }, [initialData]);

    const handleSave = () => {
        if (!selectedStudent) return alert('Sélectionnez un candidat');
        onSave({
            id: initialData?.id ? initialData.id : Date.now(),
            studentId: parseInt(selectedStudent),
            date: initialData?.date ? initialData.date : new Date().toISOString(),
            ratings,
            globalComment
        });
    };

    return (
        <div id="ccf-grid-print" className="max-w-4xl mx-auto animate-fade-in print:max-w-none print:w-full print:bg-white print:text-black space-y-5">
            <div className="flex flex-wrap justify-between items-center gap-3 print:hidden">
                <button onClick={onCancel} className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-950 transition-colors">
                    <ArrowLeft size={15} strokeWidth={1.75} /> Retour
                </button>
                <div className="flex flex-wrap gap-2">
                    <button
                        onClick={() => window.print()}
                        className="px-3.5 py-2 bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-50 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
                        disabled={!selectedStudent}
                        title="Imprimer ou enregistrer en PDF via le navigateur"
                    >
                        <Printer size={14} strokeWidth={1.75} /> Imprimer / PDF
                    </button>
                    <button
                        onClick={() => {
                            const name = selectedStudentData?.name?.replace(/ /g, '_') || 'etudiant';
                            exportHTMLToWord('ccf-grid-print', `CCF_E6_${name}`);
                        }}
                        className="px-3.5 py-2 bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-50 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
                        disabled={!selectedStudent}
                    >
                        <Download size={14} strokeWidth={1.75} /> Word (.doc)
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-4 py-2 bg-zinc-950 text-white rounded-lg hover:bg-zinc-800 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                    >
                        <Save size={14} strokeWidth={1.75} /> {initialData?.id ? "Mettre à jour" : "Valider"}
                    </button>
                </div>
            </div>

            {/* EN-TÊTE OFFICIEL POUR IMPRESSION */}
            <div className="hidden print:block mb-8">
                <div className="text-center font-bold mb-6">
                    <div className="text-xl uppercase">BTS NÉGOCIATION ET DIGITALISATION DE LA RELATION CLIENT</div>
                    <div className="text-lg uppercase mt-1">E6 – RELATION CLIENT ET ANIMATION DE RÉSEAUX</div>
                    <div className="mt-4">
                        Évaluation en CCF - Durée 30 MINUTES - Coefficient 3
                    </div>
                    <div className="mt-2 text-lg underline">
                        Grille d&apos;aide à l&apos;Évaluation – Session 2026
                    </div>
                </div>

                <div className="border border-black p-4 mb-4 font-bold grid grid-cols-2 gap-4 text-sm">
                    <div>
                        NOM du CANDIDAT : <span className="font-normal uppercase">{selectedStudentData?.name?.split(' ')[0] || ''}</span>
                    </div>
                    <div>
                        Prénom du candidat : <span className="font-normal capitalize">{selectedStudentData?.name?.split(' ').slice(1).join(' ') || ''}</span>
                    </div>
                    <div className="col-span-2">
                        Dates Situation A : .............................................. Situation B : ..............................................
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl border border-zinc-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden print:shadow-none print:border-none print:rounded-none">
                <div className="bg-tech-grid-dark text-white px-5 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 print:hidden">
                    <div>
                        <p className="font-mono text-xs uppercase tracking-[0.16em] text-blue-400 mb-1">
                            Annexe VII-2 · Coefficient 3
                        </p>
                        <h2 className="text-lg font-semibold flex items-center gap-2 tracking-[-0.02em]">
                            <ClipboardCheck size={17} strokeWidth={1.75} className="text-blue-400" />
                            {initialData?.id ? "Modifier l'évaluation CCF E6" : "Évaluation CCF E6 — Session 2026"}
                        </h2>
                        <p className="text-xs text-zinc-400 mt-0.5">Grille officielle consolidée (Distribution, Partenariat, Vente Directe)</p>
                    </div>
                    <div className="bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2.5 text-center shrink-0">
                        <div className="font-mono text-2xl font-semibold text-white tabular-nums">{currentGrade || '—'}</div>
                        <div className="font-mono text-[0.7rem] text-zinc-400 uppercase tracking-wider">Note / 20</div>
                    </div>
                </div>

                <div className="p-6 print:p-0 space-y-6">
                    <div className="print:hidden">
                        <label className="block font-mono text-[0.7rem] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">Candidat</label>
                        <select
                            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-lg bg-white text-sm text-zinc-900 focus:border-blue-700 outline-none disabled:bg-zinc-100 disabled:text-zinc-500"
                            value={selectedStudent}
                            onChange={e => setSelectedStudent(e.target.value)}
                            disabled={!!initialData?.id}
                        >
                            <option value="">Sélectionner le candidat...</option>
                            {students.sort((a, b) => a.name.localeCompare(b.name)).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>

                    <div className="space-y-6 print:hidden">
                        {CCF_GRILLE.sections.map(section => (
                            <div key={section.id} className="border-t border-zinc-200 pt-5">
                                <h3 className="text-sm font-semibold text-zinc-950 mb-3 flex items-center gap-2">
                                    <span className="w-1.5 h-4 bg-blue-700 rounded-sm" />
                                    {section.title}
                                </h3>
                                <div className="grid gap-2.5">
                                    {section.skills.map(skill => (
                                        <div key={skill.id} className="bg-zinc-50/70 p-4 rounded-lg border border-zinc-200 hover:border-zinc-300 transition-colors">
                                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                                <div className="flex-1">
                                                    <div className="text-sm font-semibold text-zinc-950">{skill.name}</div>
                                                    <div className="text-xs text-zinc-500 mt-0.5 leading-relaxed">{skill.desc}</div>
                                                </div>
                                                <div className="flex gap-1.5 shrink-0">
                                                    {RATINGS.map(r => (
                                                        <button
                                                            key={r.id}
                                                            type="button"
                                                            onClick={() => setRatings(prev => ({ ...prev, [skill.id]: r.id }))}
                                                            className={`w-10 h-9 rounded-lg flex items-center justify-center font-mono text-xs font-semibold transition-colors border ${
                                                                ratings[skill.id] === r.id
                                                                    ? r.activeColor
                                                                    : 'bg-white border-zinc-200 text-zinc-500 hover:border-zinc-300 hover:text-zinc-900'
                                                            }`}
                                                            title={r.full}
                                                        >
                                                            {r.label}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* GRILLE IMPRESSION (TABLE HTML PURE POUR WORD) */}
                    <table className="hidden print:table w-full border-collapse border border-black text-xs mb-6 break-inside-avoid">
                        <thead>
                            <tr className="border-b-2 border-black bg-gray-100">
                                <th className="border-r border-black p-2 text-left">CRITÈRES D&apos;ÉVALUATION et COMPÉTENCES</th>
                                <th className="border-r border-black p-2 w-[40px] text-center">TI</th>
                                <th className="border-r border-black p-2 w-[40px] text-center">I</th>
                                <th className="border-r border-black p-2 w-[40px] text-center">S</th>
                                <th className="p-2 w-[40px] text-center">TS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {CCF_GRILLE.sections.map(section => (
                                <React.Fragment key={section.id}>
                                    <tr>
                                        <td colSpan={5} className="border border-black p-2 font-bold bg-gray-200 uppercase text-center">
                                            {section.title}
                                        </td>
                                    </tr>
                                    {section.skills.map(skill => (
                                        <tr key={`print-${skill.id}`} className="border-b border-black break-inside-avoid">
                                            <td className="border-r border-black p-2">
                                                <div className="font-bold">{skill.name}</div>
                                                <div className="italic text-[10px] text-gray-700">({skill.desc})</div>
                                            </td>
                                            {RATINGS.map(r => (
                                                <td key={`print-${skill.id}-${r.id}`} className="border-r border-black p-2 text-center font-bold text-lg align-middle">
                                                    {ratings[skill.id] === r.id ? 'X' : ''}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </React.Fragment>
                            ))}
                        </tbody>
                    </table>

                    <div className="pt-5 border-t border-zinc-200 print:hidden">
                        <label className="block font-mono text-[0.7rem] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                            Appréciation générale du jury
                        </label>
                        <textarea
                            className="w-full p-3.5 border border-zinc-200 rounded-lg bg-white text-sm text-zinc-900 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 outline-none"
                            rows={4}
                            placeholder="Synthèse des points forts et axes d'amélioration..."
                            value={globalComment}
                            onChange={e => setGlobalComment(e.target.value)}
                        />
                    </div>

                    <div className="flex justify-end gap-2 pt-2 print:hidden">
                        <button onClick={onCancel} className="px-4 py-2 rounded-lg text-xs font-medium text-zinc-700 bg-white border border-zinc-200 hover:bg-zinc-50">
                            Annuler
                        </button>
                        <button onClick={handleSave} className="px-5 py-2 bg-blue-700 text-white rounded-lg hover:bg-blue-800 text-xs font-medium inline-flex items-center gap-1.5">
                            <Save size={14} strokeWidth={1.75} /> {initialData?.id ? "Mettre à jour le CCF" : "Valider le CCF"}
                        </button>
                    </div>

                    {/* BAS DE PAGE OFFICIEL POUR IMPRESSION */}
                    <div className="hidden print:block mt-8 pt-4">
                        <div className="text-xs italic mb-4">TI : Très Insuffisant / I : Insuffisant / S : Satisfaisant /TS : Très satisfaisant</div>

                        <div className="border border-black p-4 flex justify-between h-48">
                            <div className="w-2/3">
                                <div className="font-bold underline mb-2">Appréciation de la commission :</div>
                                <div className="text-sm whitespace-pre-wrap">{globalComment}</div>
                            </div>
                            <div className="w-1/3 border-l border-black pl-4 flex flex-col items-center justify-center">
                                <div className="font-bold mb-2">NOTE sur 20</div>
                                <div className="text-3xl font-bold border-2 border-black w-24 h-24 flex items-center justify-center rounded-full">
                                    {currentGrade}
                                </div>
                            </div>
                        </div>

                        <div className="mt-6">
                            <div className="font-bold mb-4">Nom et signature des membres de la commission :</div>
                            <div className="grid grid-cols-2 gap-8 h-24">
                                <div className="border-b border-dotted border-gray-400">1.</div>
                                <div className="border-b border-dotted border-gray-400">2.</div>
                            </div>
                        </div>

                        <div className="text-[10px] text-center italic mt-12 text-gray-600">
                            Ce document d&apos;aide à l&apos;évaluation est à usage exclusif de la commission d&apos;interrogation,<br />il ne doit pas être communiqué au candidat.
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
