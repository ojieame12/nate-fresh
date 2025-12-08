"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Pressable, haptic } from "./AnimationComponents";
import type { RequestConfig } from "./config";

// === AUDIO PLAYER WITH WAVEFORM (Demo Mode) ===
export function AudioPlayer({
    avatarUrl,
    label,
    sublabel,
    demoDuration = 30 // Demo duration in seconds
}: {
    avatarUrl: string;
    label: string;
    sublabel: string;
    demoDuration?: number;
}) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const animationRef = useRef<number | null>(null);
    const startTimeRef = useRef<number>(0);

    // Generate random bar heights for waveform visualization
    const bars = useRef(Array.from({ length: 32 }, () => 0.25 + Math.random() * 0.75)).current;

    // Simulated audio playback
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
        <div className="rounded-xl bg-white/5 p-3">
            <div className="flex items-center gap-3">
                {/* Avatar */}
                <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/20 flex-shrink-0">
                    <img
                        src={avatarUrl}
                        alt={label}
                        className="w-full h-full object-cover"
                    />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <span className="text-[13px] text-white block">{label}</span>
                    <span className="text-[11px] text-white/40">{sublabel}</span>

                    {/* Waveform visualization */}
                    <div className="flex items-end gap-[2px] h-5 mt-2">
                        {bars.map((height, i) => {
                            const barProgress = (i / bars.length) * 100;
                            const isPast = barProgress < progress;

                            return (
                                <motion.div
                                    key={i}
                                    className={`w-[3px] rounded-full ${
                                        isPast ? 'bg-brand-primary' : 'bg-white/20'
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
                        <span className="text-[10px] text-white/40">{formatTime(currentTime)}</span>
                        <span className="text-[10px] text-white/40">{formatTime(demoDuration)}</span>
                    </div>
                </div>

                {/* Play/Pause Button */}
                <Pressable
                    onClick={togglePlay}
                    className="w-10 h-10 rounded-full bg-brand-primary flex items-center justify-center flex-shrink-0"
                >
                    <AnimatePresence mode="wait">
                        {isPlaying ? (
                            <motion.svg
                                key="pause"
                                width="14"
                                height="14"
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
                                width="14"
                                height="14"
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

// === CUSTOM SLIDER - For payment customization ===
export function CustomSlider({
    min,
    max,
    value,
    onChange,
    prefix = "$"
}: {
    min: number;
    max: number;
    value: number;
    onChange: (value: number) => void;
    prefix?: string;
}) {
    const percentage = ((value - min) / (max - min)) * 100;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = parseInt(e.target.value, 10);
        onChange(newValue);
        haptic.light();
    };

    // Stop touch events from propagating to parent swipe handler
    const handleTouchStart = (e: React.TouchEvent) => {
        e.stopPropagation();
    };

    return (
        <div
            className="w-full"
            style={{ touchAction: 'pan-y' }}
            onTouchStart={handleTouchStart}
            onTouchMove={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
        >
            {/* Custom styled range input */}
            <div className="relative">
                {/* Track background with fill */}
                <div className="absolute top-1/2 -translate-y-1/2 w-full h-2 rounded-full bg-white/20 pointer-events-none">
                    <div
                        className="h-full rounded-full bg-warning-400 transition-all duration-75"
                        style={{ width: `${percentage}%` }}
                    />
                </div>

                {/* Native range input */}
                <input
                    type="range"
                    min={min}
                    max={max}
                    value={value}
                    onChange={handleChange}
                    onTouchStart={(e) => e.stopPropagation()}
                    onPointerDown={(e) => e.stopPropagation()}
                    className="relative w-full h-8 bg-transparent appearance-none cursor-pointer touch-none
                        [&::-webkit-slider-thumb]:appearance-none
                        [&::-webkit-slider-thumb]:w-7
                        [&::-webkit-slider-thumb]:h-7
                        [&::-webkit-slider-thumb]:rounded-full
                        [&::-webkit-slider-thumb]:bg-white
                        [&::-webkit-slider-thumb]:border-[3px]
                        [&::-webkit-slider-thumb]:border-warning-400
                        [&::-webkit-slider-thumb]:shadow-lg
                        [&::-webkit-slider-thumb]:cursor-grab
                        [&::-webkit-slider-thumb]:active:cursor-grabbing
                        [&::-webkit-slider-thumb]:active:scale-110
                        [&::-webkit-slider-thumb]:transition-transform
                        [&::-moz-range-thumb]:w-7
                        [&::-moz-range-thumb]:h-7
                        [&::-moz-range-thumb]:rounded-full
                        [&::-moz-range-thumb]:bg-white
                        [&::-moz-range-thumb]:border-[3px]
                        [&::-moz-range-thumb]:border-warning-400
                        [&::-moz-range-thumb]:shadow-lg
                        [&::-moz-range-thumb]:cursor-grab
                        [&::-webkit-slider-runnable-track]:bg-transparent
                        [&::-moz-range-track]:bg-transparent"
                />
            </div>

            {/* Labels */}
            <div className="flex justify-between mt-1">
                <span className="text-[13px] text-white/40">{prefix}{min.toLocaleString()}</span>
                <span className="text-[13px] text-white/40">{prefix}{max.toLocaleString()}</span>
            </div>
        </div>
    );
}

// === ACTION ICON COMPONENT ===
export function ActionIcon({ type }: { type: string }) {
    const icons: Record<string, React.ReactNode> = {
        breakdown: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
                <rect x="9" y="3" width="6" height="4" rx="2" />
                <line x1="9" y1="12" x2="15" y2="12" />
                <line x1="9" y1="16" x2="15" y2="16" />
            </svg>
        ),
        compare: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="20" x2="18" y2="10" />
                <line x1="12" y1="20" x2="12" y2="4" />
                <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
        ),
        deliverables: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
        ),
        adjust: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
            </svg>
        ),
        contract: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
        ),
    };

    return <span className="text-warning-400">{icons[type] || icons.breakdown}</span>;
}

// === SCROLLABLE WRAPPER ===
export function ScrollableView({ children }: { children: React.ReactNode }) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [showFade, setShowFade] = useState(false);

    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return;

        const checkScroll = () => {
            const hasMoreContent = el.scrollHeight > el.clientHeight;
            const notAtBottom = el.scrollTop + el.clientHeight < el.scrollHeight - 10;
            setShowFade(hasMoreContent && notAtBottom);
        };

        checkScroll();
        el.addEventListener('scroll', checkScroll);
        return () => el.removeEventListener('scroll', checkScroll);
    }, [children]);

    return (
        <div className="relative h-full">
            <div
                ref={scrollRef}
                className="h-full overflow-y-auto overflow-x-hidden"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                <style>{`.scrollable-view::-webkit-scrollbar { display: none; }`}</style>
                <div className="scrollable-view">
                    {children}
                </div>
            </div>
            {/* Fade gradient */}
            <div
                className="absolute bottom-0 left-0 right-0 h-16 pointer-events-none transition-opacity duration-300"
                style={{
                    background: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0) 100%)',
                    opacity: showFade ? 1 : 0
                }}
            />
        </div>
    );
}

// Sticky header wrapper for views
export function ViewWithHeader({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [showFade, setShowFade] = useState(false);

    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return;

        const checkScroll = () => {
            const hasMoreContent = el.scrollHeight > el.clientHeight;
            const notAtBottom = el.scrollTop + el.clientHeight < el.scrollHeight - 10;
            setShowFade(hasMoreContent && notAtBottom);
        };

        checkScroll();
        el.addEventListener('scroll', checkScroll);
        return () => el.removeEventListener('scroll', checkScroll);
    }, [children]);

    return (
        <div className="flex flex-col h-full">
            {/* Fixed Header with blur */}
            <div
                className="flex-shrink-0 px-5 pt-4 pb-3 border-b border-white/10"
                style={{
                    backgroundColor: 'rgba(0,0,0,0.15)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)'
                }}
            >
                <span className="text-[18px] text-white block">{title}</span>
                {subtitle && <span className="text-[12px] text-white/50">{subtitle}</span>}
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 relative overflow-hidden">
                <div
                    ref={scrollRef}
                    className="h-full overflow-y-auto overflow-x-hidden px-5 py-3"
                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                    {children}
                </div>
                {/* Fade gradient */}
                <div
                    className="absolute bottom-0 left-0 right-0 h-12 pointer-events-none transition-opacity duration-300"
                    style={{
                        background: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0) 100%)',
                        opacity: showFade ? 1 : 0
                    }}
                />
            </div>
        </div>
    );
}

// === AGREEMENT PREVIEW SHEET - Bottom sheet for contract preview ===
export function AgreementPreviewSheet({
    isOpen,
    onClose,
    config
}: {
    isOpen: boolean;
    onClose: () => void;
    config?: { clientName: string; serviceTitle: string; amount: number };
}) {
    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        className="fixed inset-0 bg-black/70 z-50"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                    />

                    {/* Sheet */}
                    <motion.div
                        className="fixed inset-x-0 bottom-0 z-50 bg-neutral-900 rounded-t-3xl overflow-hidden"
                        style={{ maxHeight: '90vh' }}
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    >
                        {/* Handle */}
                        <div className="flex justify-center pt-3 pb-2">
                            <div className="w-10 h-1 rounded-full bg-white/20" />
                        </div>

                        {/* Header */}
                        <div className="flex items-center justify-between px-5 pb-3 border-b border-white/10">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-brand-primary/20 flex items-center justify-center">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth="2">
                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                        <path d="M14 2v6h6" />
                                    </svg>
                                </div>
                                <div>
                                    <span className="text-[16px] font-medium text-white block">Service Agreement</span>
                                    <span className="text-[12px] text-white/40">Generated {today}</span>
                                </div>
                            </div>
                            <Pressable
                                onClick={onClose}
                                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"
                                hapticStyle="light"
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                                    <path d="M18 6L6 18M6 6l12 12" />
                                </svg>
                            </Pressable>
                        </div>

                        {/* Scrollable Content */}
                        <div className="overflow-y-auto px-5 py-4" style={{ maxHeight: 'calc(90vh - 120px)', paddingBottom: 'calc(env(safe-area-inset-bottom) + 80px)' }}>
                            {/* Document Title */}
                            <div className="text-center mb-6">
                                <h2 className="text-[20px] font-semibold text-white mb-1">SERVICE AGREEMENT</h2>
                                <p className="text-[12px] text-white/40">Contract Reference: #NP-{Date.now().toString().slice(-6)}</p>
                            </div>

                            {/* Parties */}
                            <div className="mb-5">
                                <h3 className="text-[13px] font-medium text-brand-primary mb-2 uppercase tracking-wide">Parties</h3>
                                <div className="bg-white/5 rounded-xl p-4 space-y-3">
                                    <div>
                                        <span className="text-[11px] text-white/40 block mb-0.5">Service Provider</span>
                                        <span className="text-[14px] text-white">NatePay Services Inc.</span>
                                    </div>
                                    <div className="h-px bg-white/10" />
                                    <div>
                                        <span className="text-[11px] text-white/40 block mb-0.5">Client</span>
                                        <span className="text-[14px] text-white">{config?.clientName || 'Client Name'}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Service Details */}
                            <div className="mb-5">
                                <h3 className="text-[13px] font-medium text-brand-primary mb-2 uppercase tracking-wide">Service Details</h3>
                                <div className="bg-white/5 rounded-xl p-4 space-y-3">
                                    <div>
                                        <span className="text-[11px] text-white/40 block mb-0.5">Service Description</span>
                                        <span className="text-[14px] text-white">{config?.serviceTitle || 'Professional Service'}</span>
                                    </div>
                                    <div className="h-px bg-white/10" />
                                    <div>
                                        <span className="text-[11px] text-white/40 block mb-0.5">Effective Date</span>
                                        <span className="text-[14px] text-white">{today}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Payment Terms */}
                            <div className="mb-5">
                                <h3 className="text-[13px] font-medium text-brand-primary mb-2 uppercase tracking-wide">Payment Terms</h3>
                                <div className="bg-white/5 rounded-xl p-4 space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-[14px] text-white">Total Amount</span>
                                        <span className="text-[16px] font-medium text-white">${(config?.amount || 0).toLocaleString()}</span>
                                    </div>
                                    <div className="h-px bg-white/10" />
                                    <div>
                                        <span className="text-[11px] text-white/40 block mb-1">Payment Schedule</span>
                                        <span className="text-[13px] text-white/70">Payment due upon acceptance of this agreement unless otherwise specified in the service quote.</span>
                                    </div>
                                </div>
                            </div>

                            {/* Terms & Conditions */}
                            <div className="mb-5">
                                <h3 className="text-[13px] font-medium text-brand-primary mb-2 uppercase tracking-wide">Terms & Conditions</h3>
                                <div className="bg-white/5 rounded-xl p-4 space-y-4 text-[13px] text-white/70 leading-relaxed">
                                    <div>
                                        <span className="text-white font-medium">1. Scope of Services</span>
                                        <p className="mt-1">The Service Provider agrees to perform the services described above in a professional and workmanlike manner.</p>
                                    </div>
                                    <div>
                                        <span className="text-white font-medium">2. Payment</span>
                                        <p className="mt-1">Client agrees to pay the agreed-upon amount for services rendered. Late payments may incur additional fees.</p>
                                    </div>
                                    <div>
                                        <span className="text-white font-medium">3. Cancellation Policy</span>
                                        <p className="mt-1">Either party may cancel this agreement with 48 hours written notice. Deposits are non-refundable after work has commenced.</p>
                                    </div>
                                    <div>
                                        <span className="text-white font-medium">4. Liability</span>
                                        <p className="mt-1">Service Provider liability is limited to the total amount paid under this agreement.</p>
                                    </div>
                                    <div>
                                        <span className="text-white font-medium">5. Confidentiality</span>
                                        <p className="mt-1">Both parties agree to maintain confidentiality of any proprietary information shared during the course of this engagement.</p>
                                    </div>
                                    <div>
                                        <span className="text-white font-medium">6. Dispute Resolution</span>
                                        <p className="mt-1">Any disputes arising from this agreement shall first be attempted to be resolved through good-faith negotiation.</p>
                                    </div>
                                </div>
                            </div>

                            {/* Signature Section */}
                            <div className="mb-5">
                                <h3 className="text-[13px] font-medium text-brand-primary mb-2 uppercase tracking-wide">Acknowledgment</h3>
                                <div className="bg-white/5 rounded-xl p-4">
                                    <p className="text-[13px] text-white/70 leading-relaxed">
                                        By signing below, both parties acknowledge that they have read, understood, and agree to be bound by the terms and conditions of this Service Agreement.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Fixed Bottom Action */}
                        <div className="absolute bottom-0 left-0 right-0 px-5 py-3 bg-gradient-to-t from-neutral-900 via-neutral-900 to-transparent" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 12px)' }}>
                            <Pressable
                                onClick={onClose}
                                className="w-full py-3.5 rounded-xl bg-brand-primary text-white text-[15px] font-medium text-center"
                                hapticStyle="medium"
                            >
                                Close Preview
                            </Pressable>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
