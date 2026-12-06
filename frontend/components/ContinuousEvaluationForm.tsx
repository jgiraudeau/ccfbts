import React, { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, Printer, Save } from "lucide-react";
import { calculateGrade, RATINGS, Domain, ExamType, Skill } from '../app/types';
import { DOMAINS } from '../app/constants';

interface ContinuousEvaluationFormProps {
    students: any[];
    defaultExam?: ExamType;
    onSave: (data: any) => void;
    onCancel: () => void;
    initialData: any;
}

export default function ContinuousEvaluationForm({ students, defaultExam = 'E6', onSave, onCancel, initialData }: ContinuousEvaluationFormProps) {
    const [selectedExam, setSelectedExam] = useState<ExamType>(defaultExam);

    const getDefaultDomain = (exam: ExamType) => {
        return Object.keys(DOMAINS).find(key => DOMAINS[key].exam === exam) || '';
    };

    const [selectedStudent, setSelectedStudent] = useState('');
    const [selectedDomain, setSelectedDomain] = useState(getDefaultDomain(defaultExam));
    const [ratings, setRatings] = useState<Record<string, string>>({});
    const [comment, setComment] = useState('');

    useEffect(() => {
        if (!initialData) {
            setSelectedDomain(getDefaultDomain(selectedExam));
            setRatings({});
        }
    }, [selectedExam, initialData]);

    const currentDomainData: Domain = DOMAINS[selectedDomain];
    const currentGrade = useMemo(() => calculateGrade(ratings), [ratings]);
    const selectedStudentData = useMemo(() => students.find(s => s.id.toString() === selectedStudent), [students, selectedStudent]);

    useEffect(() => {
        if (initialData) {
            if (initialData.studentId) setSelectedStudent(initialData.studentId.toString());
            const domain = DOMAINS[initialData.domainId];
            if (domain) {
                setSelectedExam(domain.exam || 'E6');
                setSelectedDomain(initialData.domainId);
            }
            setRatings(initialData.ratings || {});
            setComment(initialData.comment || '');
        }
    }, [initialData]);

    const filteredDomains = Object.entries(DOMAINS).filter(([, val]) => val.exam === selectedExam);

    return (
        <div className="max-w-4xl mx-auto animate-fade-in print:max-w-none print:w-full print:bg-white print:text-black space-y-5">
            <div className="flex justify-between items-center print:hidden">
                <button onClick={onCancel} className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-950 transition-colors">
                    <ArrowLeft size={15} strokeWidth={1.75} /> Retour
                </button>
                <button
                    onClick={() => window.print()}
                    className="px-3.5 py-2 bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-50 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
                    disabled={!selectedStudent || !selectedDomain}
                >
                    <Printer size={14} strokeWidth={1.75} /> Imprimer (A4)
                </button>
            </div>

            {/* EN-TÊTE OFFICIEL POUR IMPRESSION */}
            <div className="hidden print:block mb-8">
                <div className="text-center font-bold mb-6">
                    <div className="text-xl uppercase">BTS NÉGOCIATION ET DIGITALISATION DE LA RELATION CLIENT</div>
                    <div className="text-lg uppercase mt-1">
                        {selectedExam === 'E4' ? 'E4 – RELATION CLIENT ET NÉGOCIATION VENTE' : 'E6 – RELATION CLIENT ET ANIMATION DE RÉSEAUX'}
                    </div>
                    <div className="mt-4">
                        Évaluation en CCF - {selectedExam === 'E4' ? 'Coefficient 5' : 'Durée 30 MINUTES - Coefficient 3'}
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
                    <div className="col-span-2 capitalize">
                        ÉVALUATION : <span className="font-normal">{currentDomainData?.subtitle || ''}</span>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl border border-zinc-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden print:shadow-none print:border-none print:rounded-none">
                <div className="bg-tech-grid-dark px-5 sm:px-6 py-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 print:hidden">
                    <div>
                        <p className="font-mono text-xs uppercase tracking-[0.16em] text-blue-400 mb-1">
                            Évaluation formative · {selectedExam}
                        </p>
                        <h2 className="text-lg font-semibold tracking-[-0.02em]">
                            {initialData?.id ? "Modifier l'évaluation formative" : "Nouvelle évaluation formative"}
                        </h2>
                        <p className="text-xs text-zinc-400 mt-0.5">{currentDomainData?.title || 'Sélectionnez un domaine'}</p>
                    </div>
                    <div className="bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2.5 text-center shrink-0">
                        <div className="font-mono text-2xl font-semibold text-white tabular-nums">{currentGrade || '—'}</div>
                        <div className="font-mono text-[0.7rem] text-zinc-400 uppercase tracking-wider">/ 20</div>
                    </div>
                </div>

                <div className="p-6 print:p-0 space-y-6">
                    {/* Sélecteurs */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 print:hidden">
                        <div>
                            <label className="block font-mono text-[0.7rem] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">Épreuve</label>
                            <div className="flex bg-zinc-100 p-1 rounded-lg border border-zinc-200/80">
                                <button
                                    type="button"
                                    onClick={() => setSelectedExam('E6')}
                                    disabled={!!initialData?.id}
                                    className={`flex-1 py-1.5 rounded-md text-xs font-mono font-medium transition-all ${selectedExam === 'E6' ? 'bg-white shadow-sm text-zinc-950 font-semibold' : 'text-zinc-500 hover:text-zinc-800'}`}
                                >
                                    E6 (Bloc 3)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSelectedExam('E4')}
                                    disabled={!!initialData?.id}
                                    className={`flex-1 py-1.5 rounded-md text-xs font-mono font-medium transition-all ${selectedExam === 'E4' ? 'bg-white shadow-sm text-zinc-950 font-semibold' : 'text-zinc-500 hover:text-zinc-800'}`}
                                >
                                    E4 (Bloc 2)
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block font-mono text-[0.7rem] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">Étudiant</label>
                            <select
                                className="w-full px-3 py-2 border border-zinc-200 rounded-lg bg-white disabled:bg-zinc-100 disabled:text-zinc-500 text-sm text-zinc-900 focus:border-blue-700 outline-none"
                                value={selectedStudent}
                                onChange={e => setSelectedStudent(e.target.value)}
                                disabled={!!initialData?.id}
                            >
                                <option value="">Choisir un étudiant...</option>
                                {students.sort((a, b) => a.name.localeCompare(b.name)).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>

                        <div>
                            <label className="block font-mono text-[0.7rem] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">Domaine</label>
                            <select
                                className="w-full px-3 py-2 border border-zinc-200 rounded-lg bg-white text-sm text-zinc-900 focus:border-blue-700 outline-none"
                                value={selectedDomain}
                                onChange={e => { setSelectedDomain(e.target.value); setRatings({}); }}
                            >
                                {filteredDomains.map(([k, v]) => <option key={k} value={k}>{v.subtitle}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Grille d'évaluation */}
                    <div className="space-y-3 print:space-y-0">
                        {currentDomainData?.skills && currentDomainData.skills.length > 0 && (
                            <div className="hidden print:grid grid-cols-12 gap-2 border-b-2 border-black pb-2 font-bold text-center text-xs mt-4 mb-2">
                                <div className="col-span-8 text-left uppercase">CRITÈRES D&apos;ÉVALUATION et COMPÉTENCES</div>
                                <div className="col-span-1 border-l border-black overflow-hidden truncate">TI</div>
                                <div className="col-span-1 border-l border-black overflow-hidden truncate">I</div>
                                <div className="col-span-1 border-l border-black overflow-hidden truncate">S</div>
                                <div className="col-span-1 border-l border-black overflow-hidden truncate">TS</div>
                            </div>
                        )}

                        {currentDomainData?.skills.map((skill: Skill) => (
                            <div key={skill.id} className="p-4 bg-zinc-50/70 rounded-xl border border-zinc-200 hover:border-zinc-300 transition-colors print:bg-white print:p-0 print:border-none print:border-b print:border-gray-400 print:rounded-none break-inside-avoid">
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:hidden">
                                    <div className="flex-1">
                                        <span className="font-semibold text-zinc-950 block text-sm">{skill.name}</span>
                                        <div className="mt-2 flex flex-wrap gap-1.5">
                                            {skill.criteria.map((crt, idx) => (
                                                <span key={idx} className="bg-white border border-zinc-200 text-xs px-2 py-0.5 rounded-md text-zinc-500">{crt}</span>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="flex gap-1.5 shrink-0">
                                        {RATINGS.map(r => (
                                            <button
                                                key={r.id}
                                                type="button"
                                                onClick={() => setRatings(prev => ({ ...prev, [skill.id.toString()]: r.id }))}
                                                className={`w-10 h-9 rounded-lg flex items-center justify-center font-mono text-xs font-semibold transition-colors border ${
                                                    ratings[skill.id.toString()] === r.id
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

                                <div className="hidden print:grid grid-cols-12 gap-0 border-x border-b border-black text-xs items-stretch h-full">
                                    <div className="col-span-8 p-2">
                                        <div className="font-bold">{skill.name}</div>
                                        <div className="italic text-[10px] text-gray-700">({skill.criteria.join(', ')})</div>
                                    </div>
                                    {RATINGS.map((r) => (
                                        <div key={`printc-${skill.id}-${r.id}`} className="col-span-1 border-l border-black flex items-center justify-center align-middle font-bold text-lg">
                                            {ratings[skill.id.toString()] === r.id ? 'X' : ''}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="print:hidden">
                        <label className="font-mono text-[0.7rem] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5 block">
                            Commentaire / Feedback
                        </label>
                        <textarea
                            className="w-full p-3.5 border border-zinc-200 rounded-lg bg-white text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 outline-none"
                            rows={3}
                            placeholder="Observations, points forts, axes d'amélioration..."
                            value={comment}
                            onChange={e => setComment(e.target.value)}
                        />
                    </div>

                    <div className="flex justify-end gap-2 pt-4 border-t border-zinc-200 print:hidden">
                        <button onClick={onCancel} className="px-4 py-2 text-xs font-medium text-zinc-600 bg-white border border-zinc-200 hover:bg-zinc-50 rounded-lg transition-colors">
                            Annuler
                        </button>
                        <button
                            onClick={() => {
                                if (!selectedStudent) return alert('Sélectionnez un étudiant');
                                if (!selectedDomain) return alert('Sélectionnez un domaine');
                                onSave({
                                    id: initialData?.id ? initialData.id : Date.now(),
                                    studentId: parseInt(selectedStudent),
                                    domainId: selectedDomain,
                                    date: initialData?.date ? initialData.date : new Date().toISOString(),
                                    ratings,
                                    comment
                                });
                            }}
                            className="px-5 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                        >
                            <Save size={14} strokeWidth={1.75} />
                            {initialData?.id ? "Mettre à jour" : "Enregistrer"}
                        </button>
                    </div>

                    {/* BAS DE PAGE OFFICIEL POUR IMPRESSION */}
                    <div className="hidden print:block mt-8 pt-4">
                        <div className="text-xs italic mb-4">TI : Très Insuffisant / I : Insuffisant / S : Satisfaisant /TS : Très satisfaisant</div>

                        <div className="border border-black p-4 flex justify-between h-48">
                            <div className="w-2/3">
                                <div className="font-bold underline mb-2">Appréciation de la commission :</div>
                                <div className="text-sm whitespace-pre-wrap">{comment}</div>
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
