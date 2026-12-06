"use client";

import React from "react";

interface BrandLogoProps {
    size?: "sm" | "md" | "lg";
    variant?: "dark" | "light";
    showSubtitle?: boolean;
    subtitle?: string;
}

export default function BrandLogo({
    size = "md",
    variant = "dark",
    showSubtitle = true,
    subtitle = "BTS NDRC",
}: BrandLogoProps) {
    const boxSizes = {
        sm: "w-7 h-7 rounded-md",
        md: "w-9 h-9 rounded-lg",
        lg: "w-10 h-10 rounded-lg",
    };

    const svgSizes = {
        sm: 15,
        md: 18,
        lg: 20,
    };

    const isDarkBox = variant === "dark";

    return (
        <div className="flex items-center gap-3 select-none">
            <div
                className={`${boxSizes[size]} ${
                    isDarkBox
                        ? "bg-zinc-950 text-white border border-zinc-800"
                        : "bg-white/10 text-white border border-white/15"
                } flex items-center justify-center shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.08)]`}
            >
                <svg
                    width={svgSizes[size]}
                    height={svgSizes[size]}
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                >
                    <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" stroke="currentColor" strokeWidth="1.9" />
                    <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" fill="#2563EB" />
                    <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" stroke="currentColor" strokeWidth="1.9" />
                    <path
                        d="M14 17.25H20.5M17.25 14V20.5"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                    />
                </svg>
            </div>
            <div className="flex flex-col">
                <span
                    className={`font-semibold tracking-[-0.025em] leading-none ${
                        size === "lg" ? "text-lg" : size === "sm" ? "text-sm" : "text-base"
                    } ${isDarkBox ? "text-zinc-950" : "text-white"}`}
                >
                    CCF<span className="text-blue-600 font-bold">.</span>NDRC
                </span>
                {showSubtitle && (
                    <span
                        className={`font-mono text-[0.7rem] uppercase tracking-[0.14em] mt-1 leading-none ${
                            isDarkBox ? "text-zinc-500" : "text-zinc-400"
                        }`}
                    >
                        {subtitle}
                    </span>
                )}
            </div>
        </div>
    );
}
