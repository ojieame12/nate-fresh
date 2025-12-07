"use client";

import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft,
    PencilSimple,
    PaperPlaneTilt,
    Check,
    Clock,
    Eye,
    DeviceMobile,
    ListBullets
} from "@phosphor-icons/react";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
    medium: () => Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}),
};

// Mock generated quote data - this would come from AI generation
const mockQuoteData = {
    client: {
        name: "John Smith",
        email: "john@acme.co",
        phone: "+1 555 123 4567",
        stage: "New Lead"
    },
    project: {
        title: "Website Redesign Project",
        description: "Complete redesign of the company website including responsive design, modern UI/UX, and optimized user flows for better conversion rates."
    },
    scope: [
        "Homepage design with hero section",
        "5 inner pages (About, Services, Portfolio, Contact, Blog)",
        "Mobile-responsive design",
        "UI component library",
        "2 rounds of revisions"
    ],
    pricing: [
        { label: "Design & Wireframes", amount: 1200, hours: 16, rate: 75 },
        { label: "Development", amount: 1800, hours: 24, rate: 75 },
        { label: "Revisions & Polish", amount: 400, hours: 8, rate: 50 },
    ],
    timeline: {
        duration: "3-4 weeks",
        milestones: [
            { name: "Wireframes", days: 5 },
            { name: "Design Mockups", days: 7 },
            { name: "Development", days: 10 },
            { name: "Final Delivery", days: 3 }
        ]
    },
    payment: {
        deposit: 50,
        dueOnCompletion: 50,
        terms: "Net 14 days after delivery"
    },
    total: 3400
};

type PreviewMode = 'simple' | 'client';

function FreelancerPreview() {
    const navigate = useNavigate();
    const location = useLocation();
    const [isLoading, setIsLoading] = useState(true);
    const [previewMode, setPreviewMode] = useState<PreviewMode>('simple');
    const [quoteData, setQuoteData] = useState(
        location.state?.quoteData || mockQuoteData
    );
    const [showSavedToast, setShowSavedToast] = useState(false);

    // Check if coming back from edit with saved changes
    useEffect(() => {
        if (location.state?.saved) {
            setShowSavedToast(true);
            setTimeout(() => setShowSavedToast(false), 2500);
        }
    }, [location.state?.saved]);

    // Simulate AI generation loading
    useEffect(() => {
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 2000);
        return () => clearTimeout(timer);
    }, []);

    const handleEdit = () => {
        haptic.light();
        navigate('/freelancer-edit', { state: { quoteData } });
    };

    const handleSend = () => {
        haptic.medium();
        // Navigate to the client view (RequestFlow)
        navigate('/request');
    };

    const togglePreviewMode = (mode: PreviewMode) => {
        haptic.light();
        setPreviewMode(mode);
    };

    if (isLoading) {
        return (
            <div className="fixed inset-0 flex flex-col items-center justify-center bg-white">
                <motion.div
                    className="w-16 h-16 rounded-full border-4 border-brand-primary/20 border-t-brand-primary"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
                <motion.p
                    className="text-[17px] text-neutral-600 mt-6"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                >
                    Generating your quote...
                </motion.p>
                <motion.p
                    className="text-[14px] text-neutral-400 mt-2"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                >
                    AI is researching market rates
                </motion.p>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 flex flex-col bg-neutral-50">
            {/* Saved Toast */}
            <AnimatePresence>
                {showSavedToast && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="absolute top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-success-500 text-white px-4 py-2 rounded-full shadow-lg"
                    >
                        <Check size={18} weight="bold" />
                        <span className="text-[14px] font-medium">Changes saved</span>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Header */}
            <div className="flex-none bg-white border-b border-neutral-100 px-5" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
                <div className="flex items-center justify-between py-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center"
                    >
                        <ArrowLeft size={20} className="text-neutral-700" />
                    </button>
                    <span className="text-[17px] font-medium text-neutral-900">Quote Preview</span>
                    <div className="w-10" />
                </div>

                {/* Preview Mode Toggle */}
                <div className="flex bg-neutral-100 rounded-xl p-1 mb-4">
                    <button
                        onClick={() => togglePreviewMode('simple')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-[14px] font-medium transition-colors ${
                            previewMode === 'simple'
                                ? 'bg-white text-neutral-900 shadow-sm'
                                : 'text-neutral-500'
                        }`}
                    >
                        <ListBullets size={18} />
                        <span>Simple</span>
                    </button>
                    <button
                        onClick={() => togglePreviewMode('client')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-[14px] font-medium transition-colors ${
                            previewMode === 'client'
                                ? 'bg-white text-neutral-900 shadow-sm'
                                : 'text-neutral-500'
                        }`}
                    >
                        <DeviceMobile size={18} />
                        <span>Client View</span>
                    </button>
                </div>
            </div>

            {/* Content */}
            <AnimatePresence mode="wait">
                {previewMode === 'simple' ? (
                    <SimplePreview key="simple" quoteData={quoteData} />
                ) : (
                    <ClientPreview key="client" quoteData={quoteData} />
                )}
            </AnimatePresence>

            {/* Fixed Bottom Buttons */}
            <div
                className="flex-none bg-white border-t border-neutral-100 px-5 pt-4"
                style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 16px)' }}
            >
                <div className="flex gap-3">
                    <button
                        onClick={handleEdit}
                        className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-neutral-100 text-neutral-700"
                    >
                        <PencilSimple size={20} weight="bold" />
                        <span className="text-[17px] font-medium">Edit</span>
                    </button>
                    <button
                        onClick={handleSend}
                        className="flex-[2] flex items-center justify-center gap-2 py-4 rounded-2xl bg-brand-primary text-white"
                    >
                        <PaperPlaneTilt size={20} weight="bold" />
                        <span className="text-[17px] font-medium">Send Quote</span>
                    </button>
                </div>
            </div>
        </div>
    );
}

// Simple list-style preview
function SimplePreview({ quoteData }: { quoteData: typeof mockQuoteData }) {
    return (
        <motion.div
            className="flex-1 overflow-y-auto px-5 py-6"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
        >
            {/* Preview Label */}
            <div className="flex items-center justify-center gap-2 mb-6">
                <div className="w-2 h-2 rounded-full bg-brand-primary animate-pulse" />
                <span className="text-[13px] text-neutral-500">Simple view - all details at a glance</span>
            </div>

            {/* Quote Card */}
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
                {/* Card Header */}
                <div className="bg-gradient-to-br from-neutral-900 to-neutral-800 px-6 py-8">
                    <div className="flex items-center justify-between mb-6">
                        <span className="text-[13px] text-white/60 uppercase tracking-wider">Quote</span>
                        <div className="px-3 py-1 rounded-full bg-white/10 text-[12px] text-white">
                            Draft
                        </div>
                    </div>

                    <h2 className="text-[24px] font-medium text-white mb-2">
                        {quoteData.project.title}
                    </h2>
                    <p className="text-[15px] text-white/60">
                        For {quoteData.client.name}
                    </p>

                    {/* Total Amount */}
                    <div className="mt-6 flex items-end justify-between">
                        <div>
                            <span className="text-[13px] text-white/50 block mb-1">Total Amount</span>
                            <span className="text-[42px] font-light text-white">
                                ${quoteData.total.toLocaleString()}
                            </span>
                        </div>
                        <div className="flex items-center gap-1 rounded-full bg-success-500/20 px-3 py-1.5">
                            <span className="text-[13px] text-success-400">Below market rate</span>
                        </div>
                    </div>
                </div>

                {/* Card Body */}
                <div className="px-6 py-6 space-y-6">
                    {/* Description */}
                    <div>
                        <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                            Project Overview
                        </h3>
                        <p className="text-[15px] text-neutral-700 leading-relaxed">
                            {quoteData.project.description}
                        </p>
                    </div>

                    {/* Scope */}
                    <div>
                        <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                            Deliverables
                        </h3>
                        <div className="space-y-2">
                            {quoteData.scope.map((item, i) => (
                                <div key={i} className="flex items-start gap-3">
                                    <div className="w-5 h-5 rounded-full bg-success-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <Check size={12} weight="bold" className="text-success-600" />
                                    </div>
                                    <span className="text-[15px] text-neutral-700">{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Pricing Breakdown */}
                    <div>
                        <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                            Pricing Breakdown
                        </h3>
                        <div className="bg-neutral-50 rounded-2xl overflow-hidden">
                            {quoteData.pricing.map((item, i) => (
                                <div
                                    key={i}
                                    className={`flex items-center justify-between px-4 py-3 ${
                                        i !== quoteData.pricing.length - 1 ? 'border-b border-neutral-100' : ''
                                    }`}
                                >
                                    <div>
                                        <span className="text-[15px] text-neutral-800 block">{item.label}</span>
                                        <span className="text-[13px] text-neutral-400">
                                            {item.hours} hrs @ ${item.rate}/hr
                                        </span>
                                    </div>
                                    <span className="text-[17px] font-medium text-neutral-900">
                                        ${item.amount.toLocaleString()}
                                    </span>
                                </div>
                            ))}
                            <div className="flex items-center justify-between px-4 py-4 bg-neutral-100">
                                <span className="text-[15px] font-medium text-neutral-800">Total</span>
                                <span className="text-[20px] font-semibold text-neutral-900">
                                    ${quoteData.total.toLocaleString()}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Timeline */}
                    <div>
                        <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                            Timeline
                        </h3>
                        <div className="flex items-center gap-2 mb-3">
                            <Clock size={18} className="text-neutral-400" />
                            <span className="text-[15px] text-neutral-700">{quoteData.timeline.duration}</span>
                        </div>
                        <div className="flex gap-2 overflow-x-auto pb-2">
                            {quoteData.timeline.milestones.map((m, i) => (
                                <div key={i} className="flex-shrink-0 bg-neutral-100 rounded-xl px-3 py-2">
                                    <span className="text-[13px] text-neutral-500 block">{m.name}</span>
                                    <span className="text-[12px] text-neutral-400">{m.days} days</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Payment Terms */}
                    <div>
                        <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                            Payment Terms
                        </h3>
                        <div className="flex gap-3">
                            <div className="flex-1 bg-brand-50 rounded-xl p-4">
                                <span className="text-[13px] text-brand-600 block mb-1">Deposit</span>
                                <span className="text-[20px] font-medium text-brand-700">
                                    {quoteData.payment.deposit}%
                                </span>
                                <span className="text-[13px] text-brand-500 block mt-1">
                                    ${(quoteData.total * quoteData.payment.deposit / 100).toLocaleString()}
                                </span>
                            </div>
                            <div className="flex-1 bg-neutral-100 rounded-xl p-4">
                                <span className="text-[13px] text-neutral-500 block mb-1">On Completion</span>
                                <span className="text-[20px] font-medium text-neutral-800">
                                    {quoteData.payment.dueOnCompletion}%
                                </span>
                                <span className="text-[13px] text-neutral-400 block mt-1">
                                    ${(quoteData.total * quoteData.payment.dueOnCompletion / 100).toLocaleString()}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Spacer for bottom buttons */}
            <div className="h-24" />
        </motion.div>
    );
}

// Fancy client-facing preview (mini version of RequestFlow)
function ClientPreview({ quoteData }: { quoteData: typeof mockQuoteData }) {
    return (
        <motion.div
            className="flex-1 overflow-hidden flex flex-col"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
        >
            {/* Preview Label */}
            <div className="flex items-center justify-center gap-2 py-4">
                <DeviceMobile size={16} className="text-brand-primary" />
                <span className="text-[13px] text-neutral-500">Interactive client experience</span>
            </div>

            {/* Phone Mockup */}
            <div className="flex-1 flex items-center justify-center px-6 pb-6">
                <div className="relative w-full max-w-[320px]">
                    {/* Phone Frame */}
                    <div className="rounded-[40px] bg-neutral-900 p-3 shadow-2xl">
                        {/* Screen */}
                        <div className="rounded-[32px] overflow-hidden bg-black aspect-[9/16] relative">
                            {/* Background Pattern */}
                            <div
                                className="absolute inset-0 opacity-60"
                                style={{
                                    backgroundImage: "url('https://res.cloudinary.com/subframe/image/upload/v1764784448/uploads/13740/kljmhfsyieukutjv5tik.svg')",
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center'
                                }}
                            />

                            {/* Content */}
                            <div className="relative z-10 h-full flex flex-col">
                                {/* Header */}
                                <div className="flex items-center justify-center pt-8 pb-4">
                                    <img
                                        className="w-20"
                                        src="https://res.cloudinary.com/subframe/image/upload/v1764681840/uploads/13740/v2zalsmo9u7uvxi24kwz.svg"
                                        alt="NatePay"
                                    />
                                </div>

                                {/* Card */}
                                <div className="flex-1 px-3 pb-3 flex flex-col">
                                    <div className="rounded-[20px] bg-brand-primary p-1 flex-1 flex flex-col">
                                        <div
                                            className="rounded-[16px] bg-black flex-1 p-4 flex flex-col"
                                            style={{
                                                backgroundImage: "url('https://res.cloudinary.com/subframe/image/upload/v1764785852/uploads/13740/emk7zb9kmedgaibpugkb.png')",
                                                backgroundSize: 'cover',
                                                backgroundPosition: 'top'
                                            }}
                                        >
                                            {/* Mini Header */}
                                            <div className="flex items-center justify-between mb-4">
                                                <img
                                                    className="w-12"
                                                    src="https://res.cloudinary.com/subframe/image/upload/v1764786808/uploads/13740/ri7lgvsqgulvcdhhkdhi.svg"
                                                    alt=""
                                                />
                                                <div className="w-8 h-8 rounded-full border border-neutral-500 overflow-hidden">
                                                    <img
                                                        className="w-full h-full object-cover"
                                                        src="https://res.cloudinary.com/subframe/image/upload/v1711417512/shared/m0kfajqpwkfief00it4v.jpg"
                                                        alt=""
                                                    />
                                                </div>
                                            </div>

                                            {/* Price */}
                                            <div className="flex-1">
                                                <span className="text-[12px] text-white/60 block">{quoteData.client.name}</span>
                                                <span className="text-[28px] font-light text-white">${quoteData.total.toLocaleString()}</span>
                                                <span className="text-[10px] text-white/40 block">Market Rate: $5,500</span>
                                            </div>

                                            {/* Description */}
                                            <div className="mt-auto">
                                                <span className="text-[12px] text-white block mb-1">{quoteData.project.title}</span>
                                                <span className="text-[10px] text-white/50 line-clamp-2">{quoteData.project.description}</span>
                                            </div>

                                            {/* Action Button */}
                                            <div className="mt-4 rounded-xl bg-white/10 px-3 py-2 flex items-center justify-between">
                                                <span className="text-[11px] text-white">Full Breakdown</span>
                                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                                                    <path d="M9 18l6-6-6-6" />
                                                </svg>
                                            </div>

                                            {/* Dots */}
                                            <div className="flex items-center justify-center gap-1.5 mt-3">
                                                <div className="w-4 h-1.5 rounded-full bg-white" />
                                                <div className="w-1.5 h-1.5 rounded-full bg-white/30" />
                                                <div className="w-1.5 h-1.5 rounded-full bg-white/30" />
                                                <div className="w-1.5 h-1.5 rounded-full bg-white/30" />
                                                <div className="w-1.5 h-1.5 rounded-full bg-white/30" />
                                            </div>
                                        </div>

                                        {/* Make Payment Button */}
                                        <div className="py-3 flex items-center justify-center gap-2">
                                            <span className="text-[12px] text-white">Make Payment</span>
                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                                                <path d="M5 12h14M12 5l7 7-7 7" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Phone Notch */}
                    <div className="absolute top-5 left-1/2 -translate-x-1/2 w-24 h-6 bg-black rounded-full" />
                </div>
            </div>

            {/* Swipe Hint */}
            <div className="text-center pb-4">
                <span className="text-[12px] text-neutral-400">Client can swipe through cards</span>
            </div>
        </motion.div>
    );
}

export default FreelancerPreview;
