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
    Eye,
    DeviceMobile,
    ListBullets,
    Waveform,
    Camera,
    Image
} from "@phosphor-icons/react";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
    medium: () => Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}),
    heavy: () => Haptics.impact({ style: ImpactStyle.Heavy }).catch(() => {}),
};

// === PRESSABLE BUTTON - Apple-like spring press ===
function Pressable({
    children,
    onClick,
    className = "",
    hapticStyle = "light",
    disabled = false
}: {
    children: React.ReactNode;
    onClick?: () => void;
    className?: string;
    hapticStyle?: "light" | "medium" | "heavy" | "none";
    disabled?: boolean;
}) {
    const handleClick = () => {
        if (disabled) return;
        if (hapticStyle !== "none") haptic[hapticStyle]();
        onClick?.();
    };

    return (
        <motion.button
            onClick={handleClick}
            disabled={disabled}
            className={className}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
        >
            {children}
        </motion.button>
    );
}

// === AUDIO PLAYER WITH WAVEFORM (Demo Mode) ===
function AudioPlayer({
    avatarUrl,
    label,
    sublabel,
    demoDuration = 30
}: {
    avatarUrl?: string;
    label: string;
    sublabel: string;
    demoDuration?: number;
}) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const animationRef = useRef<number | null>(null);
    const startTimeRef = useRef<number>(0);

    const bars = useRef(Array.from({ length: 32 }, () => 0.25 + Math.random() * 0.75)).current;

    useEffect(() => {
        if (isPlaying) {
            startTimeRef.current = Date.now() - (progress / 100) * demoDuration * 1000;

            const animate = () => {
                const elapsed = Date.now() - startTimeRef.current;
                const newProgress = Math.min((elapsed / (demoDuration * 1000)) * 100, 100);
                setProgress(newProgress);

                if (newProgress >= 100) {
                    setIsPlaying(false);
                    setProgress(0);
                } else {
                    animationRef.current = requestAnimationFrame(animate);
                }
            };

            animationRef.current = requestAnimationFrame(animate);
        }

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [isPlaying, demoDuration]);

    const togglePlay = () => {
        haptic.light();
        if (isPlaying) {
            setIsPlaying(false);
        } else {
            if (progress >= 100) setProgress(0);
            setIsPlaying(true);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const currentTime = (progress / 100) * demoDuration;

    return (
        <div className="rounded-2xl bg-brand-50 p-4">
            <div className="flex items-center gap-3">
                {/* Avatar or Icon */}
                {avatarUrl ? (
                    <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-brand-200 flex-shrink-0">
                        <img src={avatarUrl} alt={label} className="w-full h-full object-cover" />
                    </div>
                ) : (
                    <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0">
                        <Waveform size={20} className="text-brand-primary" />
                    </div>
                )}

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <span className="text-[14px] font-medium text-neutral-900 block">{label}</span>
                    <span className="text-[12px] text-neutral-500">{sublabel}</span>

                    {/* Waveform visualization */}
                    <div className="flex items-end gap-[2px] h-5 mt-2">
                        {bars.map((height, i) => {
                            const barProgress = (i / bars.length) * 100;
                            const isPast = barProgress < progress;

                            return (
                                <motion.div
                                    key={i}
                                    className={`w-[3px] rounded-full ${
                                        isPast ? 'bg-brand-primary' : 'bg-brand-200'
                                    }`}
                                    style={{ height: `${height * 100}%` }}
                                    animate={isPlaying ? {
                                        scaleY: [1, 0.6 + Math.random() * 0.8, 1],
                                    } : {}}
                                    transition={{
                                        duration: 0.15 + Math.random() * 0.1,
                                        repeat: isPlaying ? Infinity : 0,
                                        repeatType: "reverse",
                                        delay: i * 0.02,
                                    }}
                                />
                            );
                        })}
                    </div>

                    {/* Time display */}
                    <div className="flex justify-between mt-1">
                        <span className="text-[10px] text-neutral-400">{formatTime(currentTime)}</span>
                        <span className="text-[10px] text-neutral-400">{formatTime(demoDuration)}</span>
                    </div>
                </div>

                {/* Play/Pause Button */}
                <Pressable
                    onClick={togglePlay}
                    className="w-12 h-12 rounded-full bg-brand-primary flex items-center justify-center flex-shrink-0"
                >
                    <AnimatePresence mode="wait">
                        {isPlaying ? (
                            <motion.svg
                                key="pause"
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="white"
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0, opacity: 0 }}
                                transition={{ duration: 0.15 }}
                            >
                                <rect x="6" y="4" width="4" height="16" rx="1" />
                                <rect x="14" y="4" width="4" height="16" rx="1" />
                            </motion.svg>
                        ) : (
                            <motion.svg
                                key="play"
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="white"
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0, opacity: 0 }}
                                transition={{ duration: 0.15 }}
                            >
                                <polygon points="5 3 19 12 5 21 5 3" />
                            </motion.svg>
                        )}
                    </AnimatePresence>
                </Pressable>
            </div>
        </div>
    );
}

// Mock generated quote data for Photography - Joy Allure
const mockQuoteData = {
    client: {
        name: "Sarah & Michael",
        email: "sarah.michael@email.com",
        phone: "+1 555 987 6543",
        stage: "Referral"
    },
    project: {
        title: "Wedding Photography Package",
        description: "Full-day wedding photography coverage at Rosewood Estate, including ceremony, reception, and portrait sessions. Capturing your special day with a blend of candid moments and artistic portraits in my signature light and airy style."
    },
    scope: [
        "Pre-wedding consultation & venue walkthrough",
        "8 hours of wedding day coverage",
        "Second photographer for ceremony & reception",
        "400+ professionally edited photos",
        "Online gallery with download access",
        "20 premium retouched images",
        "USB drive with all final images",
        "Engagement session (1 hour)",
        "2 rounds of revision requests"
    ],
    pricing: [
        { label: "Wedding Day Coverage (8 hrs)", amount: 2400, hours: 8, rate: 300 },
        { label: "Second Photographer", amount: 600, hours: 8, rate: 75 },
        { label: "Photo Editing & Retouching", amount: 800, hours: 16, rate: 50 },
        { label: "Engagement Session", amount: 400, hours: 2, rate: 200 },
        { label: "Gallery Hosting & USB Delivery", amount: 200, hours: 0, rate: 0 },
    ],
    timeline: {
        duration: "6-8 weeks",
        milestones: [
            { name: "Engagement Shoot", days: 14 },
            { name: "Wedding Day", days: 0 },
            { name: "Preview Gallery", days: 7 },
            { name: "Full Gallery", days: 28 },
            { name: "Final Delivery", days: 14 }
        ]
    },
    payment: {
        deposit: 30,
        dueOnCompletion: 30,
        midPayment: 40,
        terms: "30% deposit to secure date, 40% due 2 weeks before, 30% on final delivery"
    },
    total: 4400
};

type PreviewMode = 'simple' | 'client';

function PhotographyPreview() {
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
        navigate('/photography-edit', { state: { quoteData } });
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
                    AI is researching photography market rates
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
                {/* Card Header - Photography themed */}
                <div className="bg-gradient-to-br from-purple-900 to-purple-800 px-6 py-8 relative overflow-hidden">
                    {/* Camera icon decoration */}
                    <div className="absolute top-4 right-4 opacity-10">
                        <Camera size={80} weight="fill" className="text-white" />
                    </div>

                    <div className="flex items-center justify-between mb-6 relative z-10">
                        <div className="flex items-center gap-2">
                            <Camera size={18} className="text-purple-300" />
                            <span className="text-[13px] text-white/60 uppercase tracking-wider">Photography Quote</span>
                        </div>
                        <div className="px-3 py-1 rounded-full bg-white/10 text-[12px] text-white">
                            Draft
                        </div>
                    </div>

                    <h2 className="text-[24px] font-medium text-white mb-2 relative z-10">
                        {quoteData.project.title}
                    </h2>
                    <p className="text-[15px] text-white/60 relative z-10">
                        For {quoteData.client.name}
                    </p>

                    {/* Total Amount */}
                    <div className="mt-6 flex items-end justify-between relative z-10">
                        <div>
                            <span className="text-[13px] text-white/50 block mb-1">Investment</span>
                            <span className="text-[42px] font-light text-white">
                                ${quoteData.total.toLocaleString()}
                            </span>
                        </div>
                        <div className="flex items-center gap-1 rounded-full bg-success-500/20 px-3 py-1.5">
                            <span className="text-[13px] text-success-400">Competitive rate</span>
                        </div>
                    </div>
                </div>

                {/* Card Body */}
                <div className="px-6 py-6 space-y-6">
                    {/* Personal Audio Intro */}
                    <div>
                        <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                            Hear from Joy
                        </h3>
                        <AudioPlayer
                            avatarUrl="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop&crop=face"
                            label="Joy Allure"
                            sublabel="About your wedding package"
                            demoDuration={30}
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                            Package Overview
                        </h3>
                        <p className="text-[15px] text-neutral-700 leading-relaxed">
                            {quoteData.project.description}
                        </p>
                    </div>

                    {/* What's Included */}
                    <div>
                        <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                            What's Included
                        </h3>
                        <div className="space-y-2">
                            {quoteData.scope.map((item, i) => (
                                <div key={i} className="flex items-start gap-3">
                                    <div className="w-5 h-5 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <Check size={12} weight="bold" className="text-purple-600" />
                                    </div>
                                    <span className="text-[15px] text-neutral-700">{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Pricing Breakdown */}
                    <div>
                        <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                            Investment Breakdown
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
                                        {item.hours > 0 && (
                                            <span className="text-[13px] text-neutral-400">
                                                {item.hours} hrs @ ${item.rate}/hr
                                            </span>
                                        )}
                                    </div>
                                    <span className="text-[17px] font-medium text-neutral-900">
                                        ${item.amount.toLocaleString()}
                                    </span>
                                </div>
                            ))}
                            <div className="flex items-center justify-between px-4 py-4 bg-purple-50">
                                <span className="text-[15px] font-medium text-purple-800">Total Investment</span>
                                <span className="text-[20px] font-semibold text-purple-900">
                                    ${quoteData.total.toLocaleString()}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Delivery Timeline */}
                    <div>
                        <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                            Delivery Timeline
                        </h3>
                        <div className="flex items-center gap-2 mb-3">
                            <Clock size={18} className="text-neutral-400" />
                            <span className="text-[15px] text-neutral-700">{quoteData.timeline.duration} after wedding</span>
                        </div>
                        <div className="flex gap-2 overflow-x-auto pb-2">
                            {quoteData.timeline.milestones.map((m, i) => (
                                <div key={i} className="flex-shrink-0 bg-neutral-100 rounded-xl px-3 py-2">
                                    <span className="text-[13px] text-neutral-600 block">{m.name}</span>
                                    <span className="text-[12px] text-neutral-400">
                                        {m.days === 0 ? 'Event day' : `+${m.days} days`}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Payment Terms */}
                    <div>
                        <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                            Payment Schedule
                        </h3>
                        <div className="flex gap-2">
                            <div className="flex-1 bg-brand-50 rounded-xl p-3">
                                <span className="text-[12px] text-brand-600 block mb-1">Deposit</span>
                                <span className="text-[18px] font-medium text-brand-700">
                                    {quoteData.payment.deposit}%
                                </span>
                                <span className="text-[12px] text-brand-500 block mt-1">
                                    ${(quoteData.total * quoteData.payment.deposit / 100).toLocaleString()}
                                </span>
                            </div>
                            <div className="flex-1 bg-purple-50 rounded-xl p-3">
                                <span className="text-[12px] text-purple-600 block mb-1">2 Weeks Before</span>
                                <span className="text-[18px] font-medium text-purple-700">
                                    40%
                                </span>
                                <span className="text-[12px] text-purple-500 block mt-1">
                                    ${(quoteData.total * 0.4).toLocaleString()}
                                </span>
                            </div>
                            <div className="flex-1 bg-neutral-100 rounded-xl p-3">
                                <span className="text-[12px] text-neutral-500 block mb-1">On Delivery</span>
                                <span className="text-[18px] font-medium text-neutral-800">
                                    {quoteData.payment.dueOnCompletion}%
                                </span>
                                <span className="text-[12px] text-neutral-400 block mt-1">
                                    ${(quoteData.total * quoteData.payment.dueOnCompletion / 100).toLocaleString()}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Sample Work Preview */}
                    <div>
                        <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                            Sample Work
                        </h3>
                        <div className="grid grid-cols-3 gap-2">
                            <div className="aspect-square rounded-xl bg-neutral-100 overflow-hidden">
                                <img
                                    src="https://images.unsplash.com/photo-1519741497674-611481863552?w=300&h=300&fit=crop"
                                    alt="Sample 1"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="aspect-square rounded-xl bg-neutral-100 overflow-hidden">
                                <img
                                    src="https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=300&h=300&fit=crop"
                                    alt="Sample 2"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="aspect-square rounded-xl bg-neutral-100 overflow-hidden relative">
                                <img
                                    src="https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=300&h=300&fit=crop"
                                    alt="Sample 3"
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                    <span className="text-white text-[14px] font-medium">+47</span>
                                </div>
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
                                    <div className="rounded-[20px] bg-purple-600 p-1 flex-1 flex flex-col">
                                        <div
                                            className="rounded-[16px] bg-black flex-1 p-4 flex flex-col"
                                            style={{
                                                backgroundImage: "url('https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=800&fit=crop')",
                                                backgroundSize: 'cover',
                                                backgroundPosition: 'center'
                                            }}
                                        >
                                            {/* Overlay */}
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent rounded-[16px]" />

                                            {/* Mini Header */}
                                            <div className="flex items-center justify-between mb-4 relative z-10">
                                                <div className="flex items-center gap-2">
                                                    <Camera size={16} className="text-purple-300" />
                                                    <span className="text-[10px] text-white/60">Joy Allure Photography</span>
                                                </div>
                                                <div className="w-8 h-8 rounded-full border border-white/30 overflow-hidden">
                                                    <img
                                                        className="w-full h-full object-cover"
                                                        src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop&crop=face"
                                                        alt=""
                                                    />
                                                </div>
                                            </div>

                                            {/* Price */}
                                            <div className="flex-1 relative z-10 flex flex-col justify-end">
                                                <span className="text-[12px] text-white/60 block">{quoteData.client.name}</span>
                                                <span className="text-[28px] font-light text-white">${quoteData.total.toLocaleString()}</span>
                                                <span className="text-[10px] text-white/40 block">Market Rate: $5,500+</span>
                                            </div>

                                            {/* Description */}
                                            <div className="mt-auto relative z-10">
                                                <span className="text-[12px] text-white block mb-1">{quoteData.project.title}</span>
                                                <span className="text-[10px] text-white/50 line-clamp-2">{quoteData.project.description}</span>
                                            </div>

                                            {/* Action Button */}
                                            <div className="mt-4 rounded-xl bg-white/10 px-3 py-2 flex items-center justify-between relative z-10">
                                                <span className="text-[11px] text-white">View Package Details</span>
                                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                                                    <path d="M9 18l6-6-6-6" />
                                                </svg>
                                            </div>

                                            {/* Dots */}
                                            <div className="flex items-center justify-center gap-1.5 mt-3 relative z-10">
                                                <div className="w-4 h-1.5 rounded-full bg-white" />
                                                <div className="w-1.5 h-1.5 rounded-full bg-white/30" />
                                                <div className="w-1.5 h-1.5 rounded-full bg-white/30" />
                                                <div className="w-1.5 h-1.5 rounded-full bg-white/30" />
                                                <div className="w-1.5 h-1.5 rounded-full bg-white/30" />
                                            </div>
                                        </div>

                                        {/* Make Payment Button */}
                                        <div className="py-3 flex items-center justify-center gap-2">
                                            <span className="text-[12px] text-white">Book Now</span>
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

export default PhotographyPreview;
