"use client";

import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, Wrench } from "@phosphor-icons/react";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
};

// Generic settings page component
function SettingsPage() {
    const navigate = useNavigate();
    const location = useLocation();

    // Get page title from route
    const getTitleFromPath = (path: string): string => {
        const titles: Record<string, string> = {
            '/settings/payments': 'Payments & Payouts',
            '/settings/taxes': 'Taxes',
            '/settings/security': 'Login & Security',
            '/settings/history': 'Transaction History',
            '/settings/help': 'Help & Support',
        };
        return titles[path] || 'Settings';
    };

    const title = getTitleFromPath(location.pathname);

    return (
        <div className="fixed inset-0 flex flex-col bg-neutral-50">
            {/* Header */}
            <div className="flex-none bg-white border-b border-neutral-100 px-5" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
                <div className="flex items-center gap-4 py-4">
                    <button
                        onClick={() => { haptic.light(); navigate(-1); }}
                        className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center"
                    >
                        <ArrowLeft size={20} className="text-neutral-700" />
                    </button>
                    <span className="text-[24px] font-semibold text-neutral-900">{title}</span>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col items-center justify-center px-5" style={{ paddingBottom: 'env(safe-area-inset-bottom, 20px)' }}>
                <div className="w-20 h-20 rounded-full bg-neutral-100 flex items-center justify-center mb-6">
                    <Wrench size={36} className="text-neutral-400" />
                </div>
                <h2 className="text-[20px] font-semibold text-neutral-900 mb-2 text-center">
                    Coming Soon
                </h2>
                <p className="text-[15px] text-neutral-500 text-center max-w-[280px]">
                    This feature is under development. Check back soon for updates.
                </p>
            </div>
        </div>
    );
}

export default SettingsPage;
