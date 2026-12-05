import React, { useState, useEffect } from 'react';
import { ArrowLeft, Terminal, SlidersHorizontal, Copy, AlertCircle, Download, Play } from 'lucide-react';

interface ScenarioGeneratorProps {
    onBack: () => void;
    blockType: 'E4' | 'E6';
    students?: any[];
}

export default function ScenarioGenerator({ onBack, blockType, students = [] }: ScenarioGeneratorProps) {
    const [topic, setTopic] = useState('');
    const [scenarioType, setScenarioType] = useState('jeu_de_role_evenement');
    const [generatedContent, setGeneratedContent] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [refineInstruction, setRefineInstruction] = useState('');
    const [refining, setRefining] = useState(false);

    const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
    const [studentSubmissions, setStudentSubmissions] = useState<any[]>([]);

    useEffect(() => {
        if (selectedStudentId) {
            const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
            fetch(`${API_URL}/api/submissions/${selectedStudentId}?type=E4_SITUATION`)
                .then(res => res.json())
                .then(data => setStudentSubmissions(data))
                .catch(err => console.error(err));
        } else {
            setStudentSubmissions([]);
        }
    }, [selectedStudentId]);

    const loadSubmission = (content: string) => {
        setTopic(content);
        alert("Contenu chargé.");
    };

    const handleGenerate = async () => {
        if (!topic) return;
        setLoading(true);
        setError('');
        setGeneratedContent('');

        try {
            const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
            const response = await fetch(`${API_URL}/api/course`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    topic: topic,
                    document_type: scenarioType,
                    category: 'NDRC',
                    duration_hours: 4
                })
            });

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.detail || 'Erreur lors de la génération');
            }

            const data = await response.json();
            setGeneratedContent(data.content);
        } catch (err: any) {
            console.error(err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleRefine = async () => {
        if (!generatedContent || !refineInstruction) return;
        setRefining(true);
        setError('');

        try {
            const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
            const response = await fetch(`${API_URL}/api/refine`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    current_content: generatedContent,
                    instruction: refineInstruction,
                    track: 'NDRC'
                })
            });

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.detail || 'Erreur lors de la modification');
            }

            const data = await response.json();
            setGeneratedContent(data.content);
            setRefineInstruction('');
        } catch (err: any) {
            console.error(err);
            setError(err.message);
        } finally {
            setRefining(false);
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(generatedContent);
        alert('Copié dans le presse-papier.');
    };

    const handleExport = async (format: 'pdf' | 'docx') => {
        try {
            const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
            const selectedStudent = students?.find(s => s.id === selectedStudentId);
            const studentName = selectedStudent?.name || "";

            const response = await fetch(`${API_URL}/api/export-scenario/${format}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: topic || "Scénario E4",
                    scenario_type: scenarioType,
                    content: generatedContent,
                    exam_type: blockType,
                    student_name: studentName
                })
            });

            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `Sujet_${blockType}${studentName ? '_' + studentName.replace(' ', '_') : ''}.${format === 'docx' ? 'docx' : 'pdf'}`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                window.URL.revokeObjectURL(url);
            } else {
                alert("Erreur lors de l'export.");
            }
        } catch (error) {
            console.error(error);
            alert("Erreur de connexion.");
        }
    };

    return (
        <div className="p-6 lg:p-8 max-w-4xl mx-auto animate-fade-in space-y-6">
            <button
                onClick={onBack}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-950 transition-colors"
            >
                <ArrowLeft size={15} strokeWidth={1.75} /> Retour
            </button>

            <div className="bg-white rounded-xl border border-zinc-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
                <div className="bg-tech-grid-dark px-6 py-6 text-white border-b border-zinc-800">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-blue-400 mb-1">
                                Moteur IA · Référentiel {blockType}
                            </p>
                            <h2 className="text-xl font-semibold tracking-[-0.02em] flex items-center gap-2.5">
                                <Terminal size={18} strokeWidth={1.75} className="text-blue-400" />
                                Générateur de scénarios {blockType}
                            </h2>
                            <p className="text-xs text-zinc-400 mt-1 max-w-xl">
                                Produisez des sujets d&apos;examen structurés (contexte, rôle jury, objections) à partir d&apos;une fiche étudiante.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="p-6 space-y-6">
                    <div className="grid gap-5 md:grid-cols-2">
                        <div>
                            <label className="block text-xs font-medium text-zinc-700 mb-1.5">Type de mise en situation</label>
                            <select
                                value={scenarioType}
                                onChange={(e) => setScenarioType(e.target.value)}
                                className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg text-zinc-950 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 outline-none"
                            >
                                <option value="jeu_de_role_evenement">Situation B : Évènement commercial</option>
                                <option value="jeu_de_role">Situation A : Négociation vente</option>
                            </select>
                        </div>

                        {students && students.length > 0 && (
                            <div className="md:col-span-2 bg-zinc-50 p-4 rounded-xl border border-zinc-200 space-y-2.5">
                                <h4 className="font-mono text-[11px] font-semibold text-zinc-600 uppercase tracking-[0.14em] flex items-center gap-1.5">
                                    <Download size={13} strokeWidth={1.75} className="text-blue-700" />
                                    Importer depuis une fiche déposée
                                </h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <select
                                        className="px-3 py-2 bg-white border border-zinc-200 rounded-lg text-xs text-zinc-800 outline-none focus:border-blue-700"
                                        onChange={(e) => setSelectedStudentId(e.target.value ? parseInt(e.target.value) : null)}
                                        value={selectedStudentId || ''}
                                    >
                                        <option value="">Sélectionner un étudiant...</option>
                                        {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>

                                    {selectedStudentId && (
                                        <select
                                            className="px-3 py-2 bg-white border border-zinc-200 rounded-lg text-xs text-zinc-800 outline-none focus:border-blue-700"
                                            onChange={(e) => {
                                                const sub = studentSubmissions.find(s => s.id === parseInt(e.target.value));
                                                if (sub) loadSubmission(sub.content);
                                            }}
                                        >
                                            <option value="">Choisir une fiche...</option>
                                            {studentSubmissions.map(s => <option key={s.id} value={s.id}>{s.title} ({s.date})</option>)}
                                        </select>
                                    )}
                                </div>
                            </div>
                        )}

                        <div className="md:col-span-2">
                            <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                                Contexte / Fiche situation de l&apos;étudiant
                            </label>
                            <textarea
                                placeholder="Collez ici les éléments de la fiche situation (entreprise, offre, cible, objectifs, contraintes)..."
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                className="w-full p-3.5 text-sm bg-white border border-zinc-200 rounded-lg text-zinc-950 placeholder:text-zinc-400 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 outline-none h-40 resize-y"
                            />
                        </div>
                    </div>

                    <button
                        onClick={handleGenerate}
                        disabled={loading || !topic}
                        className={`w-full py-2.5 px-4 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                            loading || !topic
                                ? 'bg-zinc-100 text-zinc-400 border border-zinc-200 cursor-not-allowed'
                                : 'bg-blue-700 hover:bg-blue-800 text-white'
                        }`}
                    >
                        {loading ? (
                            <>
                                <span className="animate-spin rounded-full h-4 w-4 border-2 border-zinc-400 border-t-transparent" />
                                Génération en cours...
                            </>
                        ) : (
                            <>
                                <Play size={14} strokeWidth={1.75} /> Générer le sujet {blockType}
                            </>
                        )}
                    </button>

                    {error && (
                        <div className="p-3.5 bg-red-50 text-red-700 rounded-lg flex items-center gap-2.5 border border-red-200 text-xs">
                            <AlertCircle size={16} strokeWidth={1.75} className="shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    {generatedContent && (
                        <div className="pt-6 border-t border-zinc-200 space-y-5 animate-fade-in">
                            <div className="flex flex-wrap justify-between items-center gap-3">
                                <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500">
                                    Sujet généré
                                </h3>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleExport('pdf')}
                                        className="text-zinc-700 hover:text-zinc-950 font-medium text-xs inline-flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 transition-colors"
                                    >
                                        <Download size={13} strokeWidth={1.75} /> PDF
                                    </button>
                                    <button
                                        onClick={() => handleExport('docx')}
                                        className="text-zinc-700 hover:text-zinc-950 font-medium text-xs inline-flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 transition-colors"
                                    >
                                        <Download size={13} strokeWidth={1.75} /> Word
                                    </button>
                                    <button
                                        onClick={copyToClipboard}
                                        className="text-blue-700 hover:text-blue-900 font-medium text-xs inline-flex items-center gap-1.5 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200 hover:bg-blue-100/70 transition-colors"
                                    >
                                        <Copy size={13} strokeWidth={1.75} /> Copier
                                    </button>
                                </div>
                            </div>

                            <div className="bg-zinc-50 p-5 rounded-xl border border-zinc-200 font-mono text-xs leading-relaxed whitespace-pre-wrap text-zinc-800 max-h-[540px] overflow-y-auto">
                                {generatedContent}
                            </div>

                            <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-200 space-y-3">
                                <h4 className="font-mono text-[11px] font-semibold text-zinc-600 uppercase tracking-[0.14em] flex items-center gap-1.5">
                                    <SlidersHorizontal size={13} strokeWidth={1.75} className="text-blue-700" />
                                    Itérer / ajuster le scénario
                                </h4>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        placeholder="Ex: Ajouter une objection tarifaire, rendre l'acheteur plus exigeant..."
                                        value={refineInstruction}
                                        onChange={(e) => setRefineInstruction(e.target.value)}
                                        className="flex-1 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg focus:border-blue-700 outline-none"
                                        onKeyDown={(e) => e.key === 'Enter' && handleRefine()}
                                    />
                                    <button
                                        onClick={handleRefine}
                                        disabled={refining || !refineInstruction}
                                        className={`px-4 py-2 rounded-lg text-xs font-medium text-white transition-colors ${
                                            refining || !refineInstruction
                                                ? 'bg-zinc-300 cursor-not-allowed'
                                                : 'bg-zinc-950 hover:bg-zinc-800'
                                        }`}
                                    >
                                        {refining ? 'Traitement...' : 'Appliquer'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
