"use client";

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
    ArrowLeft,
    FileText,
    DownloadSimple,
    CaretDown,
    Check,
    Clock,
    Warning,
    Buildings,
    IdentificationCard,
    Export,
    Question,
    CaretRight,
    Receipt
} from "@phosphor-icons/react";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
};

type DocumentStatus = 'ready' | 'processing' | 'unavailable';

interface TaxDocument {
    id: string;
    name: string;
    description: string;
    year: number;
    status: DocumentStatus;
}

const mockDocuments: TaxDocument[] = [
    { id: '1', name: '1099-K', description: 'Payment Card Transactions', year: 2024, status: 'processing' },
    { id: '2', name: '1099-NEC', description: 'Nonemployee Compensation', year: 2024, status: 'unavailable' },
    { id: '3', name: 'Annual Summary', description: 'Complete earnings report', year: 2024, status: 'ready' },
    { id: '4', name: '1099-K', description: 'Payment Card Transactions', year: 2023, status: 'ready' },
    { id: '5', name: 'Annual Summary', description: 'Complete earnings report', year: 2023, status: 'ready' },
];

const statusConfig: Record<DocumentStatus, { label: string; color: string; bgColor: string; icon: React.ReactNode }> = {
    ready: { label: 'Ready', color: 'text-success-600', bgColor: 'bg-success-50', icon: <Check size={12} weight="bold" /> },
    processing: { label: 'Processing', color: 'text-amber-600', bgColor: 'bg-amber-50', icon: <Clock size={12} /> },
    unavailable: { label: 'Not Available', color: 'text-neutral-500', bgColor: 'bg-neutral-100', icon: <Clock size={12} /> }
};

function Taxes() {
    const navigate = useNavigate();
    const [selectedYear, setSelectedYear] = useState(2024);
    const [showYearPicker, setShowYearPicker] = useState(false);

    const years = [2024, 2023, 2022];
    const filteredDocs = mockDocuments.filter(d => d.year === selectedYear);

    // Mock tax info
    const taxInfo = {
        totalEarnings: 48250,
        estimatedTax: 12062,
        businessType: 'Sole Proprietor',
        taxId: '••••1234',
        w9Status: 'verified'
    };

    return (
        <div className="absolute inset-0 flex flex-col bg-neutral-50 overflow-hidden">
            {/* Header */}
            <div className="flex-none bg-white border-b border-neutral-100 px-5" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
                <div className="flex items-center gap-4 py-4">
                    <button
                        onClick={() => { haptic.light(); navigate(-1); }}
                        className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center"
                    >
                        <ArrowLeft size={20} className="text-neutral-700" />
                    </button>
                    <span className="text-[24px] font-semibold text-neutral-900">Taxes</span>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-5 py-5" style={{ paddingBottom: 'env(safe-area-inset-bottom, 20px)' }}>
                {/* Tax Summary Card */}
                <div className="bg-white rounded-2xl shadow-sm p-5 mb-6">
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-[14px] text-neutral-500">Total Earnings {selectedYear}</span>
                        <span className="text-[28px] font-semibold text-neutral-900">
                            ${taxInfo.totalEarnings.toLocaleString()}
                        </span>
                    </div>
                    <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
                        <span className="text-[14px] text-neutral-500">Estimated Tax Liability</span>
                        <span className="text-[20px] font-medium text-amber-600">
                            ${taxInfo.estimatedTax.toLocaleString()}
                        </span>
                    </div>
                    <p className="text-[11px] text-neutral-400 mt-3 leading-relaxed">
                        This is an estimate based on 25% of your earnings. Consult a tax professional for accurate calculations.
                    </p>
                </div>

                {/* Tax Documents */}
                <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-[14px] font-medium text-neutral-500">Tax Documents</span>
                        <div className="relative">
                            <button
                                onClick={() => { haptic.light(); setShowYearPicker(!showYearPicker); }}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-neutral-100"
                            >
                                <span className="text-[14px] font-medium text-neutral-700">{selectedYear}</span>
                                <CaretDown size={14} className="text-neutral-500" />
                            </button>
                            {showYearPicker && (
                                <div className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-lg border border-neutral-100 py-1 z-10">
                                    {years.map(year => (
                                        <button
                                            key={year}
                                            onClick={() => { haptic.light(); setSelectedYear(year); setShowYearPicker(false); }}
                                            className={`w-full px-4 py-2 text-left text-[14px] ${year === selectedYear ? 'text-brand-primary font-medium' : 'text-neutral-700'}`}
                                        >
                                            {year}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="space-y-2">
                        {filteredDocs.map((doc) => {
                            const status = statusConfig[doc.status];
                            return (
                                <motion.button
                                    key={doc.id}
                                    className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white shadow-sm text-left"
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => haptic.light()}
                                    disabled={doc.status !== 'ready'}
                                >
                                    <FileText size={24} className="text-neutral-900" />
                                    <div className="flex-1 min-w-0">
                                        <span className="text-[16px] font-medium text-neutral-900 block">
                                            {doc.name}
                                        </span>
                                        <span className="text-[13px] text-neutral-500">{doc.description}</span>
                                    </div>
                                    {doc.status === 'ready' ? (
                                        <DownloadSimple size={20} className="text-brand-primary" />
                                    ) : (
                                        <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${status.bgColor}`}>
                                            <span className={status.color}>{status.icon}</span>
                                            <span className={`text-[11px] font-medium ${status.color}`}>
                                                {status.label}
                                            </span>
                                        </div>
                                    )}
                                </motion.button>
                            );
                        })}
                    </div>
                </div>

                {/* Your Tax Information */}
                <div className="mb-6">
                    <span className="text-[14px] font-medium text-neutral-500 block mb-3">Your Tax Information</span>
                    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                        <div className="flex items-center justify-between p-4 border-b border-neutral-50">
                            <div className="flex items-center gap-3">
                                <Buildings size={20} className="text-neutral-900" />
                                <div>
                                    <span className="text-[14px] text-neutral-500 block">Business Type</span>
                                    <span className="text-[15px] font-medium text-neutral-900">{taxInfo.businessType}</span>
                                </div>
                            </div>
                            <CaretRight size={18} className="text-neutral-400" />
                        </div>
                        <div className="flex items-center justify-between p-4 border-b border-neutral-50">
                            <div className="flex items-center gap-3">
                                <IdentificationCard size={20} className="text-neutral-900" />
                                <div>
                                    <span className="text-[14px] text-neutral-500 block">Tax ID / EIN</span>
                                    <span className="text-[15px] font-medium text-neutral-900">{taxInfo.taxId}</span>
                                </div>
                            </div>
                            <CaretRight size={18} className="text-neutral-400" />
                        </div>
                        <div className="flex items-center justify-between p-4">
                            <div className="flex items-center gap-3">
                                <Receipt size={20} className="text-neutral-900" />
                                <div>
                                    <span className="text-[14px] text-neutral-500 block">W-9 Status</span>
                                    <span className="text-[15px] font-medium text-neutral-900">Verified</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-success-50">
                                <Check size={12} weight="bold" className="text-success-600" />
                                <span className="text-[11px] font-medium text-success-600">Complete</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div>
                    <span className="text-[14px] font-medium text-neutral-500 block mb-3">Quick Actions</span>
                    <div className="space-y-2">
                        <button
                            onClick={() => haptic.light()}
                            className="w-full flex items-center justify-between p-4 rounded-2xl bg-white shadow-sm"
                        >
                            <div className="flex items-center gap-3">
                                <Export size={20} className="text-neutral-900" />
                                <span className="text-[15px] font-medium text-neutral-900">Export for Accountant</span>
                            </div>
                            <CaretRight size={18} className="text-neutral-400" />
                        </button>
                        <button
                            onClick={() => haptic.light()}
                            className="w-full flex items-center justify-between p-4 rounded-2xl bg-white shadow-sm"
                        >
                            <div className="flex items-center gap-3">
                                <FileText size={20} className="text-neutral-900" />
                                <span className="text-[15px] font-medium text-neutral-900">Update W-9 Information</span>
                            </div>
                            <CaretRight size={18} className="text-neutral-400" />
                        </button>
                        <button
                            onClick={() => haptic.light()}
                            className="w-full flex items-center justify-between p-4 rounded-2xl bg-white shadow-sm"
                        >
                            <div className="flex items-center gap-3">
                                <Question size={20} className="text-neutral-900" />
                                <span className="text-[15px] font-medium text-neutral-900">Tax FAQ & Help</span>
                            </div>
                            <CaretRight size={18} className="text-neutral-400" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Taxes;
