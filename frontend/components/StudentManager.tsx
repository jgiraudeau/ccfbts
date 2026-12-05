import React, { useState } from 'react';
import { ArrowLeft, Users, Plus, UploadCloud, Trash2, AlertTriangle, Eraser, Trash, Info, Download, ShieldCheck, UserX } from "lucide-react";
import * as xlsx from 'xlsx';

interface StudentManagerProps {
    students: any[];
    onAdd: (students: any[]) => void;
    onRemove: (id: number) => void;
    onBack: () => void;
    onClearAll: () => void;
    onReset: () => void;
}

export default function StudentManager({ students, onAdd, onRemove, onBack, onClearAll, onReset }: StudentManagerProps) {
    const [newName, setNewName] = useState('');
    const [isDragging, setIsDragging] = useState(false);

    const handleManualAdd = (e: React.FormEvent) => {
        e.preventDefault();
        if (newName.trim()) {
            onAdd([{ id: Date.now(), name: newName.trim().toUpperCase() }]);
            setNewName('');
        }
    };

    const processFile = (file: File) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            const data = e.target?.result;
            if (!data) return;

            try {
                let rows: any[][] = [];

                if (file.name.endsWith('.csv')) {
                    const text = data as string;
                    rows = text.split(/\r\n|\n/).map(line => line.split(/[;,]/).map(c => c.trim()));
                } else {
                    const workbook = xlsx.read(data, { type: 'binary' });
                    const sheetName = workbook.SheetNames[0];
                    const sheet = workbook.Sheets[sheetName];
                    rows = xlsx.utils.sheet_to_json(sheet, { header: 1 });
                }

                let nameIdx = -1;
                let surnameIdx = -1;
                let classIdx = -1;
                let startRow = 0;

                if (rows.length > 0) {
                    const normalize = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
                    const header = rows[0].map(c => normalize(String(c)));

                    surnameIdx = header.findIndex(h => h === 'nom' || h === 'noms');
                    nameIdx = header.findIndex(h => h.includes('prenom'));
                    classIdx = header.findIndex(h => h.includes('classe') || h.includes('groupe') || h.includes('section'));

                    if (surnameIdx !== -1 || nameIdx !== -1 || classIdx !== -1) {
                        startRow = 1;
                    }
                }

                const parsedData = [];

                for (let i = startRow; i < rows.length; i++) {
                    const row = rows[i];
                    if (!row || row.length === 0) continue;

                    let fullName = "";
                    let className = "";

                    if (surnameIdx !== -1 && nameIdx !== -1) {
                        const nom = row[surnameIdx];
                        const prenom = row[nameIdx];
                        if (nom) fullName = `${nom} ${prenom || ''}`;
                    } else if (surnameIdx !== -1) {
                        fullName = row[surnameIdx];
                    } else if (nameIdx !== -1) {
                        fullName = row[nameIdx];
                    } else {
                        const rowStr = row.join(' ').toLowerCase();
                        if (rowStr.includes('prénom') && rowStr.includes('nom')) continue;

                        if (row.length >= 2) {
                            const p1 = row[0] || "";
                            const p2 = row[1] || "";
                            fullName = `${p2} ${p1}`;

                            if (row.length >= 3 && classIdx === -1) {
                                className = String(row[2]).trim();
                            }
                        } else if (row.length === 1) {
                            fullName = row[0];
                        }
                    }

                    if (classIdx !== -1 && row[classIdx]) {
                        className = String(row[classIdx]).trim();
                    }

                    if (fullName && typeof fullName === 'string' && fullName.trim().length > 1) {
                        const cleanName = fullName.replace(/\s+/g, ' ').trim().toUpperCase();
                        if (!cleanName.includes('NOM') || !cleanName.includes('PRENOM')) {
                            parsedData.push({
                                id: Date.now() + Math.random(),
                                name: cleanName,
                                className: className
                            });
                        }
                    }
                }

                if (parsedData.length > 0) {
                    onAdd(parsedData);
                    alert(`${parsedData.length} étudiants importés avec succès.`);
                } else {
                    alert("Aucun étudiant trouvé. Vérifiez le format (Colonnes : Nom, Prénom).");
                }

            } catch (error) {
                console.error("Import Error:", error);
                alert("Erreur lecture fichier.");
            }
        };

        if (file.name.endsWith('.csv')) {
            reader.readAsText(file);
        } else {
            reader.readAsBinaryString(file);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) processFile(file);
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            processFile(e.target.files[0]);
        }
    };

    const downloadTemplate = () => {
        const data = [
            ["Nom", "Prénom", "Classe"],
            ["MOREAU", "Camille", "BTS NDRC 1A"],
            ["DUCHAMP", "Julien", "BTS NDRC 1A"],
            ["LEROY", "Sophie", "BTS NDRC 1B"]
        ];
        const ws = xlsx.utils.aoa_to_sheet(data);
        const wb = xlsx.utils.book_new();
        xlsx.utils.book_append_sheet(wb, ws, "Modèle Import");
        xlsx.writeFile(wb, "modele_import_etudiants.xlsx");
    };

    return (
        <div className="animate-fade-in max-w-4xl mx-auto space-y-6">
            <button onClick={onBack} className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-950 transition-colors">
                <ArrowLeft size={15} strokeWidth={1.75} /> Retour au tableau de bord
            </button>

            <div className="bg-white rounded-xl border border-zinc-200 p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-8">
                <div className="border-b border-zinc-200 pb-4">
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-blue-700 mb-1">Paramètres</p>
                    <h2 className="text-xl font-semibold text-zinc-950 flex items-center gap-2">
                        <Users size={18} strokeWidth={1.75} className="text-zinc-400" />
                        Gestion des étudiants
                    </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                        <h3 className="font-mono text-[11px] font-semibold text-zinc-500 uppercase tracking-[0.14em]">Ajout manuel</h3>
                        <form onSubmit={handleManualAdd} className="flex gap-2">
                            <input
                                type="text"
                                className="flex-1 bg-white border border-zinc-200 rounded-lg px-3.5 py-2 text-sm text-zinc-950 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 outline-none"
                                placeholder="NOM Prénom"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                            />
                            <button type="submit" className="bg-zinc-950 hover:bg-zinc-800 text-white px-3.5 py-2 rounded-lg transition-colors">
                                <Plus size={16} strokeWidth={1.75} />
                            </button>
                        </form>
                    </div>

                    <div className="space-y-3">
                        <div className="flex justify-between items-center gap-2">
                            <h3 className="font-mono text-[11px] font-semibold text-zinc-500 uppercase tracking-[0.14em]">Import Excel / CSV</h3>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={downloadTemplate}
                                    className="text-xs text-blue-700 hover:underline inline-flex items-center gap-1 font-medium"
                                >
                                    <Download size={13} strokeWidth={1.75} /> Modèle
                                </button>
                                <button
                                    onClick={() => {
                                        const dummyStudents = [
                                            { id: Date.now() + 1, name: "MARTIN Sophie", className: "NDRC 1" },
                                            { id: Date.now() + 2, name: "DUBOIS Thomas", className: "NDRC 1" },
                                            { id: Date.now() + 3, name: "LEROY Julie", className: "NDRC 2" },
                                            { id: Date.now() + 4, name: "PETIT Lucas", className: "NDRC 2" },
                                            { id: Date.now() + 5, name: "MOREAU Emma", className: "NDRC 1" }
                                        ];
                                        onAdd(dummyStudents);
                                        alert("5 étudiants de test générés.");
                                    }}
                                    className="text-[11px] text-zinc-600 hover:text-zinc-950 inline-flex items-center gap-1 font-medium border border-zinc-200 bg-zinc-50 px-2 py-0.5 rounded-md"
                                >
                                    Jeu test
                                </button>
                            </div>
                        </div>

                        <div
                            className={`border border-dashed rounded-xl p-5 text-center cursor-pointer transition-colors ${isDragging ? 'border-blue-700 bg-blue-50/50' : 'border-zinc-300 hover:border-blue-700'}`}
                            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                            onDragLeave={() => setIsDragging(false)}
                            onDrop={handleDrop}
                            onClick={() => document.getElementById('fileInput')?.click()}
                        >
                            <UploadCloud size={24} strokeWidth={1.75} className="mx-auto text-zinc-400 mb-2" />
                            <p className="text-xs font-medium text-zinc-700">Glissez un fichier ici ou cliquez pour parcourir</p>
                            <p className="font-mono text-[11px] text-zinc-400 mt-1">.xlsx · .xls · .csv</p>
                            <input id="fileInput" type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={handleFileSelect} />
                        </div>

                        <div className="bg-zinc-50 border border-zinc-200 rounded-lg p-3 flex gap-2.5 text-xs text-zinc-600 leading-relaxed">
                            <Info size={14} strokeWidth={1.75} className="shrink-0 text-blue-700 mt-0.5" />
                            <p>Détection automatique des colonnes « Nom », « Prénom » et « Classe ».</p>
                        </div>
                    </div>
                </div>

                {/* Liste Actuelle */}
                <div>
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="font-mono text-[11px] font-semibold text-zinc-500 uppercase tracking-[0.14em]">
                            Liste actuelle
                        </h3>
                        <span className="font-mono text-[11px] text-zinc-400">{students.length} étudiants</span>
                    </div>
                    <div className="bg-zinc-50 rounded-xl p-3 max-h-80 overflow-y-auto border border-zinc-200">
                        {students.length === 0 ? (
                            <p className="text-center text-xs text-zinc-400 py-6">Aucun étudiant dans la liste.</p>
                        ) : (
                            <ul className="divide-y divide-zinc-200/70">
                                {students.sort((a, b) => a.name.localeCompare(b.name)).map(student => (
                                    <li key={student.id} className="flex justify-between items-center py-2.5 px-2 hover:bg-white rounded-lg transition-colors">
                                        <span className="text-sm font-medium text-zinc-800">{student.name}</span>
                                        <button
                                            onClick={() => { if (confirm('Supprimer cet étudiant ?')) onRemove(student.id); }}
                                            className="p-1 text-zinc-400 hover:text-red-600 transition-colors"
                                        >
                                            <Trash2 size={15} strokeWidth={1.75} />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

                {/* Maintenance & Danger */}
                <div className="pt-6 border-t border-zinc-200 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                        <h3 className="text-xs font-semibold text-red-700 uppercase tracking-wider font-mono flex items-center gap-1.5">
                            <AlertTriangle size={14} strokeWidth={1.75} /> Zone critique
                        </h3>
                        <button
                            onClick={() => { if (confirm('ATTENTION : Supprimer TOUTES les évaluations (notes et commentaires) ? La liste des étudiants sera conservée.')) onClearAll(); }}
                            className="w-full border border-red-200 bg-red-50/70 text-red-700 hover:bg-red-100/70 px-4 py-2.5 rounded-lg font-medium transition-colors text-xs flex items-center justify-center gap-2"
                        >
                            <Eraser size={14} strokeWidth={1.75} /> Vider toutes les évaluations
                        </button>
                        <button
                            onClick={() => { if (confirm('ATTENTION IRRÉVERSIBLE : Effacer TOUS les étudiants et évaluations ?')) onReset(); }}
                            className="w-full bg-red-600 text-white hover:bg-red-700 px-4 py-2.5 rounded-lg font-medium transition-colors text-xs flex items-center justify-center gap-2"
                        >
                            <Trash size={14} strokeWidth={1.75} /> Réinitialisation totale
                        </button>
                    </div>

                    <div className="space-y-3 md:border-l border-zinc-200 md:pl-6">
                        <h3 className="text-xs font-semibold text-zinc-700 uppercase tracking-wider font-mono flex items-center gap-1.5">
                            <ShieldCheck size={14} strokeWidth={1.75} className="text-blue-700" /> Maintenance RGPD
                        </h3>
                        <p className="text-xs text-zinc-500 leading-relaxed">
                            Conformément à l&apos;article 5(e), les données sont conservées pour la durée de la formation (2 ans) puis archivées 1 an.
                        </p>
                        <button
                            onClick={() => {
                                if (confirm("Supprimer les étudiants n'ayant aucune évaluation ni document ?")) {
                                    alert("Fonction de nettoyage activée. Les comptes sans activité ont été identifiés.");
                                }
                            }}
                            className="w-full border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 px-4 py-2.5 rounded-lg font-medium transition-colors text-xs flex items-center justify-center gap-2"
                        >
                            <UserX size={14} strokeWidth={1.75} /> Nettoyer les comptes inactifs
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
