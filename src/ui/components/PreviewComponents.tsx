"use client";

import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft,
    Check,
    PencilSimple,
    PaperPlaneTilt,
    Waveform
} from "@phosphor-icons/react";
import type { ReactNode, ComponentType } from "react";
import { haptic } from "@/hooks/useHaptic";

// Pressable button with Apple-like spring press animation
export function Pressable({
    children,
    onClick,
    className = "",
    hapticStyle = "light",
    disabled = false
}: {
    children: ReactNode;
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

// Preview page header
export function PreviewHeader({
    title,
    rightIcon,
    onRightClick
}: {
    title: string;
    rightIcon?: ReactNode;
    onRightClick?: () => void;
}) {
    const navigate = useNavigate();

    return (
        <div className="flex-none bg-white border-b border-neutral-100 px-5" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
            <div className="flex items-center justify-between py-4">
                <button
                    onClick={() => navigate(-1)}
                    className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center"
                >
                    <ArrowLeft size={20} className="text-neutral-700" />
                </button>
                <span className="text-[17px] font-medium text-neutral-900">{title}</span>
                {rightIcon ? (
                    <button
                        onClick={onRightClick}
                        className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center"
                    >
                        {rightIcon}
                    </button>
                ) : (
                    <div className="w-10" />
                )}
            </div>
        </div>
    );
}

// Preview bottom action bar with Edit + Send buttons
export function PreviewBottomActions({
    onEdit,
    onSend,
    sendLabel = "Send",
    sendColor = "bg-brand-primary"
}: {
    onEdit: () => void;
    onSend: () => void;
    sendLabel?: string;
    sendColor?: string;
}) {
    return (
        <div
            className="flex-none bg-white border-t border-neutral-100 px-5 pt-4"
            style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 16px)' }}
        >
            <div className="flex gap-3">
                <button
                    onClick={onEdit}
                    className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-neutral-100 text-neutral-700"
                >
                    <PencilSimple size={20} weight="bold" />
                    <span className="text-[17px] font-medium">Edit</span>
                </button>
                <button
                    onClick={onSend}
                    className={`flex-[2] flex items-center justify-center gap-2 py-4 rounded-2xl ${sendColor} text-white`}
                >
                    <PaperPlaneTilt size={20} weight="bold" />
                    <span className="text-[17px] font-medium">{sendLabel}</span>
                </button>
            </div>
        </div>
    );
}

// Saved changes toast notification
export function SavedToast({ show }: { show: boolean }) {
    return (
        <AnimatePresence>
            {show && (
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
    );
}

// Loading state with progress steps
export interface LoadingStep {
    label: string;
    completed: boolean;
}

export function PreviewLoadingState({
    steps,
    currentStep,
    accentColor = "brand"
}: {
    steps: string[];
    currentStep: number;
    accentColor?: "brand" | "pink" | "amber" | "emerald";
}) {
    const colorMap = {
        brand: {
            spinner: "border-brand-primary/20 border-t-brand-primary",
            check: "text-brand-primary"
        },
        pink: {
            spinner: "border-pink-200 border-t-pink-500",
            check: "text-pink-500"
        },
        amber: {
            spinner: "border-amber-200 border-t-amber-500",
            check: "text-amber-500"
        },
        emerald: {
            spinner: "border-emerald-200 border-t-emerald-500",
            check: "text-emerald-500"
        }
    };

    const colors = colorMap[accentColor];

    return (
        <div className="fixed inset-0 flex flex-col items-center justify-center bg-white">
            <motion.div
                className={`w-16 h-16 rounded-full border-4 ${colors.spinner}`}
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            />
            <motion.div className="mt-8 flex flex-col items-center gap-3">
                {steps.map((step, index) => (
                    <motion.div
                        key={index}
                        className="flex items-center gap-2"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: currentStep > index ? 1 : 0.3 }}
                    >
                        {currentStep > index ? (
                            <Check size={16} weight="bold" className={colors.check} />
                        ) : (
                            <div className="w-4 h-4 rounded-full border-2 border-neutral-300" />
                        )}
                        <span className={`text-[14px] ${currentStep > index ? 'text-neutral-900' : 'text-neutral-400'}`}>
                            {step}
                        </span>
                    </motion.div>
                ))}
            </motion.div>
        </div>
    );
}

// Audio player with waveform visualization
export function AudioPlayer({
    avatarUrl,
    label,
    sublabel,
    demoDuration = 30,
    accentColor = "brand"
}: {
    avatarUrl?: string;
    label: string;
    sublabel: string;
    demoDuration?: number;
    accentColor?: "brand" | "pink" | "amber" | "emerald";
}) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const animationRef = useRef<number | null>(null);
    const startTimeRef = useRef<number>(0);

    const bars = useRef(Array.from({ length: 32 }, () => 0.25 + Math.random() * 0.75)).current;

    const colorMap = {
        brand: {
            bg: "bg-brand-50",
            avatar: "border-brand-200",
            icon: "bg-brand-100",
            iconColor: "text-brand-primary",
            bar: "bg-brand-primary",
            barInactive: "bg-brand-200",
            button: "bg-brand-primary"
        },
        pink: {
            bg: "bg-pink-50",
            avatar: "border-pink-200",
            icon: "bg-pink-100",
            iconColor: "text-pink-500",
            bar: "bg-pink-500",
            barInactive: "bg-pink-200",
            button: "bg-pink-500"
        },
        amber: {
            bg: "bg-amber-50",
            avatar: "border-amber-200",
            icon: "bg-amber-100",
            iconColor: "text-amber-500",
            bar: "bg-amber-500",
            barInactive: "bg-amber-200",
            button: "bg-amber-500"
        },
        emerald: {
            bg: "bg-emerald-50",
            avatar: "border-emerald-200",
            icon: "bg-emerald-100",
            iconColor: "text-emerald-500",
            bar: "bg-emerald-500",
            barInactive: "bg-emerald-200",
            button: "bg-emerald-500"
        }
    };

    const colors = colorMap[accentColor];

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
    }, [isPlaying, demoDuration, progress]);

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
        <div className={`rounded-2xl ${colors.bg} p-4`}>
            <div className="flex items-center gap-3">
                {avatarUrl ? (
                    <div className={`w-10 h-10 rounded-full overflow-hidden border-2 ${colors.avatar} flex-shrink-0`}>
                        <img src={avatarUrl} alt={label} className="w-full h-full object-cover" />
                    </div>
                ) : (
                    <div className={`w-10 h-10 rounded-full ${colors.icon} flex items-center justify-center flex-shrink-0`}>
                        <Waveform size={20} className={colors.iconColor} />
                    </div>
                )}

                <div className="flex-1 min-w-0">
                    <span className="text-[14px] font-medium text-neutral-900 block">{label}</span>
                    <span className="text-[12px] text-neutral-500">{sublabel}</span>

                    <div className="flex items-end gap-[2px] h-5 mt-2">
                        {bars.map((height, i) => {
                            const barProgress = (i / bars.length) * 100;
                            const isPast = barProgress < progress;

                            return (
                                <motion.div
                                    key={i}
                                    className={`w-[3px] rounded-full ${
                                        isPast ? colors.bar : colors.barInactive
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

                    <div className="flex justify-between mt-1">
                        <span className="text-[10px] text-neutral-400">{formatTime(currentTime)}</span>
                        <span className="text-[10px] text-neutral-400">{formatTime(demoDuration)}</span>
                    </div>
                </div>

                <Pressable
                    onClick={togglePlay}
                    className={`w-12 h-12 rounded-full ${colors.button} flex items-center justify-center flex-shrink-0`}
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

// Section header for preview content
export function PreviewSectionHeader({ children }: { children: string }) {
    return (
        <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
            {children}
        </h3>
    );
}

// AI generated badge
export function AIGeneratedBadge({
    text = "AI crafted your message",
    icon,
    accentColor = "brand"
}: {
    text?: string;
    icon?: ReactNode;
    accentColor?: "brand" | "pink" | "amber" | "emerald";
}) {
    const colorMap = {
        brand: "text-brand-primary",
        pink: "text-pink-500",
        amber: "text-amber-500",
        emerald: "text-emerald-500"
    };

    return (
        <div className="flex items-center justify-center gap-2 mb-4">
            {icon || (
                <motion.div
                    className={`w-3.5 h-3.5 ${colorMap[accentColor]}`}
                    animate={{ rotate: [0, 360] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                >
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2L9.82 8.18 3.64 9.82 8.18 12l1.64 6.36L12 22l2.18-6.36L20.36 14.18 15.82 12l-1.64-6.36L12 2z" />
                    </svg>
                </motion.div>
            )}
            <span className="text-[13px] text-neutral-500">{text}</span>
        </div>
    );
}

// Utility hook to manage loading steps animation
export function useLoadingSteps(
    steps: string[],
    stepInterval: number = 600,
    totalDuration?: number
) {
    const [currentStep, setCurrentStep] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const timers: ReturnType<typeof setTimeout>[] = [];

        steps.forEach((_, index) => {
            const timer = setTimeout(() => {
                setCurrentStep(index + 1);
            }, stepInterval * (index + 1));
            timers.push(timer);
        });

        const finalTimer = setTimeout(() => {
            setIsLoading(false);
        }, totalDuration || stepInterval * (steps.length + 1));
        timers.push(finalTimer);

        return () => timers.forEach(clearTimeout);
    }, [steps, stepInterval, totalDuration]);

    return { currentStep, isLoading };
}
