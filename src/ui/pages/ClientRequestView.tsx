"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence, PanInfo, useSpring, useTransform, useMotionValue } from "framer-motion";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

// === TYPE DEFINITIONS ===
type RequestType = "freelancer" | "informal" | "casual" | "photography" | "developer" | "chef";

interface RequestConfig {
    name: string;
    amount: number;
    marketRate?: number;
    title: string;
    description: string;
    avatar?: string;
    // Type-specific fields
    serviceType?: string;
    hoursWorked?: number;
    ratePerHour?: number;
    reason?: string;
}

// === HAPTIC HELPERS ===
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

// === ANIMATED NUMBER - Smooth counting ===
function AnimatedNumber({ value, prefix = "", suffix = "", className = "" }: {
    value: number;
    prefix?: string;
    suffix?: string;
    className?: string;
}) {
    const spring = useSpring(value, { stiffness: 100, damping: 30 });
    const display = useTransform(spring, (v) => `${prefix}${Math.round(v).toLocaleString()}${suffix}`);

    useEffect(() => {
        spring.set(value);
    }, [value, spring]);

    return <motion.span className={className}>{display}</motion.span>;
}

// === AUDIO PLAYER WITH WAVEFORM (Demo Mode) ===
function AudioPlayer({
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

// === COUNTDOWN PRICE - Counts down from anchor to final price ===
function CountdownPrice({
    startValue,
    endValue,
    prefix = "$",
    className = "",
    onComplete
}: {
    startValue: number;
    endValue: number;
    prefix?: string;
    className?: string;
    onComplete?: () => void;
}) {
    const [currentValue, setCurrentValue] = useState(startValue);
    const [phase, setPhase] = useState<'waiting' | 'counting' | 'done'>('waiting');

    useEffect(() => {
        // Start counting after a brief delay
        const startTimer = setTimeout(() => {
            setPhase('counting');
        }, 600);

        return () => clearTimeout(startTimer);
    }, []);

    useEffect(() => {
        if (phase !== 'counting') return;

        const duration = 1200; // 1.2 seconds for countdown
        const steps = 40;
        const stepDuration = duration / steps;
        const decrement = (startValue - endValue) / steps;

        let step = 0;
        const interval = setInterval(() => {
            step++;
            const progress = step / steps;
            // Easing: start fast, slow down at the end (easeOutQuart)
            const eased = 1 - Math.pow(1 - progress, 4);
            const newValue = startValue - (startValue - endValue) * eased;

            setCurrentValue(Math.round(newValue));

            if (step >= steps) {
                clearInterval(interval);
                setCurrentValue(endValue);
                setPhase('done');
                onComplete?.();
                haptic.medium();
            }
        }, stepDuration);

        return () => clearInterval(interval);
    }, [phase, startValue, endValue, onComplete]);

    return (
        <motion.span
            className={className}
            animate={{
                scale: phase === 'counting' ? [1, 1.02, 1] : 1,
                color: phase === 'done' ? '#ffffff' : '#ffffff'
            }}
            transition={{ duration: 0.1 }}
        >
            {prefix}{currentValue.toLocaleString()}
        </motion.span>
    );
}

// === STAGGER CONTAINER - For cascading reveals ===
const staggerContainer = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.05,
            delayChildren: 0.1,
        }
    }
} as const;

const staggerItem = {
    hidden: { opacity: 0, y: 12 },
    show: {
        opacity: 1,
        y: 0,
        transition: { type: "spring" as const, stiffness: 300, damping: 24 }
    }
};

// === SUCCESS CHECK ANIMATION ===
function SuccessCheck({ size = 64 }: { size?: number }) {
    return (
        <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
        >
            <svg width={size} height={size} viewBox="0 0 64 64">
                <motion.circle
                    cx="32"
                    cy="32"
                    r="30"
                    fill="none"
                    stroke="#22c55e"
                    strokeWidth="3"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                />
                <motion.path
                    d="M20 32 L28 40 L44 24"
                    fill="none"
                    stroke="#22c55e"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.3, delay: 0.3, ease: "easeOut" }}
                />
            </svg>
        </motion.div>
    );
}

// === AGREEMENT PREVIEW SHEET - Bottom sheet for contract preview ===
function AgreementPreviewSheet({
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
                            <div className="flex items-center gap-3">
                                {/* Download */}
                                <Pressable
                                    onClick={() => haptic.light()}
                                    className="flex items-center justify-center"
                                    hapticStyle="light"
                                >
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                        <polyline points="7 10 12 15 17 10" />
                                        <line x1="12" y1="15" x2="12" y2="3" />
                                    </svg>
                                </Pressable>
                                {/* Share */}
                                <Pressable
                                    onClick={() => haptic.light()}
                                    className="flex items-center justify-center"
                                    hapticStyle="light"
                                >
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                                        <circle cx="18" cy="5" r="3" />
                                        <circle cx="6" cy="12" r="3" />
                                        <circle cx="18" cy="19" r="3" />
                                        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                                        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                                    </svg>
                                </Pressable>
                                {/* Close */}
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

// === FADE IN VIEW - For content reveals ===
function FadeInView({ children, delay = 0, className = "" }: {
    children: React.ReactNode;
    delay?: number;
    className?: string;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                type: "spring",
                stiffness: 260,
                damping: 20,
                delay
            }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

// === SHIMMER EFFECT - For buttons (CSS-based for performance) ===
function ShimmerButton({
    children,
    onClick,
    className = "",
    variant = "light"
}: {
    children: React.ReactNode;
    onClick?: () => void;
    className?: string;
    variant?: "light" | "dark";
}) {
    return (
        <Pressable
            onClick={onClick}
            className={`relative overflow-hidden ${className}`}
            hapticStyle="medium"
        >
            {children}
            {/* CSS shimmer - no JS animation loop */}
            <div
                className="absolute inset-0 shimmer-effect"
                style={{
                    background: variant === "light"
                        ? 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)'
                        : 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%)'
                }}
            />
            <style>{`
                .shimmer-effect {
                    animation: shimmer 5s ease-in-out 1;
                    animation-delay: 1s;
                }
                @keyframes shimmer {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(200%); }
                }
            `}</style>
        </Pressable>
    );
}

// === CUSTOM SLIDER - For payment customization ===
function CustomSlider({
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

// === TYPE-BASED CONFIGURATION ===
const getConfigForType = (type: RequestType): RequestConfig => {
    switch (type) {
        case "freelancer":
            return {
                name: "Judy Lawson",
                amount: 3404,
                marketRate: 5500,
                title: "Landing Page Design",
                description: "Landing Page Design and brand identity curation with color palette generation and synthesizing...",
                avatar: "https://res.cloudinary.com/subframe/image/upload/v1711417512/shared/m0kfajqpwkfief00it4v.jpg"
            };
        case "informal":
            return {
                name: "Michael Johnson",
                amount: 180,
                marketRate: 240,
                title: "Plumbing Repair",
                description: "Fixed leaking pipe under kitchen sink, replaced worn gaskets and tightened connections.",
                avatar: "https://res.cloudinary.com/subframe/image/upload/v1711417512/shared/m0kfajqpwkfief00it4v.jpg",
                serviceType: "Plumbing",
                hoursWorked: 3,
                ratePerHour: 60
            };
        case "casual":
            return {
                name: "Sarah",
                amount: 45,
                marketRate: 60, // Original bill split before tip adjustment
                title: "Dinner Split",
                description: "Your share of dinner at Nobu last Friday",
                avatar: "https://res.cloudinary.com/subframe/image/upload/v1711417512/shared/m0kfajqpwkfief00it4v.jpg",
                reason: "dinner"
            };
        case "photography":
            return {
                name: "Joy Allure",
                amount: 4400,
                marketRate: 5500,
                title: "Wedding Photography Package",
                description: "Full-day wedding photography coverage for Sarah & Michael's special day including engagement session, second photographer, and edited gallery.",
                avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop&crop=face",
                serviceType: "Wedding Photography"
            };
        case "developer":
            return {
                name: "Marcus Chen",
                amount: 8500,
                marketRate: 12000,
                title: "E-Commerce Platform Development",
                description: "Full-stack development of a custom e-commerce platform with payment integration, inventory management, and mobile-responsive design.",
                avatar: "https://res.cloudinary.com/subframe/image/upload/v1711417513/shared/kwut7rhuyivweg8tmyzl.jpg",
                serviceType: "Software Development"
            };
        case "chef":
            return {
                name: "Isabella Rodriguez",
                amount: 750,
                marketRate: 950,
                title: "Private Dinner Party (8 Guests)",
                description: "Five-course tasting menu with wine pairings for your anniversary celebration. Includes grocery shopping, preparation, service, and kitchen cleanup.",
                avatar: "https://res.cloudinary.com/subframe/image/upload/v1711417507/shared/fychrij7dzl8wgq2zjq9.jpg",
                serviceType: "Private Chef Services"
            };
        default:
            return {
                name: "Unknown",
                amount: 0,
                title: "Request",
                description: ""
            };
    }
};

// View flow configuration per type
const getViewsForType = (type: RequestType) => {
    switch (type) {
        case "freelancer":
            return [
                { id: 0, name: "overview", dot: 0 },
                { id: 1, name: "breakdown", dot: 1 },
                { id: 2, name: "research", dot: 2 },
                { id: 3, name: "deliverables", dot: 3 },
                { id: 4, name: "negotiate", dot: 4 },
                { id: 5, name: "signature", dot: 5 },
                { id: 6, name: "payment", dot: 5 },
            ];
        case "informal":
            return [
                { id: 0, name: "overview", dot: 0 },
                { id: 1, name: "breakdown", dot: 1 },
                { id: 2, name: "signature", dot: 2 },
                { id: 3, name: "payment", dot: 2 },
            ];
        case "casual":
            return [
                { id: 0, name: "overview", dot: 0 },
                { id: 1, name: "payment", dot: 1 },
            ];
        case "photography":
            return [
                { id: 0, name: "overview", dot: 0 },
                { id: 1, name: "breakdown", dot: 1 },
                { id: 2, name: "research", dot: 2 },
                { id: 3, name: "deliverables", dot: 3 },
                { id: 4, name: "signature", dot: 4 },
                { id: 5, name: "payment", dot: 4 },
            ];
        case "developer":
            return [
                { id: 0, name: "overview", dot: 0 },
                { id: 1, name: "breakdown", dot: 1 },
                { id: 2, name: "research", dot: 2 },
                { id: 3, name: "deliverables", dot: 3 },
                { id: 4, name: "negotiate", dot: 4 },
                { id: 5, name: "signature", dot: 5 },
                { id: 6, name: "payment", dot: 5 },
            ];
        case "chef":
            return [
                { id: 0, name: "overview", dot: 0 },
                { id: 1, name: "breakdown", dot: 1 },
                { id: 2, name: "deliverables", dot: 2 },
                { id: 3, name: "signature", dot: 3 },
                { id: 4, name: "payment", dot: 3 },
            ];
        default:
            return [{ id: 0, name: "overview", dot: 0 }];
    }
};

// Inner action button config for each view - guides the conversation
const getViewActionsForType = (type: RequestType): Record<number, { label: string; icon: string; nextView?: number } | null> => {
    switch (type) {
        case "freelancer":
            return {
                0: { label: "Full Breakdown", icon: "breakdown", nextView: 1 },
                1: { label: "How This Compares", icon: "compare", nextView: 2 },
                2: { label: "What This Gets You", icon: "deliverables", nextView: 3 },
                3: { label: "Customize This Quote", icon: "adjust", nextView: 4 },
                4: { label: "Review Agreement", icon: "contract", nextView: 5 },
                5: null,
                6: null,
            };
        case "informal":
            return {
                0: { label: "See Breakdown", icon: "breakdown", nextView: 1 },
                1: { label: "Sign & Pay", icon: "contract", nextView: 2 },
                2: null,
                3: null,
            };
        case "casual":
            return {
                0: null,
                1: null,
            };
        case "photography":
            return {
                0: { label: "See Package Details", icon: "breakdown", nextView: 1 },
                1: { label: "How This Compares", icon: "compare", nextView: 2 },
                2: { label: "What's Included", icon: "deliverables", nextView: 3 },
                3: { label: "Review Agreement", icon: "contract", nextView: 4 },
                4: null,
                5: null,
            };
        case "developer":
            return {
                0: { label: "Technical Breakdown", icon: "breakdown", nextView: 1 },
                1: { label: "How This Compares", icon: "compare", nextView: 2 },
                2: { label: "What You'll Get", icon: "deliverables", nextView: 3 },
                3: { label: "Adjust Scope", icon: "adjust", nextView: 4 },
                4: { label: "Review Agreement", icon: "contract", nextView: 5 },
                5: null,
                6: null,
            };
        case "chef":
            return {
                0: { label: "Menu & Pricing", icon: "breakdown", nextView: 1 },
                1: { label: "What's Included", icon: "deliverables", nextView: 2 },
                2: { label: "Review Agreement", icon: "contract", nextView: 3 },
                3: null,
                4: null,
            };
        default:
            return { 0: null };
    }
};

function ClientRequestView() {
    const navigate = useNavigate();
    const { type } = useParams<{ type: string }>();
    const location = useLocation();

    const requestType = (type as RequestType) || "freelancer";
    const config = location.state?.config || getConfigForType(requestType);
    const previewMode = location.state?.previewMode || false;
    const quoteData = location.state?.quoteData;
    const VIEWS = getViewsForType(requestType);
    const VIEW_ACTIONS = getViewActionsForType(requestType);

    const [currentView, setCurrentView] = useState(0);
    const [direction, setDirection] = useState(0);
    const [hasEntered, setHasEntered] = useState(false);
    const [edgeHit, setEdgeHit] = useState<'left' | 'right' | null>(null);
    const [showAgreementSheet, setShowAgreementSheet] = useState(false);
    const bgX = useMotionValue(0);

    // Card entrance animation
    useEffect(() => {
        const timer = setTimeout(() => setHasEntered(true), 100);
        return () => clearTimeout(timer);
    }, []);

    const swipeConfidenceThreshold = 5000;
    const swipePower = (offset: number, velocity: number) => Math.abs(offset) * velocity;

    const goToView = (viewIndex: number) => {
        haptic.light();
        setDirection(viewIndex > currentView ? 1 : -1);
        setCurrentView(viewIndex);
    };

    const paginate = (newDirection: number) => {
        const newIndex = currentView + newDirection;
        if (newIndex >= 0 && newIndex < VIEWS.length) {
            setDirection(newDirection);
            setCurrentView(newIndex);
        } else {
            // Edge feedback - rubber band effect
            setEdgeHit(newDirection < 0 ? 'left' : 'right');
            haptic.medium();
            setTimeout(() => setEdgeHit(null), 300);
        }
    };

    const handleDragEnd = (_: any, { offset, velocity }: PanInfo) => {
        const swipe = swipePower(offset.x, velocity.x);
        if (swipe < -swipeConfidenceThreshold) paginate(1);
        else if (swipe > swipeConfidenceThreshold) paginate(-1);
    };

    // Parallax effect for background
    const handleDrag = (_: any, info: PanInfo) => {
        bgX.set(info.offset.x * -0.1); // Subtle opposite movement
    };

    const variants = {
        enter: (dir: number) => ({ x: dir > 0 ? 300 : -300, opacity: 0 }),
        center: { x: 0, opacity: 1 },
        exit: (dir: number) => ({ x: dir < 0 ? 300 : -300, opacity: 0 })
    };

    // Current action button config
    const currentAction = VIEW_ACTIONS[currentView];

    // Get unique dots count
    const uniqueDots = [...new Set(VIEWS.map(v => v.dot))].length;

    return (
        <div className="fixed inset-0 flex flex-col bg-black overflow-hidden">
            {/* Background with parallax */}
            <motion.div
                className="absolute inset-0 bg-[url('https://res.cloudinary.com/subframe/image/upload/v1764784448/uploads/13740/kljmhfsyieukutjv5tik.svg')] bg-cover bg-center opacity-60"
                style={{ x: bgX }}
            />

            {/* Header */}
            <div className="relative z-10 flex items-center justify-center py-4" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 16px)' }}>
                <img className="w-32" src="https://res.cloudinary.com/subframe/image/upload/v1764681840/uploads/13740/v2zalsmo9u7uvxi24kwz.svg" alt="NatePay" />
            </div>

            {/* Card Area - fills available space */}
            <div className="relative z-10 flex-1 flex flex-col justify-center px-2 py-2">
                {/* Edge feedback indicators */}
                <AnimatePresence>
                    {edgeHit === 'left' && (
                        <motion.div
                            className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-brand-primary/30 to-transparent z-20 pointer-events-none"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                        />
                    )}
                    {edgeHit === 'right' && (
                        <motion.div
                            className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-brand-primary/30 to-transparent z-20 pointer-events-none"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                        />
                    )}
                </AnimatePresence>

                <motion.div
                    className="w-full max-w-[calc(100%-16px)] mx-auto"
                    initial={{ opacity: 0, y: 60, scale: 0.97 }}
                    animate={{
                        opacity: hasEntered ? 1 : 0,
                        y: hasEntered ? 0 : 60,
                        scale: hasEntered ? 1 : 0.97
                    }}
                    transition={{
                        type: "spring",
                        stiffness: 200,
                        damping: 25,
                        delay: 0.1
                    }}
                >
                    {/* Purple Border Wrapper - STATIC */}
                    <div className="rounded-[32px] bg-brand-primary p-1.5 bg-[url('https://res.cloudinary.com/subframe/image/upload/v1764784448/uploads/13740/kljmhfsyieukutjv5tik.svg')] bg-cover">
                        {/* Black Card - STATIC container */}
                        <div
                            className="rounded-[28px] bg-black bg-[url('https://res.cloudinary.com/subframe/image/upload/v1764785852/uploads/13740/emk7zb9kmedgaibpugkb.png')] bg-cover bg-top"
                            style={{ boxShadow: '0 25px 80px -10px rgba(0, 0, 0, 0.8), 0 15px 40px -5px rgba(0, 0, 0, 0.6)', overflow: 'hidden' }}
                        >

                            {/* Swipeable Content Area - ONLY THIS SWIPES */}
                            <motion.div
                                style={{ overflow: 'hidden', position: 'relative' }}
                                animate={{ height: VIEWS[currentView]?.name === 'payment' ? 500 : 440 }}
                                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            >
                                <AnimatePresence initial={false} custom={direction} mode="popLayout">
                                    <motion.div
                                        key={currentView}
                                        custom={direction}
                                        variants={variants}
                                        initial="enter"
                                        animate="center"
                                        exit="exit"
                                        transition={{
                                            x: { type: "spring", stiffness: 400, damping: 35 },
                                            opacity: { duration: 0.15 }
                                        }}
                                        drag="x"
                                        dragConstraints={{ left: 0, right: 0 }}
                                        dragElastic={0.5}
                                        onDrag={handleDrag}
                                        onDragEnd={(e, info) => {
                                            handleDragEnd(e, info);
                                            bgX.set(0); // Reset background position
                                        }}
                                        className="h-full"
                                    >
                                        {/* OverviewView doesn't use ViewWithHeader so needs ScrollableView */}
                                        {VIEWS[currentView]?.name === 'overview' && <ScrollableView><OverviewView config={config} type={requestType} /></ScrollableView>}
                                        {VIEWS[currentView]?.name === 'breakdown' && <BreakdownView config={config} type={requestType} />}
                                        {VIEWS[currentView]?.name === 'research' && <ResearchView config={config} />}
                                        {VIEWS[currentView]?.name === 'deliverables' && <DeliverablesView type={requestType} />}
                                        {VIEWS[currentView]?.name === 'negotiate' && <NegotiateView config={config} />}
                                        {VIEWS[currentView]?.name === 'signature' && <SignatureView config={config} onSigned={() => { setDirection(1); setCurrentView(currentView + 1); }} onShowAgreement={() => setShowAgreementSheet(true)} />}
                                        {VIEWS[currentView]?.name === 'payment' && <PaymentView config={config} />}
                                    </motion.div>
                                </AnimatePresence>
                            </motion.div>

                            {/* Inner Action Button - Dynamic per view */}
                            {currentAction && (
                                <motion.div
                                    className="px-5 pb-3"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.15, type: "spring", stiffness: 300, damping: 25 }}
                                >
                                    <Pressable
                                        onClick={() => currentAction.nextView !== undefined && goToView(currentAction.nextView)}
                                        className="flex items-center justify-between w-full rounded-2xl bg-white/10 px-5 py-3.5"
                                        hapticStyle="light"
                                    >
                                        <div className="flex items-center gap-3">
                                            <ActionIcon type={currentAction.icon} />
                                            <span className="text-[16px] text-white">{currentAction.label}</span>
                                        </div>
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
                                            <path d="M9 18l6-6-6-6" />
                                        </svg>
                                    </Pressable>
                                </motion.div>
                            )}

                            {/* Pagination Dots - Animated */}
                            <div className="flex items-center justify-center gap-2 py-4">
                                {Array.from({ length: uniqueDots }).map((_, i) => {
                                    const isActive = VIEWS[currentView]?.dot === i;
                                    return (
                                        <motion.button
                                            key={i}
                                            onClick={() => {
                                                haptic.light();
                                                const targetView = VIEWS.find(v => v.dot === i);
                                                if (targetView) goToView(targetView.id);
                                            }}
                                            className="rounded-full bg-white"
                                            initial={false}
                                            animate={{
                                                width: isActive ? 20 : 8,
                                                height: 8,
                                                opacity: isActive ? 1 : 0.3,
                                            }}
                                            transition={{ type: "spring", stiffness: 300, damping: 25 }}
                                        />
                                    );
                                })}
                            </div>
                        </div>

                        {/* Bottom Action - Make Payment (hides on payment view and preview mode) */}
                        <AnimatePresence>
                            {!previewMode && VIEWS[currentView]?.name !== 'payment' && (
                                <motion.div
                                    initial={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                >
                                    <ShimmerButton
                                        className="w-full py-5 flex items-center justify-center gap-2"
                                        variant="dark"
                                        onClick={() => goToView(VIEWS.length - 1)}
                                    >
                                        <span className="text-[20px] font-normal text-white">Make Payment</span>
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
                                            <path d="M5 12h14M12 5l7 7-7 7" />
                                        </svg>
                                    </ShimmerButton>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </motion.div>
            </div>

            {/* Bottom Nav - or Preview Mode Actions */}
            {previewMode ? (
                <div className="relative z-10 flex-none bg-white border-t border-neutral-200 px-5 pt-4" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 16px)' }}>
                    <div className="flex gap-3">
                        <button
                            onClick={() => {
                                haptic.light();
                                navigate('/freelancer-edit', { state: { quoteData } });
                            }}
                            className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-neutral-100 text-neutral-700"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                            </svg>
                            <span className="text-[17px] font-medium">Edit</span>
                        </button>
                        <button
                            onClick={() => {
                                haptic.medium();
                                navigate('/send-success', { state: { quoteData } });
                            }}
                            className="flex-[2] flex items-center justify-center gap-2 py-4 rounded-2xl bg-brand-primary text-white"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="22" y1="2" x2="11" y2="13" />
                                <polygon points="22 2 15 22 11 13 2 9 22 2" />
                            </svg>
                            <span className="text-[17px] font-medium">Confirm & Send</span>
                        </button>
                    </div>
                </div>
            ) : (
                <div className="relative z-10 flex-none bg-white border-t border-neutral-200" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
                    <div className="flex h-14 items-center justify-around px-6">
                        {[
                            { icon: "https://res.cloudinary.com/subframe/image/upload/v1764743847/uploads/13740/d6h03aomkmjwmro7inx5.svg", path: "/dashboard" },
                            { icon: "https://res.cloudinary.com/subframe/image/upload/v1764743857/uploads/13740/dmh1zukzr8rhtolisas5.svg", path: "/request", active: true },
                            { icon: "https://res.cloudinary.com/subframe/image/upload/v1764743871/uploads/13740/dctonyjbmdts5k0nzh9e.svg", path: "/new-request" },
                            { icon: "https://res.cloudinary.com/subframe/image/upload/v1764743885/uploads/13740/aaf5cn9hkrgfb5qlfeet.svg", path: "/home" },
                            { icon: "https://res.cloudinary.com/subframe/image/upload/v1764743900/uploads/13740/a0jdohasjhc5ctzlyjg8.svg", path: "/profile" },
                        ].map((item, i) => (
                            <button key={i} onClick={() => navigate(item.path)} className={`p-2 min-w-[48px] min-h-[48px] rounded-xl ${item.active ? 'bg-brand-50' : ''}`}>
                                <img src={item.icon} className={`h-6 w-6 ${item.active ? '' : 'opacity-40'}`} alt="" />
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Agreement Preview Sheet - Rendered at root level */}
            <AgreementPreviewSheet
                isOpen={showAgreementSheet}
                onClose={() => setShowAgreementSheet(false)}
                config={{
                    clientName: config.name,
                    serviceTitle: config.title,
                    amount: config.amount
                }}
            />
        </div>
    );
}

// === ACTION ICON COMPONENT ===

function ActionIcon({ type }: { type: string }) {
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

function ScrollableView({ children }: { children: React.ReactNode }) {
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
function ViewWithHeader({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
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

// === VIEW COMPONENTS ===

function OverviewView({ config, type }: { config: RequestConfig; type: RequestType }) {
    const [showSaveBadge, setShowSaveBadge] = useState(false);
    const [countdownComplete, setCountdownComplete] = useState(false);

    const savePercent = config.marketRate
        ? Math.round((1 - config.amount / config.marketRate) * 100)
        : null;

    // Calculate starting price: start from market rate (anchor price) and count DOWN to final price
    const startPrice = config.marketRate || config.amount;

    const handleCountdownComplete = () => {
        setCountdownComplete(true);
        // Delay the save badge reveal after countdown finishes
        setTimeout(() => {
            setShowSaveBadge(true);
            haptic.light();
        }, 200);
    };

    return (
        <div className="flex flex-col h-full">
            {/* Header - sleek fade with blur */}
            <motion.div
                className="flex items-center justify-between px-6 pt-5 pb-4"
                initial={{ opacity: 0, filter: 'blur(10px)' }}
                animate={{ opacity: 1, filter: 'blur(0px)' }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
                <motion.img
                    className="w-20"
                    src="https://res.cloudinary.com/subframe/image/upload/v1764786808/uploads/13740/ri7lgvsqgulvcdhhkdhi.svg"
                    alt=""
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2, duration: 0.4 }}
                />
                <motion.div
                    className="h-11 w-11 rounded-full border-2 border-white/20 overflow-hidden"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.3, type: "spring", stiffness: 300, damping: 25 }}
                >
                    <img className="w-full h-full object-cover" src={config.avatar || "https://res.cloudinary.com/subframe/image/upload/v1711417512/shared/m0kfajqpwkfief00it4v.jpg"} alt="" />
                </motion.div>
            </motion.div>

            {/* Price Section - The hero moment */}
            <div className="flex items-end justify-between px-6 py-2">
                <div className="flex flex-col gap-0.5">
                    {/* Name with sleek reveal */}
                    <motion.span
                        className="text-[20px] text-white/80"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15, duration: 0.4 }}
                    >
                        {config.name}
                    </motion.span>

                    {/* Main Price - Countdown from above anchor to final */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.25, type: "spring", stiffness: 200, damping: 20 }}
                    >
                        <CountdownPrice
                            startValue={startPrice}
                            endValue={config.amount}
                            prefix="$"
                            className="text-[52px] font-light text-white leading-none tracking-tight"
                            onComplete={handleCountdownComplete}
                        />
                    </motion.div>

                    {/* Market rate (strikethrough) - BELOW the main price */}
                    <motion.div
                        className="flex items-center gap-2 mt-1"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: countdownComplete ? 1 : 0, x: 0 }}
                        transition={{ delay: 0.1, duration: 0.3 }}
                    >
                        <span className="text-[16px] text-white/40 line-through">
                            ${config.marketRate?.toLocaleString()}
                        </span>
                        <span className="text-[12px] text-white/30 uppercase tracking-wide">market rate</span>
                    </motion.div>

                </div>

                {/* Savings Badge - Reveals AFTER countdown with elegant animation */}
                <AnimatePresence>
                    {savePercent && savePercent > 0 && showSaveBadge && (
                        <motion.div
                            className="flex items-center gap-1 rounded-full border border-warning-400/40 bg-warning-400/10 px-3 py-1.5"
                            initial={{ scale: 0, opacity: 0, x: 20 }}
                            animate={{ scale: 1, opacity: 1, x: 0 }}
                            exit={{ scale: 0, opacity: 0 }}
                            transition={{ type: "spring", stiffness: 400, damping: 15 }}
                        >
                            <motion.div
                                className="flex items-center gap-1"
                                animate={{ scale: [1, 1.05, 1] }}
                                transition={{ delay: 0.2, duration: 0.4, repeat: 1 }}
                            >
                                <span className="text-[15px] font-bold text-warning-400">{savePercent}%</span>
                                <span className="text-[13px] text-warning-400/80">saved</span>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Description - pushed to bottom with elegant reveal */}
            <div className="flex-1" />
            <motion.div
                className="px-6 py-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
                <motion.span
                    className="text-[18px] text-white block mb-1"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                >
                    {config.title}
                </motion.span>
                <motion.span
                    className="text-[15px] text-white/50 leading-relaxed block"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.7 }}
                >
                    {config.description}
                </motion.span>

                {/* Audio Player - For informal and casual types */}
                {(type === "informal" || type === "casual") && (
                    <motion.div
                        className="mt-4"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.8, duration: 0.4 }}
                    >
                        <AudioPlayer
                            avatarUrl={config.avatar || "https://res.cloudinary.com/subframe/image/upload/v1711417512/shared/m0kfajqpwkfief00it4v.jpg"}
                            label={type === "informal" ? "Message from Provider" : "Personal Note"}
                            sublabel={type === "informal" ? "About this work" : "Why this matters"}
                            demoDuration={20}
                        />
                    </motion.div>
                )}
            </motion.div>
        </div>
    );
}

function BreakdownView({ config, type }: { config: RequestConfig; type: RequestType }) {
    const [descExpanded, setDescExpanded] = useState(false);
    const [expandedItem, setExpandedItem] = useState<string | null>(null);

    // Different cost items based on type
    const getCostItems = () => {
        if (type === "informal") {
            return [
                {
                    id: 'labor',
                    label: 'Labor',
                    amount: (config.hoursWorked || 0) * (config.ratePerHour || 0),
                    hours: config.hoursWorked,
                    rate: config.ratePerHour,
                    marketRate: 80,
                    includes: ['Service call', 'Diagnosis', 'Repair work', 'Testing', 'Cleanup'],
                },
                {
                    id: 'materials',
                    label: 'Materials',
                    amount: 0,
                    detail: 'No materials needed',
                },
            ];
        }
        if (type === "photography") {
            return [
                {
                    id: 'wedding_coverage',
                    label: 'Wedding Day Coverage',
                    amount: 2800,
                    hours: 10,
                    rate: 280,
                    marketRate: 350,
                    includes: ['Full-day coverage (10 hours)', 'Lead photographer', 'Second photographer', 'All candid & posed shots', 'Ceremony & reception'],
                },
                {
                    id: 'engagement',
                    label: 'Engagement Session',
                    amount: 600,
                    hours: 2,
                    rate: 300,
                    marketRate: 400,
                    includes: ['2-hour session', 'Location of choice', '50+ edited photos', 'Online gallery', 'Print release'],
                },
                {
                    id: 'editing',
                    label: 'Editing & Delivery',
                    amount: 800,
                    detail: 'Professional retouching',
                    includes: ['400+ edited photos', 'Color correction', 'Highlight reel', 'Private gallery', '3-week delivery'],
                },
                {
                    id: 'travel',
                    label: 'Travel & Setup',
                    amount: 200,
                    detail: 'Flat fee',
                },
            ];
        }
        if (type === "developer") {
            return [
                {
                    id: 'frontend',
                    label: 'Frontend Development',
                    amount: 3200,
                    hours: 40,
                    rate: 80,
                    marketRate: 120,
                    includes: ['React/Next.js setup', 'Responsive design', 'Product catalog UI', 'Shopping cart interface', 'Checkout flow'],
                },
                {
                    id: 'backend',
                    label: 'Backend & API',
                    amount: 2800,
                    hours: 35,
                    rate: 80,
                    marketRate: 125,
                    includes: ['Node.js/Express API', 'Database design', 'User authentication', 'Order management', 'Inventory system'],
                },
                {
                    id: 'payments',
                    label: 'Payment Integration',
                    amount: 1600,
                    hours: 16,
                    rate: 100,
                    marketRate: 150,
                    includes: ['Stripe integration', 'Secure checkout', 'Payment webhooks', 'Refund handling', 'Receipt generation'],
                },
                {
                    id: 'deployment',
                    label: 'Deployment & DevOps',
                    amount: 600,
                    hours: 8,
                    rate: 75,
                    marketRate: 100,
                    includes: ['Cloud hosting setup', 'CI/CD pipeline', 'SSL certificates', 'Domain configuration'],
                },
                {
                    id: 'testing',
                    label: 'Testing & QA',
                    amount: 300,
                    detail: 'Included',
                },
            ];
        }
        if (type === "chef") {
            return [
                {
                    id: 'menu_planning',
                    label: 'Menu Planning & Consultation',
                    amount: 100,
                    hours: 1,
                    rate: 100,
                    marketRate: 150,
                    includes: ['Menu customization', 'Dietary accommodations', 'Wine pairing suggestions', 'Guest preference review'],
                },
                {
                    id: 'groceries',
                    label: 'Grocery Shopping',
                    amount: 200,
                    detail: 'Premium ingredients',
                    includes: ['Farmers market sourcing', 'Specialty ingredients', 'Fresh produce', 'Premium proteins'],
                },
                {
                    id: 'preparation',
                    label: 'Meal Preparation',
                    amount: 300,
                    hours: 4,
                    rate: 75,
                    marketRate: 100,
                    includes: ['5-course tasting menu', 'Appetizer & amuse-bouche', 'Soup or salad course', 'Main entrée', 'Dessert course'],
                },
                {
                    id: 'service',
                    label: 'Table Service',
                    amount: 100,
                    hours: 2,
                    rate: 50,
                    marketRate: 75,
                    includes: ['Plating & presentation', 'Course pacing', 'Wine service', 'Dietary explanations'],
                },
                {
                    id: 'cleanup',
                    label: 'Kitchen Cleanup',
                    amount: 50,
                    detail: 'Included',
                },
            ];
        }
        return [
            {
                id: 'landing',
                label: 'Landing Page',
                amount: 1400,
                hours: 20,
                rate: 70,
                marketRate: 95,
                includes: ['Responsive design', 'Mobile optimization', 'Hero section', 'Features section', '2 revision rounds'],
            },
            {
                id: 'branding',
                label: 'Branding',
                amount: 1560,
                hours: 24,
                rate: 65,
                marketRate: 85,
                includes: ['Logo design', 'Color palette', 'Typography system', 'Brand guidelines doc', 'Asset exports'],
            },
            {
                id: 'tax',
                label: 'Tax',
                amount: 394,
                detail: '13% VAT',
            },
            {
                id: 'transport',
                label: 'Transportation',
                amount: 50,
                detail: 'Flat fee',
            },
        ];
    };

    const costItems = getCostItems();

    return (
        <ViewWithHeader title="Full Breakdown" subtitle="Cost breakdown for this project">
            {/* Expandable Description Box */}
            <Pressable
                onClick={() => { setDescExpanded(!descExpanded); }}
                className="rounded-xl bg-white/10 px-4 py-3 mb-4 w-full text-left"
                hapticStyle="light"
            >
                <div className="flex items-start justify-between gap-2">
                    <motion.span
                        className="text-[14px] text-white/60 leading-relaxed"
                        animate={{ height: 'auto' }}
                    >
                        {descExpanded ? config.description : config.description.slice(0, 80) + '...'}
                    </motion.span>
                    <motion.div
                        animate={{ rotate: descExpanded ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                        className="flex-shrink-0 mt-0.5"
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2">
                            <path d="M6 9l6 6 6-6" />
                        </svg>
                    </motion.div>
                </div>
            </Pressable>

            {/* Cost Items */}
            <div className="rounded-xl border border-white/10 overflow-hidden">
                {/* Total Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/5">
                    <span className="text-[16px] text-white">Total</span>
                    <span className="text-[24px] font-light text-white">${config.amount.toLocaleString()}</span>
                </div>

                {/* Interactive Cost Items */}
                {costItems.map((item, index) => (
                    <ExpandableCostItem
                        key={item.id}
                        item={item}
                        isExpanded={expandedItem === item.id}
                        onToggle={() => {
                            haptic.light();
                            setExpandedItem(expandedItem === item.id ? null : item.id);
                        }}
                        isLast={index === costItems.length - 1}
                    />
                ))}
            </div>
        </ViewWithHeader>
    );
}

function ExpandableCostItem({
    item,
    isExpanded,
    onToggle,
    isLast
}: {
    item: {
        id: string;
        label: string;
        amount: number;
        hours?: number;
        rate?: number;
        marketRate?: number;
        includes?: string[];
        detail?: string;
    };
    isExpanded: boolean;
    onToggle: () => void;
    isLast: boolean;
}) {
    const hasDetails = item.hours && item.rate;
    const savings = item.marketRate ? ((item.marketRate - (item.rate || 0)) / item.marketRate * 100).toFixed(0) : null;

    return (
        <div className={`${!isLast ? 'border-b border-white/10' : ''}`}>
            <button
                onClick={hasDetails ? onToggle : undefined}
                className={`w-full flex items-center justify-between px-4 py-3 ${hasDetails ? 'cursor-pointer active:bg-white/5' : ''}`}
            >
                <div className="flex flex-col items-start">
                    <span className="text-[15px] text-white">{item.label}</span>
                    <span className="text-[13px] text-white/40">
                        {item.hours ? `${item.hours} hours at $${item.rate}/hr` : item.detail}
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-[18px] text-white">${item.amount.toLocaleString()}</span>
                    {hasDetails && (
                        <motion.div
                            animate={{ rotate: isExpanded ? 180 : 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2">
                                <path d="M6 9l6 6 6-6" />
                            </svg>
                        </motion.div>
                    )}
                </div>
            </button>

            {/* Expanded Details */}
            <AnimatePresence>
                {isExpanded && hasDetails && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        className="overflow-hidden"
                    >
                        <div className="px-4 pb-3 pt-1 bg-white/5">
                            {/* Rate Comparison */}
                            {item.marketRate && (
                                <div className="flex items-center justify-between mb-3 p-2 rounded-lg bg-success-500/10">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-success-400" />
                                        <span className="text-[12px] text-white/60">Your rate</span>
                                        <span className="text-[13px] text-white font-medium">${item.rate}/hr</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[12px] text-white/40">Market avg</span>
                                        <span className="text-[13px] text-white/40 line-through">${item.marketRate}/hr</span>
                                        <span className="text-[11px] text-success-400 font-medium">{savings}% less</span>
                                    </div>
                                </div>
                            )}

                            {/* What's Included */}
                            {item.includes && (
                                <div className="space-y-1.5">
                                    <span className="text-[11px] text-white/40 uppercase tracking-wide">Includes</span>
                                    {item.includes.map((inc, i) => (
                                        <div key={i} className="flex items-center gap-2">
                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5">
                                                <path d="M20 6L9 17l-5-5" />
                                            </svg>
                                            <span className="text-[13px] text-white/70">{inc}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function ResearchView({ config }: { config: RequestConfig }) {
    const [openAccordion, setOpenAccordion] = useState<string | null>(null);

    const savePercent = config.marketRate
        ? Math.round((1 - config.amount / config.marketRate) * 100)
        : 0;

    return (
        <ViewWithHeader title="Market Intelligence" subtitle="How your quote compares to the market">

            {/* Price Comparison Header */}
            <div className="flex items-center justify-between mb-3">
                <div className="flex flex-col">
                    <span className="text-[13px] text-white/50">Your Price</span>
                    <span className="text-[28px] font-light text-white">${config.amount.toLocaleString()}</span>
                </div>
                <div className="flex flex-col items-end">
                    <span className="text-[13px] text-white/50">Market Avg</span>
                    <span className="text-[20px] text-white/60 line-through">${config.marketRate?.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-1 rounded-full bg-success-500/20 px-3 py-1.5">
                    <span className="text-[14px] font-medium text-success-400">{savePercent}% below</span>
                </div>
            </div>

            {/* Price Range Indicator */}
            <div className="rounded-xl bg-white/5 p-4 mb-4">
                <div className="flex justify-between text-[11px] text-white/40 mb-2">
                    <span>Budget</span>
                    <span>Market Avg</span>
                    <span>Premium</span>
                </div>

                {/* Range bar */}
                <div className="relative h-3 rounded-full bg-gradient-to-r from-success-500/40 via-warning-300/40 to-error-400/40 mb-2">
                    {/* Market average marker */}
                    <div className="absolute top-0 h-3 w-0.5 bg-white/60" style={{ left: '50%' }} />

                    {/* Your price indicator */}
                    <div
                        className="absolute -top-1 w-5 h-5 rounded-full bg-brand-primary border-2 border-white shadow-lg flex items-center justify-center"
                        style={{ left: `${Math.max(10, Math.min(90, 100 - savePercent))}%`, transform: 'translateX(-50%)' }}
                    >
                        <div className="w-2 h-2 rounded-full bg-white" />
                    </div>
                </div>

                {/* Your position callout */}
                <div className="flex items-center justify-center gap-2 py-2 rounded-lg bg-brand-primary/10">
                    <div className="w-3 h-3 rounded-full bg-brand-primary" />
                    <span className="text-[13px] text-white">Your quote is in the <span className="text-success-400 font-medium">lower {100 - savePercent}%</span> of market</span>
                </div>
            </div>

            {/* Accordions */}
            <Accordion
                title="Price Trend Research"
                subtitle="6-month market analysis"
                isOpen={openAccordion === 'trend'}
                onToggle={() => setOpenAccordion(openAccordion === 'trend' ? null : 'trend')}
            >
                <div className="flex flex-col gap-2">
                    <div className="flex justify-between">
                        <span className="text-[13px] text-white/60">Avg. {config.title}</span>
                        <span className="text-[13px] text-white">${Math.round(config.amount * 0.8).toLocaleString()} - ${Math.round(config.amount * 1.3).toLocaleString()}</span>
                    </div>
                    <div className="text-[12px] text-success-400 mt-1">Your price is competitive for the market</div>
                </div>
            </Accordion>

            <Accordion
                title="My Specialty & Edge"
                subtitle="Why I'm the right fit"
                isOpen={openAccordion === 'specialty'}
                onToggle={() => setOpenAccordion(openAccordion === 'specialty' ? null : 'specialty')}
            >
                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-brand-primary" />
                        <span className="text-[13px] text-white">8+ years experience</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-brand-primary" />
                        <span className="text-[13px] text-white">50+ projects delivered</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-brand-primary" />
                        <span className="text-[13px] text-white">5-star rated</span>
                    </div>
                </div>
            </Accordion>

            {/* Hear from Judy Audio */}
            <div className="mt-4">
                <AudioPlayer
                    avatarUrl="https://res.cloudinary.com/subframe/image/upload/v1711417507/shared/fychrij7dzl8wgq2zjq9.jpg"
                    label="Hear from Judy"
                    sublabel="Why she chose to work with me"
                />
            </div>
        </ViewWithHeader>
    );
}

function Accordion({
    title,
    subtitle,
    isOpen,
    onToggle,
    children
}: {
    title: string;
    subtitle: string;
    isOpen: boolean;
    onToggle: () => void;
    children: React.ReactNode;
}) {
    return (
        <div className="rounded-xl bg-white/10 mb-2 overflow-hidden">
            <button
                onClick={onToggle}
                className="w-full flex items-center justify-between px-4 py-3"
            >
                <div className="flex flex-col items-start">
                    <span className="text-[14px] text-white">{title}</span>
                    <span className="text-[11px] text-white/50">{subtitle}</span>
                </div>
                <div className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                        <path d="M6 9l6 6 6-6" />
                    </svg>
                </div>
            </button>
            <div
                className={`overflow-hidden transition-all duration-200 ${isOpen ? 'max-h-48 opacity-100' : 'max-h-0 opacity-0'}`}
            >
                <div className="px-4 pb-3 pt-1 border-t border-white/10">
                    {children}
                </div>
            </div>
        </div>
    );
}

function DeliverablesView({ type }: { type: RequestType }) {
    const [showAllIncluded, setShowAllIncluded] = useState(false);

    const getDeliverables = () => {
        if (type === "photography") {
            return {
                included: [
                    '400+ Professionally Edited Photos',
                    'Engagement Session (50+ photos)',
                    'Full Wedding Day Coverage (10 hrs)',
                    'Second Photographer',
                    'Private Online Gallery',
                    'High-Resolution Downloads',
                    'Print Release License',
                    'Highlight Slideshow',
                    '3-Week Delivery Guarantee',
                ],
                notIncluded: [
                    'Physical Prints & Albums',
                    'Videography Services',
                    'Extended Hours (available as add-on)',
                ],
                title: "What You'll Receive",
                subtitle: "Within 3 weeks of your wedding"
            };
        }
        if (type === "developer") {
            return {
                included: [
                    'Full E-Commerce Platform',
                    'Mobile-Responsive Design',
                    'Product Catalog & Search',
                    'Shopping Cart & Checkout',
                    'Stripe Payment Integration',
                    'User Authentication System',
                    'Admin Dashboard',
                    'Inventory Management',
                    'Order Tracking System',
                    'Email Notifications',
                    'SSL Security Certificate',
                    '30-Day Bug Fix Support',
                ],
                notIncluded: [
                    'Ongoing Maintenance',
                    'Product Photography',
                    'Content / Copywriting',
                    'Marketing & SEO Services',
                ],
                title: "What You'll Receive",
                subtitle: "Within 6-8 weeks of kickoff"
            };
        }
        if (type === "chef") {
            return {
                included: [
                    '5-Course Tasting Menu',
                    'Appetizer & Amuse-Bouche',
                    'Soup or Salad Course',
                    'Main Entree',
                    'Dessert Course',
                    'Wine Pairing Recommendations',
                    'Dietary Accommodations',
                    'Premium Ingredients',
                    'Full Table Service',
                    'Kitchen Cleanup',
                ],
                notIncluded: [
                    'Wine & Beverages',
                    'Tableware & Linens',
                    'Serving Staff (1 chef only)',
                ],
                title: "Your Evening Includes",
                subtitle: "For 8 guests, 4-hour experience"
            };
        }
        return {
            included: [
                'Responsive Landing Page Design',
                'Brand Identity Guidelines',
                'Logo Suite (Primary + Secondary)',
                'Color Palette Documentation',
                'Typography System',
                'Component Library',
                'Developer Handoff Files',
                '3 Rounds of Revisions',
            ],
            notIncluded: [
                'Development / Coding',
                'Copywriting',
                'Stock Photography',
            ],
            title: "What This Buys You",
            subtitle: "In 4 weeks you will have"
        };
    };

    const deliverables = getDeliverables();
    const displayedIncluded = showAllIncluded ? deliverables.included : deliverables.included.slice(0, 5);

    return (
        <ViewWithHeader title={deliverables.title} subtitle={deliverables.subtitle}>

            {/* Included Items */}
            <div className="mb-4">
                <span className="text-[12px] text-white/40 mb-2 block">Included</span>
                <motion.div
                    className="flex flex-col gap-2"
                    variants={staggerContainer}
                    initial="hidden"
                    animate="show"
                >
                    {displayedIncluded.map((item, i) => (
                        <motion.div key={i} variants={staggerItem} className="flex items-center gap-3">
                            <div className="w-5 h-5 rounded-full bg-success-500/20 flex items-center justify-center flex-shrink-0">
                                <motion.svg
                                    width="12"
                                    height="12"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#22c55e"
                                    strokeWidth="3"
                                >
                                    <motion.path
                                        d="M20 6L9 17l-5-5"
                                        initial={{ pathLength: 0 }}
                                        animate={{ pathLength: 1 }}
                                        transition={{ delay: 0.1 + i * 0.05, duration: 0.3 }}
                                    />
                                </motion.svg>
                            </div>
                            <span className="text-[14px] text-white">{item}</span>
                        </motion.div>
                    ))}
                </motion.div>
                {deliverables.included.length > 5 && (
                    <Pressable
                        onClick={() => setShowAllIncluded(!showAllIncluded)}
                        className="mt-2 text-[12px] text-white/60"
                    >
                        {showAllIncluded ? 'Show less' : `+${deliverables.included.length - 5} more included`}
                    </Pressable>
                )}
            </div>

            {/* Past Client Audio Testimonial - ABOVE Not Included */}
            <div className="mb-4">
                <AudioPlayer
                    avatarUrl="https://res.cloudinary.com/subframe/image/upload/v1711417512/shared/m0kfajqpwkfief00it4v.jpg"
                    label="Hear from a past client"
                    sublabel="30 sec audio testimonial"
                />
            </div>

            {/* Not Included Items */}
            <div>
                <span className="text-[12px] text-white/40 mb-2 block">Not Included</span>
                <div className="flex flex-col gap-2">
                    {deliverables.notIncluded.map((item, i) => (
                        <div key={i} className="flex items-center gap-3">
                            <div className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
                                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="3">
                                    <path d="M18 6L6 18M6 6l12 12" />
                                </svg>
                            </div>
                            <span className="text-[14px] text-white/50">{item}</span>
                        </div>
                    ))}
                </div>
            </div>
        </ViewWithHeader>
    );
}

function NegotiateView({ config }: { config: RequestConfig }) {
    const [activeTab, setActiveTab] = useState<'time' | 'scope' | 'payment'>('time');
    const [selections, setSelections] = useState({
        time: 'standard',
        scope: 'core',
        payment: 'split'
    });
    const [customPaymentAmount, setCustomPaymentAmount] = useState(Math.round(config.amount * 0.7));
    const sliderRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to slider when custom payment is selected
    useEffect(() => {
        if (activeTab === 'payment' && selections.payment === 'custom' && sliderRef.current) {
            setTimeout(() => {
                sliderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 150);
        }
    }, [activeTab, selections.payment]);

    const basePrice = config.amount;

    const options = {
        time: [
            { id: 'rush', label: 'Rush (2 Weeks)', desc: 'Priority scheduling, overtime', adjustment: Math.round(basePrice * 0.5) },
            { id: 'standard', label: 'Standard (4 weeks)', desc: 'Recommended', adjustment: 0 },
            { id: 'relaxed', label: 'Relaxed (6 weeks)', desc: 'Flexible scheduling', adjustment: -Math.round(basePrice * 0.15) },
        ],
        scope: [
            { id: 'full', label: 'Full Package', desc: 'Everything included', adjustment: Math.round(basePrice * 0.3) },
            { id: 'core', label: 'Core Package', desc: 'Essential items', adjustment: 0 },
            { id: 'basic', label: 'Basic', desc: 'Minimal scope', adjustment: -Math.round(basePrice * 0.2) },
        ],
        payment: [
            { id: 'full', label: 'Pay in Full', desc: 'Best value', adjustment: -Math.round(basePrice * 0.05) },
            { id: 'split', label: '50/50 Split', desc: 'Half now, half on delivery', adjustment: 0 },
            { id: 'custom', label: 'Custom Payment', desc: 'Choose specific amount', adjustment: Math.round(basePrice * 0.03) },
        ],
    };

    const totalAdjustment =
        (options.time.find(o => o.id === selections.time)?.adjustment || 0) +
        (options.scope.find(o => o.id === selections.scope)?.adjustment || 0) +
        (options.payment.find(o => o.id === selections.payment)?.adjustment || 0);

    const totalPrice = basePrice + totalAdjustment;

    const currentOptions = options[activeTab];
    const currentSelection = selections[activeTab];

    const handleSelect = (id: string) => {
        haptic.light();
        setSelections(prev => ({ ...prev, [activeTab]: id }));
    };

    const handleTabChange = (tab: 'time' | 'scope' | 'payment') => {
        haptic.light();
        setActiveTab(tab);
    };

    return (
        <ViewWithHeader title="Adjust to Fit Your Needs">
            {/* Animated Price Display */}
            <FadeInView className="flex items-center justify-center py-2 mb-3">
                <div className="flex flex-col items-center">
                    <span className="text-[11px] text-white/40 mb-1">Your Total</span>
                    <AnimatedNumber
                        value={totalPrice}
                        prefix="$"
                        className="text-[36px] font-light text-white"
                    />
                </div>
            </FadeInView>

            {/* Tabs */}
            <div className="flex rounded-xl bg-white/5 p-1 mb-4">
                {(['time', 'scope', 'payment'] as const).map((tab) => (
                    <Pressable
                        key={tab}
                        onClick={() => handleTabChange(tab)}
                        className={`flex-1 py-2 rounded-lg text-[13px] capitalize transition-colors ${activeTab === tab ? 'bg-white/15 text-white' : 'text-white/50'}`}
                        hapticStyle="none"
                    >
                        {tab}
                    </Pressable>
                ))}
            </div>

            {/* Question */}
            <motion.span
                key={activeTab}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-[15px] text-white/60 mb-3 block"
            >
                {activeTab === 'time' && 'When do you need this?'}
                {activeTab === 'scope' && 'What do you need?'}
                {activeTab === 'payment' && 'How would you like to pay?'}
            </motion.span>

            {/* Options with stagger */}
            <motion.div
                key={activeTab + '-options'}
                className="flex flex-col gap-2"
                variants={staggerContainer}
                initial="hidden"
                animate="show"
            >
                {currentOptions.map((option) => {
                    const isSelected = currentSelection === option.id;
                    const priceText = option.adjustment === 0
                        ? 'Included'
                        : option.adjustment > 0
                            ? `+$${option.adjustment.toLocaleString()}`
                            : `-$${Math.abs(option.adjustment).toLocaleString()}`;

                    return (
                        <motion.div key={option.id} variants={staggerItem}>
                            <Pressable
                                onClick={() => handleSelect(option.id)}
                                className={`flex items-center justify-between w-full rounded-xl px-4 py-3.5 text-left transition-all ${
                                    isSelected
                                        ? 'bg-white/15 border-2 border-warning-300'
                                        : 'bg-white/10 border-2 border-transparent'
                                }`}
                                hapticStyle="none"
                            >
                                <div className="flex flex-col">
                                    <span className="text-[15px] text-white">{option.label}</span>
                                    <span className="text-[12px] text-white/50">{option.desc}</span>
                                </div>
                                <span className={`text-[14px] ${
                                    option.adjustment > 0 ? 'text-error-400' :
                                    option.adjustment < 0 ? 'text-success-400' :
                                    'text-white/60'
                                }`}>
                                    {priceText}
                                </span>
                            </Pressable>
                        </motion.div>
                    );
                })}
            </motion.div>

            {/* Custom Payment Slider - Only show when custom payment is selected */}
            <AnimatePresence>
                {activeTab === 'payment' && selections.payment === 'custom' && (
                    <motion.div
                        ref={sliderRef}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        className="mt-4 overflow-hidden"
                    >
                        <div className="rounded-xl bg-white/5 p-4">
                            <div className="flex flex-col items-center mb-4">
                                <span className="text-[12px] text-white/40 mb-1">Pay now</span>
                                <AnimatedNumber
                                    value={customPaymentAmount}
                                    prefix="$"
                                    className="text-[28px] font-light text-white"
                                />
                                <span className="text-[11px] text-white/40 mt-1">
                                    Remaining: ${(basePrice - customPaymentAmount).toLocaleString()} on delivery
                                </span>
                            </div>
                            <CustomSlider
                                min={500}
                                max={basePrice}
                                value={customPaymentAmount}
                                onChange={setCustomPaymentAmount}
                            />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

        </ViewWithHeader>
    );
}

function SignatureView({ onSigned, config, onShowAgreement }: { onSigned: () => void; config: RequestConfig; onShowAgreement: () => void }) {
    const [signed, setSigned] = useState(false);
    const [signatureData, setSignatureData] = useState<string | null>(null);
    const [signatureMode, setSignatureMode] = useState<'draw' | 'type'>('draw');
    const [showSignaturePanel, setShowSignaturePanel] = useState(false);
    const [showTermsPanel, setShowTermsPanel] = useState(false);

    const handleSignatureComplete = (data: string, mode: 'draw' | 'type') => {
        setSignatureData(data);
        setSignatureMode(mode);
        setShowSignaturePanel(false);
    };

    const handleAgree = () => {
        if (!signatureData) return;
        haptic.medium();
        setSigned(true);
        setTimeout(() => haptic.light(), 300);
        setTimeout(() => haptic.light(), 500);
        setTimeout(() => {
            haptic.heavy();
            onSigned();
        }, 1800);
    };

    return (
        <>
            <ViewWithHeader title="Sign Agreement" subtitle="Review and sign to proceed">
                {signed ? (
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="rounded-xl border-2 border-success-500/50 bg-success-500/10 p-6 flex flex-col items-center"
                    >
                        <SuccessCheck size={56} />
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            className="flex flex-col items-center mt-3"
                        >
                            {signatureMode === 'type' && signatureData ? (
                                <span className="text-[20px] text-white italic font-serif">{signatureData}</span>
                            ) : (
                                <img className="w-24" src="https://res.cloudinary.com/subframe/image/upload/v1764786808/uploads/13740/ri7lgvsqgulvcdhhkdhi.svg" alt="" />
                            )}
                            <span className="text-[13px] text-success-400 mt-2">Agreement signed</span>
                            <span className="text-[11px] text-white/40 mt-1">Redirecting to payment...</span>
                        </motion.div>
                    </motion.div>
                ) : (
                    <>
                        {/* Service Agreement Card - Tappable to view */}
                        <Pressable
                            onClick={() => {
                                haptic.light();
                                onShowAgreement();
                            }}
                            className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 mb-4 w-full text-left"
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <path d="M14 2v6h6" />
                            </svg>
                            <div className="flex-1">
                                <span className="text-[14px] text-white block">Service Agreement</span>
                                <span className="text-[11px] text-white/40">Tap to review full agreement</span>
                            </div>
                            <div className="flex items-center gap-2">
                                {/* Download Button */}
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        haptic.light();
                                    }}
                                    className="w-8 h-8 rounded-lg bg-lime-500/20 flex items-center justify-center"
                                >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#84cc16" strokeWidth="2">
                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                        <polyline points="7 10 12 15 17 10" />
                                        <line x1="12" y1="15" x2="12" y2="3" />
                                    </svg>
                                </button>
                                {/* Share Button */}
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        haptic.light();
                                    }}
                                    className="w-8 h-8 rounded-lg bg-lime-500/20 flex items-center justify-center"
                                >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#84cc16" strokeWidth="2">
                                        <circle cx="18" cy="5" r="3" />
                                        <circle cx="6" cy="12" r="3" />
                                        <circle cx="18" cy="19" r="3" />
                                        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                                        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                                    </svg>
                                </button>
                            </div>
                        </Pressable>

                        {/* Signature Trigger Card */}
                        <Pressable
                            onClick={() => {
                                haptic.light();
                                setShowSignaturePanel(true);
                            }}
                            className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 mb-4 w-full text-left"
                        >
                            {signatureData ? (
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2">
                                    <path d="M20 6L9 17l-5-5" />
                                </svg>
                            ) : (
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                                    <path d="M3 17c3.5-3.5 5.5-1.5 8 1s4.5 4.5 8 1" />
                                    <path d="M15 3l6 6-9.5 9.5-6 0 0-6L15 3z" />
                                </svg>
                            )}
                            <div className="flex-1">
                                <span className="text-[14px] text-white block">
                                    {signatureData ? 'Signature Added' : 'Add Your Signature'}
                                </span>
                                <span className="text-[11px] text-white/40">
                                    {signatureData ? 'Tap to change signature' : 'Tap to sign'}
                                </span>
                            </div>
                            {signatureData && signatureMode === 'type' ? (
                                <span className="text-[14px] text-white/60 italic font-serif">{signatureData.slice(0, 12)}...</span>
                            ) : signatureData ? (
                                <div className="w-16 h-8 bg-white/5 rounded flex items-center justify-center">
                                    <span className="text-[10px] text-success-400">Signed</span>
                                </div>
                            ) : (
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="opacity-40">
                                    <path d="M9 18l6-6-6-6" />
                                </svg>
                            )}
                        </Pressable>

                        {/* Terms & Conditions Link */}
                        <button
                            onClick={() => {
                                haptic.light();
                                setShowTermsPanel(true);
                            }}
                            className="text-[12px] text-white/60 underline mb-6"
                        >
                            View Terms & Conditions
                        </button>

                        {/* Agreement Text & Button */}
                        <div className="mt-auto">
                            <p className="text-[11px] text-white/40 text-center mb-3 px-4">
                                By clicking "Agree & Continue" below, you agree to the terms of service and payment schedule outlined in the agreement.
                            </p>
                            <button
                                onClick={handleAgree}
                                disabled={!signatureData}
                                className={`w-full py-3.5 rounded-xl text-[14px] font-medium transition-all ${
                                    signatureData
                                        ? 'bg-brand-primary text-white active:bg-brand-primary/80'
                                        : 'bg-white/10 text-white/30'
                                }`}
                            >
                                {signatureData ? 'Agree & Continue' : 'Add signature to continue'}
                            </button>
                        </div>
                    </>
                )}
            </ViewWithHeader>

            {/* Full-Screen Signature Panel */}
            <AnimatePresence>
                {showSignaturePanel && (
                    <SignaturePanel
                        onClose={() => setShowSignaturePanel(false)}
                        onComplete={handleSignatureComplete}
                        initialSignature={signatureData}
                        initialMode={signatureMode}
                    />
                )}
            </AnimatePresence>

            {/* Full-Screen Terms Panel */}
            <AnimatePresence>
                {showTermsPanel && (
                    <TermsPanel onClose={() => setShowTermsPanel(false)} />
                )}
            </AnimatePresence>
        </>
    );
}

// Full-Screen Signature Panel Component
function SignaturePanel({
    onClose,
    onComplete,
    initialSignature,
    initialMode
}: {
    onClose: () => void;
    onComplete: (data: string, mode: 'draw' | 'type') => void;
    initialSignature: string | null;
    initialMode: 'draw' | 'type';
}) {
    const [signMode, setSignMode] = useState<'draw' | 'type'>(initialMode);
    const [typedName, setTypedName] = useState(initialMode === 'type' && initialSignature ? initialSignature : '');
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [hasDrawn, setHasDrawn] = useState(false);

    const startDrawing = (e: React.TouchEvent | React.MouseEvent) => {
        setIsDrawing(true);
        setHasDrawn(true);
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const rect = canvas.getBoundingClientRect();
        const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
        const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

        ctx.beginPath();
        ctx.moveTo(x, y);
    };

    const draw = (e: React.TouchEvent | React.MouseEvent) => {
        if (!isDrawing) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const rect = canvas.getBoundingClientRect();
        const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
        const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

        ctx.lineTo(x, y);
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.stroke();
    };

    const stopDrawing = () => {
        setIsDrawing(false);
    };

    const clearCanvas = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        setHasDrawn(false);
    };

    const handleConfirm = () => {
        haptic.medium();
        if (signMode === 'draw') {
            const canvas = canvasRef.current;
            if (canvas && hasDrawn) {
                onComplete(canvas.toDataURL(), 'draw');
            }
        } else if (signMode === 'type' && typedName) {
            onComplete(typedName, 'type');
        }
    };

    const canConfirm = signMode === 'draw' ? hasDrawn : typedName.length > 0;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm"
            style={{ paddingTop: 'env(safe-area-inset-top)' }}
        >
            <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                className="absolute inset-x-0 bottom-0 top-12 bg-neutral-900 rounded-t-3xl overflow-hidden flex flex-col"
            >
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
                    <button onClick={onClose} className="text-[14px] text-white/60">
                        Cancel
                    </button>
                    <span className="text-[16px] font-medium text-white">Add Signature</span>
                    <button
                        onClick={handleConfirm}
                        disabled={!canConfirm}
                        className={`text-[14px] font-medium ${canConfirm ? 'text-brand-primary' : 'text-white/30'}`}
                    >
                        Done
                    </button>
                </div>

                {/* Mode Tabs */}
                <div className="flex border-b border-white/10">
                    {[
                        { id: 'draw', label: 'Draw', icon: 'M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z' },
                        { id: 'type', label: 'Type', icon: 'M4 7V4h16v3M9 20h6M12 4v16' },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setSignMode(tab.id as 'draw' | 'type')}
                            className={`flex-1 py-3 flex items-center justify-center gap-2 text-[14px] transition-colors ${
                                signMode === tab.id ? 'bg-white/10 text-white' : 'text-white/50'
                            }`}
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d={tab.icon} />
                            </svg>
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="flex-1 p-5 flex flex-col">
                    {signMode === 'draw' ? (
                        <div className="flex-1 flex flex-col">
                            <div className="relative flex-1 mb-4">
                                <canvas
                                    ref={canvasRef}
                                    width={350}
                                    height={200}
                                    className="w-full h-full bg-white/5 rounded-2xl border border-white/10 touch-none"
                                    onMouseDown={startDrawing}
                                    onMouseMove={draw}
                                    onMouseUp={stopDrawing}
                                    onMouseLeave={stopDrawing}
                                    onTouchStart={startDrawing}
                                    onTouchMove={draw}
                                    onTouchEnd={stopDrawing}
                                />
                                <button
                                    onClick={clearCanvas}
                                    className="absolute top-3 right-3 text-[12px] text-white/50 px-3 py-1.5 rounded-lg bg-white/10"
                                >
                                    Clear
                                </button>
                            </div>
                            <span className="text-[13px] text-white/40 text-center">Draw your signature in the box above</span>
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col">
                            <input
                                type="text"
                                value={typedName}
                                onChange={(e) => setTypedName(e.target.value)}
                                placeholder="Type your full name"
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-white text-[18px] placeholder:text-white/30 focus:outline-none focus:border-brand-primary mb-4"
                                autoFocus
                            />
                            {typedName && (
                                <div className="flex-1 flex items-center justify-center p-6 bg-white/5 rounded-xl">
                                    <span className="text-[32px] text-white italic font-serif">{typedName}</span>
                                </div>
                            )}
                            {!typedName && (
                                <div className="flex-1 flex items-center justify-center p-6 bg-white/5 rounded-xl">
                                    <span className="text-[14px] text-white/30">Your signature will appear here</span>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </motion.div>
        </motion.div>
    );
}

// Full-Screen Terms Panel Component
function TermsPanel({ onClose }: { onClose: () => void }) {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm"
            style={{ paddingTop: 'env(safe-area-inset-top)' }}
        >
            <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                className="absolute inset-x-0 bottom-0 top-12 bg-neutral-900 rounded-t-3xl overflow-hidden flex flex-col"
            >
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
                    <div className="w-16" />
                    <span className="text-[16px] font-medium text-white">Terms & Conditions</span>
                    <button onClick={onClose} className="text-[14px] text-brand-primary w-16 text-right">
                        Done
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-5">
                    <div className="prose prose-invert prose-sm max-w-none">
                        <h3 className="text-[16px] font-medium text-white mb-3">1. Service Agreement</h3>
                        <p className="text-[13px] text-white/60 mb-4">
                            This Service Agreement ("Agreement") is entered into between the service provider and the client upon acceptance of the quote and signing of this agreement.
                        </p>

                        <h3 className="text-[16px] font-medium text-white mb-3">2. Payment Terms</h3>
                        <p className="text-[13px] text-white/60 mb-4">
                            Payment is due according to the schedule outlined in the quote. Late payments may incur additional fees. All payments are non-refundable unless otherwise specified.
                        </p>

                        <h3 className="text-[16px] font-medium text-white mb-3">3. Scope of Work</h3>
                        <p className="text-[13px] text-white/60 mb-4">
                            The service provider agrees to deliver the services as described in the quote. Any changes to the scope must be agreed upon in writing and may affect the total cost.
                        </p>

                        <h3 className="text-[16px] font-medium text-white mb-3">4. Timeline</h3>
                        <p className="text-[13px] text-white/60 mb-4">
                            Delivery timelines are estimates and may vary based on project complexity and client responsiveness. The service provider will communicate any delays promptly.
                        </p>

                        <h3 className="text-[16px] font-medium text-white mb-3">5. Intellectual Property</h3>
                        <p className="text-[13px] text-white/60 mb-4">
                            Upon full payment, all deliverables become the property of the client unless otherwise specified. The service provider retains the right to showcase work in portfolio materials.
                        </p>

                        <h3 className="text-[16px] font-medium text-white mb-3">6. Cancellation Policy</h3>
                        <p className="text-[13px] text-white/60 mb-4">
                            Either party may cancel this agreement with written notice. Cancellation fees may apply based on work completed at the time of cancellation.
                        </p>

                        <h3 className="text-[16px] font-medium text-white mb-3">7. Limitation of Liability</h3>
                        <p className="text-[13px] text-white/60 mb-4">
                            The service provider's liability is limited to the total amount paid under this agreement. Neither party shall be liable for indirect, incidental, or consequential damages.
                        </p>

                        <h3 className="text-[16px] font-medium text-white mb-3">8. Governing Law</h3>
                        <p className="text-[13px] text-white/60 mb-4">
                            This agreement shall be governed by and construed in accordance with applicable local laws. Any disputes shall be resolved through arbitration.
                        </p>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
}

function PaymentView({ config }: { config: RequestConfig }) {
    return (
        <ViewWithHeader title="Make Payment" subtitle="One-Off Payment">
            {/* Amount */}
            <div className="flex flex-col items-center py-4">
                <span className="text-[12px] text-white/50 mb-1">Amount Due</span>
                <span className="text-[42px] font-light text-white">${config.amount.toLocaleString()}</span>
            </div>

            {/* Contract Reference */}
            <div className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 mb-4">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <path d="M14 2v6h6" />
                </svg>
                <div className="flex-1">
                    <span className="text-[14px] text-white block">{config.title}</span>
                    <span className="text-[12px] text-white/40">Agreement.pdf</span>
                </div>
            </div>

            {/* Payment Methods */}
            <span className="text-[12px] text-white/50 mb-3 block">Choose Payment Method</span>

            <ShimmerButton
                className="flex items-center justify-between rounded-xl bg-white px-5 py-4 mb-3 w-full"
                variant="light"
            >
                <span className="text-[16px] font-medium text-neutral-900">Pay with Stripe</span>
                <img
                    src="https://res.cloudinary.com/subframe/image/upload/v1764803541/uploads/13740/guf4ehpjjvdpnlvptugp.png"
                    alt="Stripe"
                    className="h-8 w-8 object-contain"
                />
            </ShimmerButton>

            <ShimmerButton
                className="flex items-center justify-between rounded-xl bg-black border border-white/20 px-5 py-4 w-full"
                variant="dark"
            >
                <span className="text-[16px] text-white">Pay with Apple</span>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                </svg>
            </ShimmerButton>
        </ViewWithHeader>
    );
}

export default ClientRequestView;
