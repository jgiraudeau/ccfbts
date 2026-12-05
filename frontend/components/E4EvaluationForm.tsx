import React, { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, ClipboardCheck, Save, FileText, Target, Users, Printer, Download } from "lucide-react";
import { calculateGrade, RATINGS } from '../app/types';
import { exportHTMLToWord } from '../app/lib/exportUtils';

// Structure conforme à l'Annexe V-4 de la circulaire officielle
const E4_GRILLE = {
    situationA: {
        id: 'E4_SITUATION_A',
        title: "Cibler et prospecter la clientèle",
        skills: [
            { id: 'E4.CIBLER_1', name: "Analyser un portefeuille client", desc: "Pertinence de l'analyse du portefeuille clients, qualification pertinente des prospects" },
            { id: 'E4.CIBLER_2', name: "Identifier des cibles de clientèle", desc: "Cohérence entre ciblage et démarche de prospection" },
            { id: 'E4.CIBLER_3', name: "Mettre en œuvre et évaluer une démarche de prospection", desc: "Efficacité des choix opérés" },
            { id: 'E4.CIBLER_4', name: "Développer des réseaux professionnels", desc: "Activation pertinente des réseaux professionnels" }
        ]
    },
    situationB_Nego: {
        id: 'E4_SITUATION_B_NEGO',
        title: "Négocier et accompagner la relation client",
        skills: [
            { id: 'E4.NEGOCIER_1', name: "Négocier et vendre une solution adaptée au client", desc: "Maîtrise de la relation interpersonnelle, efficacité de la négociation commerciale, pertinence de la solution proposée" },
            { id: 'E4.NEGOCIER_2', name: "Créer et maintenir une relation client durable", desc: "Personnalisation de la relation client, qualité du diagnostic et de l'accompagnement client, respect des engagements, évolutivité et enrichissement de la relation client" }
        ]
    },
    situationB_Event: {
        id: 'E4_SITUATION_B_EVENT',
        title: "Organiser et animer un évènement commercial",
        skills: [
            { id: 'E4.EVENT_1', name: "Organiser un évènement commercial", desc: "Pertinence du choix de l'événement commercial, efficacité de l'organisation au regard des contraintes logistiques, financières, commerciales" },
            { id: 'E4.EVENT_2', name: "Animer un évènement commercial", desc: "Qualité et efficacité de l'animation" },
            { id: 'E4.EVENT_3', name: "Exploiter un évènement commercial", desc: "Précision du bilan quantitatif et qualitatif de l'événement commercial, rigueur dans le suivi des contacts et des opportunités d'affaires" }
        ]
    },
    transversal: {
        id: 'E4_TRANSVERSAL',
        title: "Exploiter et mutualiser l'information commerciale",
        skills: [
            { id: 'E4.INFO_1', name: "Remonter, valoriser et partager l'information commerciale", desc: "Pertinence et qualité des informations collectées, sélection et hiérarchisation de l'information diffusée" },
            { id: 'E4.INFO_2', name: "Collaborer à l'interne en vue de développer l'expertise commerciale", desc: "Qualité des analyses commerciales et des propositions" }
        ]
    }
};

interface E4EvaluationFormProps {
    students: any[];
    onSave: (data: any) => void;
    onCancel: () => void;
    initialData: any;
}

export default function E4EvaluationForm({ students, onSave, onCancel, initialData }: E4EvaluationFormProps) {
    const [selectedStudent, setSelectedStudent] = useState('');
    const [ratings, setRatings] = useState<Record<string, string>>({});
    const [globalComment, setGlobalComment] = useState('');
    const [situationBType, setSituationBType] = useState<'nego' | 'event'>('nego');

    const [context, setContext] = useState({
        orgName: '',
        typeStructure: '',
        offre: '',
        clientele: ''
    });

    const currentGrade = useMemo(() => calculateGrade(ratings), [ratings]);
    const selectedStudentData = useMemo(() => students.find(s => s.id.toString() === selectedStudent), [students, selectedStudent]);

    useEffect(() => {
        if (initialData) {
            if (initialData.studentId) setSelectedStudent(initialData.studentId.toString());
            setRatings(initialData.ratings || {});
            setGlobalComment(initialData.globalComment || '');
            if (initialData.context) setContext(initialData.context);
            if (initialData.situationBType) setSituationBType(initialData.situationBType);
        }
    }, [initialData]);

    const handleSave = () => {
        if (!selectedStudent) return alert('Veuillez sélectionner un candidat');
        onSave({
            id: initialData?.id ? initialData.id : Date.now(),
            studentId: parseInt(selectedStudent),
            date: initialData?.date ? initialData.date : new Date().toISOString(),
            type: 'E4',
            situationBType,
            ratings,
            context,
            globalComment
        });
    };

    const renderSkillRow = (skill: any) => (
        <div key={skill.id} className="bg-zinc-50/70 p-4 print:p-2 rounded-lg border border-zinc-200 hover:border-zinc-300 transition-colors flex flex-col md:flex-row justify-between gap-4 items-start md:items-center print:bg-white print:shadow-none print:border-b print:border-gray-300 print:rounded-none print:break-inside-avoid">
            <div className="flex-1 print:flex-1">
                <div className="text-sm font-semibold text-zinc-950 print:text-sm">{skill.name}</div>
                <div className="text-xs text-zinc-500 mt-0.5 leading-relaxed">{skill.desc}</div>
            </div>
            <div className="flex gap-1.5 print:gap-4 print:items-center shrink-0">
                <div className="hidden print:flex text-xs font-bold text-gray-400 w-full justify-between px-2 mb-1">
                    <span>TI</span><span>I</span><span>S</span><span>TS</span>
                </div>
                {RATINGS.map(r => (
                    <button
                        key={r.id}
                        type="button"
                        onClick={() => setRatings(prev => ({ ...prev, [skill.id]: r.id }))}
                        className={`w-10 h-9 print:w-auto print:h-auto print:bg-transparent rounded-lg flex items-center justify-center font-mono text-xs font-semibold transition-colors border ${
                            ratings[skill.id] === r.id
                                ? r.activeColor + ' print:text-black print:border-none'
                                : 'bg-white border-zinc-200 text-zinc-500 hover:border-zinc-300 hover:text-zinc-900 print:text-transparent print:border-none'
                        }`}
                        title={r.full}
                    >
                        <span className="print:hidden">{r.label}</span>
                        <span className="hidden print:inline-block font-normal border border-black w-4 h-4 text-center leading-3">
                            {ratings[skill.id] === r.id ? 'X' : ''}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );

    return (
        <div id="ccf-grid-e4-print" className="max-w-5xl mx-auto animate-fade-in pb-16 print:bg-white print:text-black print:pb-0 space-y-5">
            {/* Barre d'actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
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
                            exportHTMLToWord('ccf-grid-e4-print', `CCF_E4_${name}`);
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
                        <Save size={14} strokeWidth={1.75} /> {initialData?.id ? "Mettre à jour" : "Valider le CCF E4"}
                    </button>
                </div>
            </div>

            {/* EN-TÊTE OFFICIEL POUR IMPRESSION */}
            <div className="hidden print:block mb-6">
                <div className="text-center font-bold mb-6">
                    <div className="text-xl uppercase">BTS NÉGOCIATION ET DIGITALISATION DE LA RELATION CLIENT</div>
                    <div className="text-lg uppercase mt-1">E4 – RELATION CLIENT ET NÉGOCIATION-VENTE</div>
                    <div className="mt-4">Évaluation en CCF - Coefficient 5</div>
                </div>

                <div className="border border-black p-4 mb-4 font-bold grid grid-cols-2 gap-4 text-sm">
                    <div>
                        NOM du CANDIDAT : <span className="font-normal uppercase">{selectedStudentData?.name?.split(' ')[0] || ''}</span>
                    </div>
                    <div>
                        Prénom du candidat : <span className="font-normal capitalize">{selectedStudentData?.name?.split(' ').slice(1).join(' ') || ''}</span>
                    </div>
                    <div className="col-span-2 mt-2 pt-2 border-t border-dashed border-gray-400 space-y-1 text-xs">
                        <div>Structure de stage ou d&apos;alternance : <span className="font-normal">{context.orgName || '..............................................'}</span></div>
                        <div>Offre Commerciale : <span className="font-normal">{context.offre || '..............................................'}</span></div>
                        <div>Type de Clientèle : <span className="font-normal">{context.clientele || '..............................................'}</span></div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 print:block">
                {/* Colonne Gauche : Candidat & Contexte */}
                <div className="lg:col-span-1 space-y-4 print:hidden">
                    <div className="bg-zinc-950 text-white rounded-xl p-5 border border-zinc-800">
                        <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400 mb-1">Note provisoire E4</div>
                        <div className="font-mono text-4xl font-semibold tabular-nums text-white">
                            {currentGrade || '—'}<span className="text-base text-zinc-400 font-normal"> /20</span>
                        </div>
                        <div className="font-mono text-[11px] text-blue-400 mt-2">COEFFICIENT 5 · ANNEXE V-4</div>
                    </div>

                    <div className="bg-white rounded-xl border border-zinc-200 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-4">
                        <h3 className="text-xs font-mono font-semibold uppercase tracking-[0.14em] text-zinc-500 flex items-center gap-1.5">
                            <Users size={14} strokeWidth={1.75} className="text-blue-700" /> Candidat
                        </h3>
                        <div>
                            <label className="block text-xs font-medium text-zinc-700 mb-1.5">Étudiant</label>
                            <select
                                className="w-full px-3 py-2 border border-zinc-200 rounded-lg bg-white text-sm text-zinc-900 focus:border-blue-700 outline-none disabled:bg-zinc-100"
                                value={selectedStudent}
                                onChange={e => setSelectedStudent(e.target.value)}
                                disabled={!!initialData?.id}
                            >
                                <option value="">Choisir...</option>
                                {students.sort((a, b) => a.name.localeCompare(b.name)).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>

                        <div className="border-t border-zinc-200 pt-4 space-y-3">
                            <h4 className="text-xs font-mono font-semibold uppercase tracking-[0.14em] text-zinc-500 flex items-center gap-1.5">
                                <FileText size={13} strokeWidth={1.75} /> Contexte fiche E4
                            </h4>
                            <div>
                                <label className="block text-xs text-zinc-600 mb-1">Organisation</label>
                                <input
                                    type="text"
                                    className="w-full px-3 py-2 text-xs border border-zinc-200 rounded-lg bg-white focus:border-blue-700 outline-none"
                                    placeholder="Ex: Agence immobilière..."
                                    value={context.orgName}
                                    onChange={e => setContext({ ...context, orgName: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-zinc-600 mb-1">Offre commerciale</label>
                                <input
                                    type="text"
                                    className="w-full px-3 py-2 text-xs border border-zinc-200 rounded-lg bg-white focus:border-blue-700 outline-none"
                                    placeholder="Ex: Mandat exclusif..."
                                    value={context.offre}
                                    onChange={e => setContext({ ...context, offre: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-zinc-600 mb-1">Type de clientèle</label>
                                <input
                                    type="text"
                                    className="w-full px-3 py-2 text-xs border border-zinc-200 rounded-lg bg-white focus:border-blue-700 outline-none"
                                    placeholder="Ex: Propriétaires..."
                                    value={context.clientele}
                                    onChange={e => setContext({ ...context, clientele: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Colonne Droite : Grille d'évaluation */}
                <div className="lg:col-span-2 space-y-5 print:space-y-4">
                    {/* Situation A */}
                    <div className="bg-white rounded-xl border border-zinc-200 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] print:p-0 print:border-none print:shadow-none print:break-inside-avoid">
                        <h3 className="text-sm font-semibold text-zinc-950 mb-4 flex items-center gap-2 print:text-sm print:bg-gray-100 print:p-2 print:border print:border-black print:mb-2">
                            <Target size={15} strokeWidth={1.75} className="text-blue-700 print:hidden" />
                            <span>{E4_GRILLE.situationA.title}</span>
                        </h3>
                        <div className="space-y-2.5 print:space-y-0 print:border print:border-black print:border-t-0 print:p-2">
                            {E4_GRILLE.situationA.skills.map(renderSkillRow)}
                        </div>
                    </div>

                    {/* Situation B */}
                    <div className="bg-white rounded-xl border border-zinc-200 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] print:p-0 print:border-none print:shadow-none print:break-inside-avoid">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 print:mb-2 print:bg-gray-100 print:p-2 print:border print:border-black">
                            <h3 className="text-sm font-semibold text-zinc-950 flex items-center gap-2 print:text-sm">
                                <ClipboardCheck size={15} strokeWidth={1.75} className="text-blue-700 print:hidden" />
                                <span>{situationBType === 'nego' ? E4_GRILLE.situationB_Nego.title : E4_GRILLE.situationB_Event.title}</span>
                            </h3>
                            <div className="bg-zinc-100 p-1 rounded-lg border border-zinc-200/80 flex text-xs font-medium print:hidden self-start sm:self-auto">
                                <button
                                    type="button"
                                    onClick={() => setSituationBType('nego')}
                                    className={`px-3 py-1 rounded-md transition-all ${situationBType === 'nego' ? 'bg-white text-zinc-950 shadow-sm font-semibold' : 'text-zinc-500 hover:text-zinc-900'}`}
                                >
                                    Négociation
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSituationBType('event')}
                                    className={`px-3 py-1 rounded-md transition-all ${situationBType === 'event' ? 'bg-white text-zinc-950 shadow-sm font-semibold' : 'text-zinc-500 hover:text-zinc-900'}`}
                                >
                                    Évènement
                                </button>
                            </div>
                        </div>

                        <div className="space-y-2.5 print:space-y-0 print:border print:border-black print:border-t-0 print:p-2">
                            {situationBType === 'nego'
                                ? E4_GRILLE.situationB_Nego.skills.map(renderSkillRow)
                                : E4_GRILLE.situationB_Event.skills.map(renderSkillRow)
                            }
                        </div>
                    </div>

                    {/* Transversal */}
                    <div className="bg-white rounded-xl border border-zinc-200 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] print:p-0 print:border-none print:shadow-none print:break-inside-avoid">
                        <h3 className="text-sm font-semibold text-zinc-950 mb-4 flex items-center gap-2 print:text-sm print:bg-gray-100 print:p-2 print:border print:border-black print:mb-2">
                            <FileText size={15} strokeWidth={1.75} className="text-blue-700 print:hidden" />
                            <span>{E4_GRILLE.transversal.title}</span>
                        </h3>
                        <div className="space-y-2.5 print:space-y-0 print:border print:border-black print:border-t-0 print:p-2">
                            {E4_GRILLE.transversal.skills.map(renderSkillRow)}
                        </div>
                    </div>

                    {/* Appréciation */}
                    <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)] print:mt-8 print:p-4 print:bg-white print:border-black">
                        <label className="block text-xs font-semibold text-zinc-700 mb-2 print:text-black">
                            Appréciation globale de la commission d&apos;évaluation
                        </label>
                        <div className="hidden print:block text-sm italic min-h-[100px]">{globalComment}</div>

                        <textarea
                            className="w-full p-3.5 border border-zinc-200 rounded-lg bg-white text-sm text-zinc-900 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 outline-none print:hidden"
                            rows={4}
                            placeholder="Points forts, axes de progrès..."
                            value={globalComment}
                            onChange={e => setGlobalComment(e.target.value)}
                        />

                        <div className="hidden print:flex justify-between items-end mt-12 mb-4 px-8 text-sm font-bold">
                            <div className="text-center">NOTE SUR 20 : <span className="text-2xl border-b border-black inline-block min-w-[60px] ml-2">{currentGrade}</span></div>
                            <div>Signatures des membres :</div>
                        </div>

                        <div className="mt-5 flex justify-end gap-2 print:hidden">
                            <button onClick={onCancel} className="px-4 py-2 rounded-lg text-xs font-medium text-zinc-700 bg-white border border-zinc-200 hover:bg-zinc-50 transition-colors">
                                Annuler
                            </button>
                            <button onClick={handleSave} className="px-5 py-2 bg-blue-700 text-white rounded-lg hover:bg-blue-800 text-xs font-medium inline-flex items-center gap-1.5 transition-colors">
                                <Save size={14} strokeWidth={1.75} /> Valider le CCF E4
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
