import React, { useState, useEffect } from 'react';
import {
    Users, Plus, Trash2, UserPlus, X, UploadCloud,
    Download, RefreshCw, Check, List
} from 'lucide-react';
import * as xlsx from 'xlsx';

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface Class {
    id: number;
    name: string;
    class_code: string | null;
    description: string | null;
    academic_year: string | null;
    teacher_id: number;
    created_at: string;
    student_count: number;
}

interface Student {
    id: number;
    name: string;
    email: string;
}

export default function ClassManager() {
    const [classes, setClasses] = useState<Class[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [selectedClass, setSelectedClass] = useState<Class | null>(null);
    const [classStudents, setClassStudents] = useState<Student[]>([]);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showAddStudentsModal, setShowAddStudentsModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [syncing, setSyncing] = useState(false);
    const [activeTab, setActiveTab] = useState<'classes' | 'students'>('classes');

    const [isDragging, setIsDragging] = useState(false);
    const [newName, setNewName] = useState('');

    const [newClass, setNewClass] = useState({
        name: '',
        description: '',
        academic_year: '2025-2026'
    });

    const [selectedStudentIds, setSelectedStudentIds] = useState<number[]>([]);

    useEffect(() => {
        fetchClasses();
        fetchMyStudents();
    }, []);

    const fetchClasses = async () => {
        try {
            const response = await fetch(`${API_URL}/api/classes`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                setClasses(data);
            }
        } catch (error) {
            console.error('Error fetching classes:', error);
        }
    };

    const fetchMyStudents = async () => {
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

    const fetchClassStudents = async (classId: number) => {
        try {
            const response = await fetch(`${API_URL}/api/classes/${classId}/students`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                setClassStudents(data);
            }
        } catch (error) {
            console.error('Error fetching class students:', error);
        }
    };

    const syncClasses = async () => {
        setSyncing(true);
        try {
            const response = await fetch(`${API_URL}/api/classes/sync`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (response.ok) {
                const result = await response.json();
                alert(result.message);
                fetchClasses();
            }
        } catch (error) {
            console.error('Error syncing classes:', error);
        } finally {
            setSyncing(false);
        }
    };

    const createClass = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/api/classes`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(newClass)
            });

            if (response.ok) {
                setShowCreateModal(false);
                setNewClass({ name: '', description: '', academic_year: '2025-2026' });
                fetchClasses();
            }
        } catch (error) {
            console.error('Error creating class:', error);
        } finally {
            setLoading(false);
        }
    };

    const deleteClass = async (classId: number) => {
        if (!confirm('Êtes-vous sûr de vouloir supprimer cette classe ?')) return;
        try {
            const response = await fetch(`${API_URL}/api/classes/${classId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            if (response.ok) {
                fetchClasses();
                if (selectedClass?.id === classId) setSelectedClass(null);
            }
        } catch (error) {
            console.error('Error deleting class:', error);
        }
    };

    const removeStudent = async (studentId: number) => {
        if (!confirm('Supprimer définitivement cet élève ?')) return;
        try {
            const response = await fetch(`${API_URL}/api/students/${studentId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            if (response.ok) {
                fetchMyStudents();
                fetchClasses();
            }
        } catch (error) {
            console.error('Error deleting student:', error);
        }
    };

    const handleImport = async (parsedData: any[]) => {
        setLoading(true);
        const token = localStorage.getItem('token');
        const headers: any = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;

        let addedCount = 0;
        for (const s of parsedData) {
            try {
                const res = await fetch(`${API_URL}/api/students`, {
                    method: 'POST',
                    headers,
                    body: JSON.stringify({ name: s.name, class_name: s.className })
                });
                if (res.ok) addedCount++;
            } catch (e) { console.error("Error importing student", s.name, e); }
        }
        alert(`${addedCount} élèves importés avec succès.`);
        fetchMyStudents();
        setLoading(false);
    };

    const processFile = (file: File) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const data = e.target?.result;
            if (!data) return;
            try {
                let rows: any[][] = [];
                if (file.name.endsWith('.csv')) {
                    rows = (data as string).split(/\r\n|\n/).map(line => line.split(/[;,]/).map(c => c.trim()));
                } else {
                    const workbook = xlsx.read(data, { type: 'binary' });
                    rows = xlsx.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { header: 1 });
                }

                let nameIdx = -1, surnameIdx = -1, classIdx = -1, startRow = 0;
                if (rows.length > 0) {
                    const normalize = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
                    const header = rows[0].map(c => normalize(String(c)));
                    surnameIdx = header.findIndex(h => h === 'nom' || h === 'noms');
                    nameIdx = header.findIndex(h => h.includes('prenom'));
                    classIdx = header.findIndex(h => h.includes('classe') || h.includes('groupe'));
                    if (surnameIdx !== -1 || nameIdx !== -1) startRow = 1;
                }

                const parsed = [];
                for (let i = startRow; i < rows.length; i++) {
                    const row = rows[i];
                    if (!row || row.length === 0) continue;
                    let fullName = "", className = "";
                    if (surnameIdx !== -1 && nameIdx !== -1) fullName = `${row[surnameIdx]} ${row[nameIdx]}`;
                    else if (surnameIdx !== -1) fullName = row[surnameIdx];
                    else if (nameIdx !== -1) fullName = row[nameIdx];
                    else fullName = row[0];
                    if (classIdx !== -1) className = String(row[classIdx]);
                    if (fullName && String(fullName).trim().length > 1) {
                        parsed.push({ name: String(fullName).trim().toUpperCase(), className });
                    }
                }
                if (parsed.length > 0) handleImport(parsed);
                else alert("Aucun élève trouvé.");
            } catch (err) { alert("Erreur lecture fichier."); }
        };
        if (file.name.endsWith('.csv')) reader.readAsText(file);
        else reader.readAsBinaryString(file);
    };

    const downloadTemplate = () => {
        const data = [["Nom", "Prénom", "Classe"], ["MOREAU", "Camille", "BTS NDRC 1A"]];
        const ws = xlsx.utils.aoa_to_sheet(data);
        const wb = xlsx.utils.book_new();
        xlsx.utils.book_append_sheet(wb, ws, "Modèle");
        xlsx.writeFile(wb, "modele_import_etudiants.xlsx");
    };

    const handleManualAdd = (e: React.FormEvent) => {
        e.preventDefault();
        if (newName.trim()) {
            handleImport([{ name: newName.trim(), className: '' }]);
            setNewName('');
        }
    };

    const addStudentsToClass = async () => {
        if (!selectedClass || selectedStudentIds.length === 0) return;
        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/api/classes/${selectedClass.id}/students`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({ student_ids: selectedStudentIds })
            });
            if (response.ok) {
                setShowAddStudentsModal(false);
                setSelectedStudentIds([]);
                fetchClassStudents(selectedClass.id);
                fetchClasses();
            }
        } catch (error) {
            console.error('Error adding students:', error);
        } finally {
            setLoading(false);
        }
    };

    const removeStudentFromClass = async (studentId: number) => {
        if (!selectedClass) return;
        if (!confirm('Retirer cet élève de la classe ?')) return;
        try {
            const response = await fetch(`${API_URL}/api/classes/${selectedClass.id}/students/${studentId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            if (response.ok) {
                fetchClassStudents(selectedClass.id);
                fetchClasses();
            }
        } catch (error) {
            console.error('Error removing student:', error);
        }
    };

    const selectClass = (cls: Class) => {
        setSelectedClass(cls);
        fetchClassStudents(cls.id);
    };

    return (
        <div className="p-6 lg:p-8 max-w-6xl mx-auto space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 pb-5">
                <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-blue-700 mb-1">
                        Organisation
                    </p>
                    <h1 className="text-2xl font-semibold tracking-[-0.025em] text-zinc-950">
                        Classes &amp; élèves
                    </h1>
                    <p className="text-sm text-zinc-500 mt-1">
                        Gérez vos promotions, les codes de classe et votre base étudiants.
                    </p>
                </div>
                <div className="flex bg-zinc-100 p-1 rounded-lg border border-zinc-200/80 self-start sm:self-auto">
                    <button
                        onClick={() => setActiveTab('classes')}
                        className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
                            activeTab === 'classes'
                                ? 'bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                                : 'text-zinc-500 hover:text-zinc-900'
                        }`}
                    >
                        <Users size={14} strokeWidth={1.75} />
                        Mes classes
                    </button>
                    <button
                        onClick={() => setActiveTab('students')}
                        className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
                            activeTab === 'students'
                                ? 'bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                                : 'text-zinc-500 hover:text-zinc-900'
                        }`}
                    >
                        <List size={14} strokeWidth={1.75} />
                        Base élèves ({students.length})
                    </button>
                </div>
            </div>

            {activeTab === 'classes' ? (
                <div className="space-y-5">
                    <div className="flex justify-end gap-2">
                        <button
                            onClick={syncClasses}
                            disabled={syncing}
                            className={`px-3.5 py-2 rounded-lg bg-white border border-zinc-200 text-zinc-700 text-xs font-medium hover:bg-zinc-50 transition-colors flex items-center gap-1.5 ${syncing ? 'opacity-50' : ''}`}
                        >
                            <RefreshCw size={14} strokeWidth={1.75} className={syncing ? 'animate-spin' : ''} />
                            Synchroniser
                        </button>
                        <button
                            onClick={() => setShowCreateModal(true)}
                            className="px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-medium hover:bg-blue-800 transition-colors flex items-center gap-1.5"
                        >
                            <Plus size={14} strokeWidth={1.75} />
                            Nouvelle classe
                        </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                        {/* Liste des classes */}
                        <div className="lg:col-span-1 space-y-3">
                            <div className="flex items-center justify-between">
                                <h2 className="font-mono text-[11px] font-semibold text-zinc-500 uppercase tracking-[0.14em]">
                                    Promotions
                                </h2>
                                <span className="font-mono text-[11px] text-zinc-400">{classes.length}</span>
                            </div>
                            <div className="space-y-2">
                                {classes.map(cls => {
                                    const isSelected = selectedClass?.id === cls.id;
                                    return (
                                        <div
                                            key={cls.id}
                                            onClick={() => selectClass(cls)}
                                            className={`p-4 rounded-xl border cursor-pointer transition-all ${
                                                isSelected
                                                    ? 'border-blue-700 bg-blue-50/40 ring-1 ring-blue-700/15'
                                                    : 'border-zinc-200 bg-white hover:border-zinc-300'
                                            }`}
                                        >
                                            <div className="flex justify-between items-start gap-2">
                                                <h3 className="text-sm font-semibold text-zinc-950">{cls.name}</h3>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); deleteClass(cls.id); }}
                                                    className="text-zinc-300 hover:text-red-600 p-1 rounded transition-colors"
                                                    title="Supprimer la classe"
                                                >
                                                    <Trash2 size={14} strokeWidth={1.75} />
                                                </button>
                                            </div>
                                            {cls.class_code && (
                                                <p className="text-[11px] font-mono text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded mt-2 inline-block">
                                                    CODE {cls.class_code}
                                                </p>
                                            )}
                                            <div className="flex items-center gap-1.5 text-xs text-zinc-500 mt-2.5 font-mono">
                                                <Users size={13} strokeWidth={1.75} className="text-zinc-400" />
                                                <span>{cls.student_count} élève{cls.student_count > 1 ? 's' : ''}</span>
                                            </div>
                                        </div>
                                    );
                                })}
                                {classes.length === 0 && (
                                    <div className="p-6 text-center bg-white rounded-xl border border-dashed border-zinc-300">
                                        <p className="text-xs text-zinc-500">Aucune classe créée</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Détail classe */}
                        <div className="lg:col-span-3">
                            {selectedClass ? (
                                <div className="bg-white rounded-xl border border-zinc-200 p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 mb-6 border-b border-zinc-200">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-mono text-[11px] text-zinc-600 bg-zinc-100 border border-zinc-200 px-2 py-0.5 rounded">
                                                    {selectedClass.academic_year || '2025-2026'}
                                                </span>
                                                {selectedClass.class_code && (
                                                    <span className="font-mono text-[11px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                                                        CODE · {selectedClass.class_code}
                                                    </span>
                                                )}
                                            </div>
                                            <h2 className="text-xl font-semibold text-zinc-950 mt-2.5">{selectedClass.name}</h2>
                                            <p className="text-xs text-zinc-500 mt-1">{selectedClass.description || 'Aucune description renseignée'}</p>
                                        </div>
                                        <button
                                            onClick={() => setShowAddStudentsModal(true)}
                                            className="bg-zinc-950 hover:bg-zinc-800 text-white px-4 py-2 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 self-start"
                                        >
                                            <UserPlus size={14} strokeWidth={1.75} />
                                            Affecter des élèves
                                        </button>
                                    </div>

                                    <div>
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="font-mono text-[11px] font-semibold text-zinc-500 uppercase tracking-[0.14em]">
                                                Membres de la classe
                                            </h3>
                                            <span className="font-mono text-[11px] text-zinc-400">
                                                {classStudents.length} inscrit{classStudents.length > 1 ? 's' : ''}
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            {classStudents.map(student => (
                                                <div key={student.id} className="flex justify-between items-center p-3 bg-zinc-50/70 rounded-lg border border-zinc-200/80 group hover:border-zinc-300 transition-colors">
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        <div className="w-8 h-8 bg-white border border-zinc-200 rounded-md flex items-center justify-center font-mono text-xs font-semibold text-zinc-700 shrink-0">
                                                            {student.name[0]}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="text-sm font-medium text-zinc-950 truncate">{student.name}</p>
                                                            <p className="text-[11px] font-mono text-zinc-400 truncate">{student.email}</p>
                                                        </div>
                                                    </div>
                                                    <button
                                                        onClick={() => removeStudentFromClass(student.id)}
                                                        className="text-zinc-400 hover:text-red-600 p-1.5 rounded-md hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all shrink-0"
                                                        title="Retirer de la classe"
                                                    >
                                                        <X size={15} strokeWidth={1.75} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                        {classStudents.length === 0 && (
                                            <div className="text-center py-12 bg-zinc-50 rounded-xl border border-dashed border-zinc-300">
                                                <Users size={28} strokeWidth={1.5} className="mx-auto text-zinc-300 mb-2" />
                                                <p className="text-xs text-zinc-500">Aucun étudiant affecté à cette classe.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-white rounded-xl border border-zinc-200 p-14 text-center flex flex-col items-center">
                                    <div className="w-11 h-11 bg-zinc-100 border border-zinc-200 rounded-lg flex items-center justify-center text-zinc-400 mb-4">
                                        <Users size={20} strokeWidth={1.75} />
                                    </div>
                                    <h3 className="text-base font-semibold text-zinc-950 mb-1">Sélectionnez une classe</h3>
                                    <p className="text-xs text-zinc-500 max-w-xs">
                                        Choisissez une promotion dans la colonne de gauche pour consulter et gérer ses étudiants.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-xl border border-zinc-200 p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-8">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-200">
                        <div>
                            <h2 className="text-base font-semibold text-zinc-950">Base de données élèves</h2>
                            <p className="text-xs text-zinc-500 mt-0.5">Ajoutez manuellement un étudiant ou importez un fichier Excel / CSV.</p>
                        </div>
                        <button
                            onClick={downloadTemplate}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 px-3.5 py-2 rounded-lg hover:bg-zinc-50 transition-colors self-start sm:self-auto"
                        >
                            <Download size={14} strokeWidth={1.75} />
                            Modèle Excel (.xlsx)
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="p-5 bg-zinc-50 rounded-xl border border-zinc-200">
                            <h3 className="font-mono text-[11px] font-semibold text-zinc-500 uppercase tracking-[0.14em] mb-3">
                                Ajout individuel
                            </h3>
                            <form onSubmit={handleManualAdd} className="flex gap-2">
                                <input
                                    type="text"
                                    className="flex-1 bg-white border border-zinc-200 rounded-lg px-3.5 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 outline-none"
                                    placeholder="NOM Prénom"
                                    value={newName}
                                    onChange={(e) => setNewName(e.target.value)}
                                />
                                <button type="submit" className="bg-zinc-950 hover:bg-zinc-800 text-white px-3.5 py-2 rounded-lg transition-colors">
                                    <Plus size={16} strokeWidth={1.75} />
                                </button>
                            </form>
                        </div>

                        <div className="p-5 bg-zinc-50 rounded-xl border border-zinc-200">
                            <h3 className="font-mono text-[11px] font-semibold text-zinc-500 uppercase tracking-[0.14em] mb-3">
                                Import massif (Excel / CSV)
                            </h3>
                            <div
                                className={`border border-dashed rounded-lg p-5 text-center cursor-pointer transition-colors ${
                                    isDragging
                                        ? 'bg-blue-50 border-blue-700'
                                        : 'bg-white border-zinc-300 hover:border-blue-700'
                                }`}
                                onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                                onDragLeave={() => setIsDragging(false)}
                                onDrop={e => { e.preventDefault(); setIsDragging(false); if (e.dataTransfer.files[0]) processFile(e.dataTransfer.files[0]); }}
                                onClick={() => document.getElementById('fileInputFull')?.click()}
                            >
                                <UploadCloud size={22} strokeWidth={1.75} className="mx-auto mb-2 text-blue-700" />
                                <p className="text-xs font-medium text-zinc-900">Déposez votre fichier ici ou cliquez pour parcourir</p>
                                <p className="text-[11px] text-zinc-400 mt-0.5 font-mono">.xlsx · .xls · .csv</p>
                                <input
                                    id="fileInputFull"
                                    type="file"
                                    accept=".xlsx,.xls,.csv"
                                    className="hidden"
                                    onChange={e => { if (e.target.files?.[0]) processFile(e.target.files[0]); }}
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="font-mono text-[11px] font-semibold text-zinc-500 uppercase tracking-[0.14em]">
                                Liste complète
                            </h3>
                            <span className="font-mono text-[11px] text-zinc-400">{students.length} étudiants</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                            {students.sort((a, b) => a.name.localeCompare(b.name)).map(student => (
                                <div key={student.id} className="p-3 bg-white border border-zinc-200 rounded-lg flex justify-between items-center group hover:border-zinc-300 transition-colors">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <div className="w-7 h-7 bg-zinc-100 border border-zinc-200 rounded-md flex items-center justify-center font-mono font-semibold text-zinc-600 text-[11px] shrink-0">
                                            {student.name[0]}
                                        </div>
                                        <p className="text-xs font-medium text-zinc-900 truncate">{student.name}</p>
                                    </div>
                                    <button
                                        onClick={() => removeStudent(student.id)}
                                        className="text-zinc-300 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-all p-1"
                                        title="Supprimer"
                                    >
                                        <Trash2 size={14} strokeWidth={1.75} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Créer classe */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-zinc-950/50 backdrop-blur-[2px] flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-xl border border-zinc-200 shadow-xl max-w-md w-full overflow-hidden">
                        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
                            <h2 className="text-base font-semibold text-zinc-950">Nouvelle classe</h2>
                            <button onClick={() => setShowCreateModal(false)} className="p-1.5 text-zinc-400 hover:text-zinc-700 rounded-lg hover:bg-zinc-100">
                                <X size={16} strokeWidth={1.75} />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-zinc-700 mb-1.5">Nom de la classe</label>
                                <input
                                    type="text"
                                    value={newClass.name}
                                    onChange={(e) => setNewClass({ ...newClass, name: e.target.value })}
                                    className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 outline-none"
                                    placeholder="BTS NDRC 1A"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-zinc-700 mb-1.5">Année scolaire</label>
                                <input
                                    type="text"
                                    value={newClass.academic_year}
                                    onChange={(e) => setNewClass({ ...newClass, academic_year: e.target.value })}
                                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-zinc-200 rounded-lg focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 outline-none"
                                />
                            </div>
                        </div>
                        <div className="px-6 py-4 bg-zinc-50 border-t border-zinc-200 flex justify-end gap-2">
                            <button onClick={() => setShowCreateModal(false)} className="px-4 py-2 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50">
                                Annuler
                            </button>
                            <button onClick={createClass} disabled={!newClass.name || loading} className="px-4 py-2 text-xs font-medium bg-blue-700 text-white rounded-lg hover:bg-blue-800 disabled:opacity-50">
                                Créer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Affecter élèves */}
            {showAddStudentsModal && selectedClass && (
                <div className="fixed inset-0 bg-zinc-950/50 backdrop-blur-[2px] flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-xl border border-zinc-200 shadow-xl max-w-lg w-full overflow-hidden">
                        <div className="px-6 py-4 border-b border-zinc-200 flex justify-between items-center">
                            <div>
                                <h2 className="text-base font-semibold text-zinc-950">Affecter à {selectedClass.name}</h2>
                                <p className="text-xs text-zinc-500 mt-0.5">Sélectionnez les étudiants à ajouter.</p>
                            </div>
                            <button onClick={() => setShowAddStudentsModal(false)} className="p-1.5 text-zinc-400 hover:text-zinc-700 rounded-lg hover:bg-zinc-100">
                                <X size={16} strokeWidth={1.75} />
                            </button>
                        </div>
                        <div className="p-6">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[360px] overflow-y-auto pr-1">
                                {students
                                    .filter(s => !classStudents.some(cs => cs.id === s.id))
                                    .map(student => {
                                        const checked = selectedStudentIds.includes(student.id);
                                        return (
                                            <label key={student.id} className={`flex items-center gap-2.5 p-3 rounded-lg border cursor-pointer transition-colors ${checked ? 'bg-blue-50/70 border-blue-700' : 'bg-zinc-50/60 border-zinc-200 hover:border-zinc-300'}`}>
                                                <input
                                                    type="checkbox"
                                                    className="sr-only"
                                                    checked={checked}
                                                    onChange={e => {
                                                        if (e.target.checked) setSelectedStudentIds([...selectedStudentIds, student.id]);
                                                        else setSelectedStudentIds(selectedStudentIds.filter(id => id !== student.id));
                                                    }}
                                                />
                                                <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${checked ? 'bg-blue-700 border-blue-700 text-white' : 'bg-white border-zinc-300'}`}>
                                                    {checked && <Check size={11} strokeWidth={2.5} />}
                                                </div>
                                                <span className="text-xs font-medium text-zinc-800 truncate">{student.name}</span>
                                            </label>
                                        );
                                    })}
                            </div>
                        </div>
                        <div className="px-6 py-4 bg-zinc-50 border-t border-zinc-200 flex justify-end gap-2">
                            <button onClick={() => setShowAddStudentsModal(false)} className="px-4 py-2 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50">
                                Annuler
                            </button>
                            <button
                                onClick={addStudentsToClass}
                                disabled={selectedStudentIds.length === 0 || loading}
                                className="px-4 py-2 text-xs font-medium bg-blue-700 text-white rounded-lg hover:bg-blue-800 disabled:opacity-50 inline-flex items-center gap-1.5"
                            >
                                <Plus size={14} strokeWidth={1.75} />
                                Enregistrer ({selectedStudentIds.length})
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
