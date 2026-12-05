"use client";

import React from "react";
import { ArrowLeft, Scale, Globe, Mail, FileText } from "lucide-react";
import Link from "next/link";
import BrandLogo from "../../components/BrandLogo";

export default function LegalNotice() {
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
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-blue-700 mb-2">
                        Informations réglementaires
                    </p>
                    <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-zinc-950 mb-8">
                        Mentions légales
                    </h1>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
                        <section className="space-y-3 p-5 bg-zinc-50 rounded-lg border border-zinc-200">
                            <div className="flex items-center gap-2 text-zinc-900">
                                <Scale size={16} strokeWidth={1.75} className="text-blue-700" />
                                <h2 className="text-sm font-semibold m-0">1. Éditeur du site</h2>
                            </div>
                            <div className="text-xs text-zinc-600 space-y-1.5 leading-relaxed">
                                <p className="font-medium text-zinc-900">Responsable : Plateforme CCF BTS NDRC</p>
                                <p>Plateforme d&apos;accompagnement numérique BTS NDRC</p>
                                <p>Contact : Adressez-vous à votre formateur référent</p>
                                <div className="flex items-center gap-1.5 text-blue-700 pt-1 font-mono text-[11px]">
                                    <Mail size={13} strokeWidth={1.75} />
                                    <span>support-ndrc@votre-ecole.fr</span>
                                </div>
                            </div>
                        </section>

                        <section className="space-y-3 p-5 bg-zinc-50 rounded-lg border border-zinc-200">
                            <div className="flex items-center gap-2 text-zinc-900">
                                <Globe size={16} strokeWidth={1.75} className="text-blue-700" />
                                <h2 className="text-sm font-semibold m-0">2. Hébergement</h2>
                            </div>
                            <div className="text-xs text-zinc-600 space-y-1.5 leading-relaxed">
                                <p><strong className="text-zinc-900">Frontend</strong> : Vercel Inc.</p>
                                <p><strong className="text-zinc-900">Backend</strong> : Railway.app</p>
                                <p><strong className="text-zinc-900">Base de données</strong> : Railway (PostgreSQL)</p>
                            </div>
                        </section>
                    </div>

                    <div className="space-y-8 text-sm">
                        <section className="space-y-2.5">
                            <div className="flex items-center gap-2 text-zinc-950">
                                <FileText size={16} strokeWidth={1.75} className="text-zinc-400" />
                                <h2 className="text-base font-semibold">3. Propriété intellectuelle</h2>
                            </div>
                            <p className="text-zinc-600 leading-relaxed">
                                La structure générale du site, ainsi que les textes, graphiques, images, sons et vidéos la composant, sont la propriété de l&apos;éditeur ou de ses partenaires. Toute représentation, reproduction ou exploitation partielle ou totale des contenus et services proposés par le site, par quelque procédé que ce soit, sans autorisation préalable et écrite de l&apos;éditeur est interdite.
                            </p>
                        </section>

                        <section className="space-y-2.5">
                            <h2 className="text-base font-semibold text-zinc-950">4. Limitation de responsabilité</h2>
                            <p className="text-zinc-600 leading-relaxed">
                                L&apos;éditeur s&apos;efforce d&apos;assurer au mieux l&apos;exactitude et la mise à jour des informations diffusées sur ce site. L&apos;éditeur ne saurait être tenu responsable des erreurs, omissions ou résultats obtenus par un mauvais usage de celles-ci.
                            </p>
                        </section>

                        <section className="pt-6 border-t border-zinc-200">
                            <p className="text-xs text-zinc-500 leading-relaxed">
                                Ce site est un outil pédagogique destiné aux étudiants et formateurs du BTS NDRC. Son utilisation implique l&apos;acceptation de la charte informatique de votre établissement.
                            </p>
                        </section>
                    </div>
                </div>
            </main>
        </div>
    );
}
