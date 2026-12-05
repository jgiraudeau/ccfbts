"use client";

import React from "react";
import { ShieldCheck, Lock, Eye, Trash2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import BrandLogo from "../../components/BrandLogo";

export default function PrivacyPolicy() {
    return (
        <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 pb-20">
            <header className="h-14 bg-white border-b border-zinc-200 sticky top-0 z-50">
                <div className="max-w-4xl h-full mx-auto px-6 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2 text-xs font-medium text-zinc-600 hover:text-zinc-950 transition-colors">
                        <ArrowLeft size={15} strokeWidth={1.75} />
                        Retour à l&apos;application
                    </Link>
                    <BrandLogo size="sm" variant="dark" showSubtitle={false} />
                </div>
            </header>

            <main className="max-w-3xl mx-auto px-6 mt-10">
                <div className="bg-white p-8 sm:p-10 rounded-xl border border-zinc-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-8 pb-6 border-b border-zinc-200">
                        <div>
                            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-blue-700 mb-1.5">
                                Conformité RGPD
                            </p>
                            <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-zinc-950">
                                Politique de confidentialité
                            </h1>
                        </div>
                        <span className="font-mono text-[11px] text-zinc-500 bg-zinc-100 border border-zinc-200 px-2.5 py-1 rounded-md">
                            MAJ · 31/03/2026
                        </span>
                    </div>

                    <div className="space-y-8 text-sm">
                        <section className="space-y-2.5">
                            <div className="flex items-center gap-2 text-zinc-950">
                                <Eye size={16} strokeWidth={1.75} className="text-blue-700" />
                                <h2 className="text-base font-semibold">1. Données collectées</h2>
                            </div>
                            <p className="text-zinc-600 leading-relaxed">
                                Dans le cadre du suivi pédagogique BTS NDRC, nous collectons uniquement les informations suivantes :
                            </p>
                            <ul className="list-disc list-inside text-zinc-600 space-y-1.5 pl-1">
                                <li><strong className="text-zinc-800">Identité</strong> : Prénom, nom, classe.</li>
                                <li><strong className="text-zinc-800">Évaluations</strong> : Notes, commentaires pédagogiques et grilles de compétences.</li>
                                <li><strong className="text-zinc-800">Travaux</strong> : Documents déposés (fiches E4, comptes-rendus E6).</li>
                                <li><strong className="text-zinc-800">Authentification</strong> : Identifiant et mot de passe chiffré.</li>
                            </ul>
                        </section>

                        <section className="space-y-2.5">
                            <div className="flex items-center gap-2 text-zinc-950">
                                <ShieldCheck size={16} strokeWidth={1.75} className="text-blue-700" />
                                <h2 className="text-base font-semibold">2. Finalité du traitement</h2>
                            </div>
                            <p className="text-zinc-600 leading-relaxed">
                                Ces données sont exclusivement utilisées pour :
                            </p>
                            <ul className="list-disc list-inside text-zinc-600 space-y-1.5 pl-1">
                                <li>Assurer le suivi individuel de la progression (CCF).</li>
                                <li>Permettre au formateur NDRC de conduire les évaluations.</li>
                                <li>Centraliser les documents requis pour les épreuves officielles.</li>
                            </ul>
                            <p className="text-xs text-zinc-500 pt-1">
                                Aucune donnée n&apos;est vendue ou transmise à des tiers à des fins commerciales.
                            </p>
                        </section>

                        <section className="space-y-2.5">
                            <div className="flex items-center gap-2 text-zinc-950">
                                <Lock size={16} strokeWidth={1.75} className="text-blue-700" />
                                <h2 className="text-base font-semibold">3. Sécurité des données</h2>
                            </div>
                            <ul className="list-disc list-inside text-zinc-600 space-y-1.5 pl-1">
                                <li>Les mots de passe sont hashés avec l&apos;algorithme bcrypt.</li>
                                <li>L&apos;accès au portail élève est strictement cloisonné à l&apos;utilisateur authentifié.</li>
                                <li>Chaque formateur n&apos;accède qu&apos;aux promotions qui lui sont rattachées.</li>
                            </ul>
                        </section>

                        <section className="space-y-2.5">
                            <div className="flex items-center gap-2 text-zinc-950">
                                <Trash2 size={16} strokeWidth={1.75} className="text-blue-700" />
                                <h2 className="text-base font-semibold">4. Vos droits (RGPD)</h2>
                            </div>
                            <ul className="list-disc list-inside text-zinc-600 space-y-1.5 pl-1">
                                <li><strong className="text-zinc-800">Accès et rectification</strong> : Consultation de vos données à tout moment.</li>
                                <li><strong className="text-zinc-800">Effacement</strong> : Suppression complète du compte et des fichiers depuis le portail élève.</li>
                                <li><strong className="text-zinc-800">Portabilité</strong> : Export des données pédagogiques sur demande.</li>
                            </ul>
                        </section>

                        <section className="pt-6 border-t border-zinc-200">
                            <h2 className="text-sm font-semibold text-zinc-950 mb-1">Contact</h2>
                            <p className="text-xs text-zinc-500 leading-relaxed">
                                Pour toute question relative à vos données personnelles, contactez votre formateur référent ou l&apos;administration de votre établissement.
                            </p>
                        </section>
                    </div>
                </div>
            </main>
        </div>
    );
}
