import React from 'react';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
    subsets: ['latin'],
    weight: ['400', '500', '600', '700'],
    variable: '--font-sans',
    display: 'swap',
});

const jetBrainsMono = JetBrains_Mono({
    subsets: ['latin'],
    weight: ['400', '500', '600'],
    variable: '--font-mono',
    display: 'swap',
});

export const metadata = {
    title: 'CCF.NDRC — Plateforme de Suivi & Évaluation BTS NDRC',
    description: 'Plateforme professionnelle de gestion des CCF E4/E6 et de suivi des compétences BTS NDRC.',
    icons: {
        icon: '/favicon.png',
        apple: '/favicon.png',
    },
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="fr" className={`${plusJakartaSans.variable} ${jetBrainsMono.variable}`}>
            <body className="min-h-screen bg-zinc-50 font-sans text-zinc-950 antialiased selection:bg-blue-700/15 selection:text-blue-900">
                {children}
            </body>
        </html>
    );
}
