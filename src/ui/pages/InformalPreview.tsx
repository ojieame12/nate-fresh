"use client";

import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft,
    PencilSimple,
    PaperPlaneTilt,
    Check,
    Clock,
    User,
    MapPin,
    Play,
    Pause,
    Microphone,
    VideoCamera,
    Phone,
    CalendarBlank,
    Sparkle,
    TrendUp,
    Eye,
    ChatCircle,
    CurrencyDollar
} from "@phosphor-icons/react";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
    medium: () => Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}),
};

// Mock AI-generated invoice data
const mockInvoiceData = {
    client: {
        name: "Mrs. Johnson",
        phone: "+1 555 234 5678"
    },
    service: {
        type: "Cleaning",
        description: "Deep cleaned the entire house including kitchen, bathrooms, bedrooms and living areas. Organized closets and cleaned windows.",
        location: "123 Oak Street, Apt 4B"
    },
    pricing: {
        rateType: "hourly" as 'hourly' | 'flat',
        hoursWorked: 4,
        hourlyRate: 35,
        marketRate: { min: 30, max: 50, avg: 40 },
        total: 140
    },
    frequency: "weekly",
    generatedAt: new Date()
};

function InformalPreview() {
    const navigate = useNavigate();
    const location = useLocation();
    const [isLoading, setIsLoading] = useState(true);
    const [loadingStep, setLoadingStep] = useState(0);
    const [showSavedToast, setShowSavedToast] = useState(false);
    const [isPlayingVoice, setIsPlayingVoice] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    // Get form data from navigation state
    const formData = location.state?.formData;
    const invoiceData = location.state?.invoiceData || mockInvoiceData;

    // Check if coming back from edit with saved changes
    useEffect(() => {
        if (location.state?.saved) {
            setShowSavedToast(true);
            setTimeout(() => setShowSavedToast(false), 2500);
        }
    }, [location.state?.saved]);

    // Simulate AI generation with steps
    useEffect(() => {
        const steps = [
            { delay: 600, step: 1 },
            { delay: 1400, step: 2 },
            { delay: 2000, step: 3 },
        ];

        steps.forEach(({ delay, step }) => {
            setTimeout(() => setLoadingStep(step), delay);
        });

        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 2400);
        return () => clearTimeout(timer);
    }, []);

    const handleEdit = () => {
        haptic.light();
        navigate('/informal-edit', { state: { formData, invoiceData } });
    };

    const handleSend = () => {
        haptic.medium();
        navigate('/request-informal');
    };

    const handlePreviewAsClient = () => {
        haptic.light();
        navigate('/request-view/informal', {
            state: { formData, invoiceData, generatedMessage }
        });
    };

    const playVoicePitch = () => {
        if (formData?.pitchVoice) {
            const url = URL.createObjectURL(formData.pitchVoice);
            audioRef.current = new Audio(url);
            audioRef.current.onended = () => setIsPlayingVoice(false);
            audioRef.current.play();
            setIsPlayingVoice(true);
        }
    };

    const stopVoicePitch = () => {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
            setIsPlayingVoice(false);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const getFrequencyLabel = (freq: string) => {
        const labels: Record<string, string> = {
            'one_time': 'One-time',
            'weekly': 'Weekly',
            'biweekly': 'Bi-weekly',
            'monthly': 'Monthly',
            'as_needed': 'As needed'
        };
        return labels[freq] || freq;
    };

    // Generate AI-crafted invoice message
    const clientName = formData?.clientName || invoiceData.client.name;
    const serviceType = formData?.serviceType ? formData.serviceType.charAt(0).toUpperCase() + formData.serviceType.slice(1) : invoiceData.service.type;
    const total = invoiceData.pricing.total;
    const frequency = formData?.frequency || invoiceData.frequency;

    const generatedMessage = {
        greeting: `Hi ${clientName}!`,
        body: `Thank you for letting me take care of your ${serviceType.toLowerCase()} today. I've prepared a detailed invoice for the work completed.`,
        summary: invoiceData.service.description,
        closing: frequency === 'one_time'
            ? `The total is $${total}. Please let me know if you have any questions!`
            : `The total for this ${getFrequencyLabel(frequency).toLowerCase()} service is $${total}. Same time next week?`,
        signoff: 'Thanks so much!'
    };

    if (isLoading) {
        return (
            <div className="fixed inset-0 flex flex-col items-center justify-center bg-white">
                <motion.div
                    className="w-16 h-16 rounded-full border-4 border-brand-primary/20 border-t-brand-primary"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
                <motion.div className="mt-8 flex flex-col items-center gap-3">
                    <motion.div
                        className="flex items-center gap-2"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: loadingStep >= 1 ? 1 : 0.3 }}
                    >
                        {loadingStep >= 1 ? (
                            <Check size={16} weight="bold" className="text-brand-primary" />
                        ) : (
                            <div className="w-4 h-4 rounded-full border-2 border-neutral-300" />
                        )}
                        <span className={`text-[14px] ${loadingStep >= 1 ? 'text-neutral-900' : 'text-neutral-400'}`}>
                            Transcribing your description
                        </span>
                    </motion.div>
                    <motion.div
                        className="flex items-center gap-2"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: loadingStep >= 2 ? 1 : 0.3 }}
                    >
                        {loadingStep >= 2 ? (
                            <Check size={16} weight="bold" className="text-brand-primary" />
                        ) : (
                            <div className="w-4 h-4 rounded-full border-2 border-neutral-300" />
                        )}
                        <span className={`text-[14px] ${loadingStep >= 2 ? 'text-neutral-900' : 'text-neutral-400'}`}>
                            Researching local market rates
                        </span>
                    </motion.div>
                    <motion.div
                        className="flex items-center gap-2"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: loadingStep >= 3 ? 1 : 0.3 }}
                    >
                        {loadingStep >= 3 ? (
                            <Check size={16} weight="bold" className="text-brand-primary" />
                        ) : (
                            <div className="w-4 h-4 rounded-full border-2 border-neutral-300" />
                        )}
                        <span className={`text-[14px] ${loadingStep >= 3 ? 'text-neutral-900' : 'text-neutral-400'}`}>
                            Creating professional invoice
                        </span>
                    </motion.div>
                </motion.div>
            </div>
        );
    }

    const hasPitch = formData?.pitchVoice || formData?.pitchMediaUrl;

    return (
        <div className="absolute inset-0 flex flex-col bg-neutral-50">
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
                    <span className="text-[17px] font-medium text-neutral-900">Invoice Preview</span>
                    <button
                        onClick={handlePreviewAsClient}
                        className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center"
                    >
                        <Eye size={20} className="text-neutral-700" />
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-5 py-6">
                {/* AI Generated Badge */}
                <div className="flex items-center justify-center gap-2 mb-4">
                    <Sparkle size={14} weight="fill" className="text-brand-primary" />
                    <span className="text-[13px] text-neutral-500">AI crafted your invoice</span>
                </div>

                {/* Generated Message Preview */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-5 mb-4"
                >
                    <div className="flex items-center gap-2 mb-3">
                        <ChatCircle size={18} weight="fill" className="text-brand-primary" />
                        <span className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider">
                            Message to {clientName}
                        </span>
                    </div>

                    <div className="bg-gradient-to-br from-brand-50 to-indigo-50 rounded-xl p-4 space-y-3">
                        <p className="text-[16px] text-neutral-900 font-medium">
                            {generatedMessage.greeting}
                        </p>
                        <p className="text-[15px] text-neutral-700 leading-relaxed">
                            {generatedMessage.body}
                        </p>
                        <p className="text-[15px] text-neutral-700">
                            {generatedMessage.closing}
                        </p>
                        <p className="text-[15px] text-neutral-900 font-medium">
                            {generatedMessage.signoff}
                        </p>
                    </div>
                </motion.div>

                {/* Market Rate Insight */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-4 mb-4 border border-green-100"
                >
                    <div className="flex items-center gap-2 mb-2">
                        <TrendUp size={18} weight="bold" className="text-green-600" />
                        <span className="text-[13px] font-medium text-green-800">Market Rate Insight</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <div>
                            <span className="text-[13px] text-green-700">Local {serviceType.toLowerCase()} rates</span>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="text-[15px] font-medium text-green-900">
                                    ${invoiceData.pricing.marketRate.min} - ${invoiceData.pricing.marketRate.max}/hr
                                </span>
                            </div>
                        </div>
                        <div className="text-right">
                            <span className="text-[12px] text-green-600">Your rate</span>
                            <div className="flex items-center gap-1">
                                <CurrencyDollar size={16} className="text-green-700" />
                                <span className="text-[18px] font-semibold text-green-900">
                                    {invoiceData.pricing.hourlyRate}/hr
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-green-200">
                        <span className="text-[12px] text-green-700">
                            Your rate is within the fair market range for your area
                        </span>
                    </div>
                </motion.div>

                {/* Invoice Card */}
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
                    {/* Card Header */}
                    <div className="bg-gradient-to-br from-neutral-900 to-neutral-800 px-6 py-8">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-[13px] text-white/60 uppercase tracking-wider">Invoice</span>
                            <div className="px-3 py-1 rounded-full bg-white/10 text-[12px] text-white">
                                Ready to send
                            </div>
                        </div>

                        <h2 className="text-[24px] font-medium text-white mb-1">
                            {serviceType}
                        </h2>
                        <p className="text-[15px] text-white/60">
                            For {clientName}
                        </p>

                        {/* Total Amount */}
                        <div className="mt-6 flex items-end justify-between">
                            <div>
                                <span className="text-[13px] text-white/50 block mb-1">Total Amount</span>
                                <span className="text-[42px] font-light text-white">
                                    ${invoiceData.pricing.total.toLocaleString()}
                                </span>
                            </div>
                            <div className="flex items-center gap-1 rounded-full bg-success-500/20 px-3 py-1.5">
                                <Check size={14} className="text-success-400" />
                                <span className="text-[13px] text-success-400">Fair rate</span>
                            </div>
                        </div>
                    </div>

                    {/* Card Body */}
                    <div className="px-6 py-6 space-y-6">
                        {/* Your Pitch */}
                        {hasPitch && (
                            <div>
                                <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                                    Your Pitch
                                </h3>
                                {formData?.pitchVoice && (
                                    <div className="flex items-center gap-4 p-4 rounded-2xl bg-brand-50">
                                        <button
                                            onClick={isPlayingVoice ? stopVoicePitch : playVoicePitch}
                                            className="w-12 h-12 rounded-full bg-brand-primary flex items-center justify-center"
                                        >
                                            {isPlayingVoice ? (
                                                <Pause size={24} weight="fill" className="text-white" />
                                            ) : (
                                                <Play size={24} weight="fill" className="text-white ml-0.5" />
                                            )}
                                        </button>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <Microphone size={16} className="text-brand-primary" />
                                                <span className="text-[15px] font-medium text-neutral-900">Voice Intro</span>
                                            </div>
                                            <span className="text-[13px] text-neutral-500">
                                                {formatTime(formData.pitchVoiceDuration || 0)}
                                            </span>
                                        </div>
                                    </div>
                                )}
                                {formData?.pitchMediaUrl && (
                                    <div className="rounded-2xl overflow-hidden bg-neutral-100">
                                        {formData.pitchMediaType === 'video' ? (
                                            <video
                                                src={formData.pitchMediaUrl}
                                                controls
                                                className="w-full aspect-video object-cover"
                                            />
                                        ) : (
                                            <img
                                                src={formData.pitchMediaUrl}
                                                alt="Pitch"
                                                className="w-full aspect-video object-cover"
                                            />
                                        )}
                                        <div className="p-3 flex items-center gap-2">
                                            <VideoCamera size={16} className="text-neutral-500" />
                                            <span className="text-[13px] text-neutral-500">
                                                {formData.pitchMediaType === 'video' ? 'Video Pitch' : 'Photo'}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Client Info */}
                        <div>
                            <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                                Client
                            </h3>
                            <div className="bg-neutral-50 rounded-2xl p-4 space-y-3">
                                <div className="flex items-center gap-3">
                                    <User size={18} className="text-neutral-400" />
                                    <span className="text-[15px] text-neutral-800">
                                        {clientName}
                                    </span>
                                </div>
                                {(formData?.clientPhone || invoiceData.client.phone) && (
                                    <div className="flex items-center gap-3">
                                        <Phone size={18} className="text-neutral-400" />
                                        <span className="text-[15px] text-neutral-800">
                                            {formData?.clientPhone || invoiceData.client.phone}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Work Description */}
                        <div>
                            <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                                Work Description
                            </h3>
                            <p className="text-[15px] text-neutral-700 leading-relaxed">
                                {formData?.jobDescription || invoiceData.service.description}
                            </p>
                            {(formData?.location || invoiceData.service.location) && (
                                <div className="flex items-center gap-2 mt-3">
                                    <MapPin size={16} className="text-neutral-400" />
                                    <span className="text-[14px] text-neutral-500">
                                        {formData?.location || invoiceData.service.location}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Pricing */}
                        <div>
                            <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                                Pricing
                            </h3>
                            <div className="bg-neutral-50 rounded-2xl overflow-hidden">
                                {invoiceData.pricing.rateType === 'hourly' ? (
                                    <>
                                        <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-100">
                                            <span className="text-[15px] text-neutral-800">Hours worked</span>
                                            <span className="text-[15px] font-medium text-neutral-900">
                                                {invoiceData.pricing.hoursWorked} hrs
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-100">
                                            <span className="text-[15px] text-neutral-800">Hourly rate</span>
                                            <span className="text-[15px] font-medium text-neutral-900">
                                                ${invoiceData.pricing.hourlyRate}/hr
                                            </span>
                                        </div>
                                    </>
                                ) : (
                                    <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-100">
                                        <span className="text-[15px] text-neutral-800">Flat rate</span>
                                        <span className="text-[15px] font-medium text-neutral-900">
                                            ${invoiceData.pricing.total}
                                        </span>
                                    </div>
                                )}
                                <div className="flex items-center justify-between px-4 py-4 bg-neutral-100">
                                    <span className="text-[15px] font-medium text-neutral-800">Total</span>
                                    <span className="text-[20px] font-semibold text-neutral-900">
                                        ${invoiceData.pricing.total.toLocaleString()}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Frequency */}
                        <div>
                            <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                                Schedule
                            </h3>
                            <div className="flex items-center gap-3 p-4 rounded-2xl bg-brand-50">
                                <CalendarBlank size={20} className="text-brand-primary" />
                                <span className="text-[15px] font-medium text-brand-700">
                                    {getFrequencyLabel(frequency)}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Spacer for bottom buttons */}
                <div className="h-24" />
            </div>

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
                        <span className="text-[17px] font-medium">Send Invoice</span>
                    </button>
                </div>
            </div>
        </div>
    );
}

export default InformalPreview;
