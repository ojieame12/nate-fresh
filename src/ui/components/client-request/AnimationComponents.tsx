"use client";

import React, { useState, useEffect } from "react";
import { motion, useSpring, useTransform } from "framer-motion";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

// === HAPTIC HELPERS ===
export const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
    medium: () => Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}),
    heavy: () => Haptics.impact({ style: ImpactStyle.Heavy }).catch(() => {}),
};

// === PRESSABLE BUTTON - Apple-like spring press ===
export function Pressable({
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
export function AnimatedNumber({ value, prefix = "", suffix = "", className = "" }: {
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

// === COUNTDOWN PRICE - Counts down from anchor to final price ===
export function CountdownPrice({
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
export const staggerContainer = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.05,
            delayChildren: 0.1,
        }
    }
} as const;

export const staggerItem = {
    hidden: { opacity: 0, y: 12 },
    show: {
        opacity: 1,
        y: 0,
        transition: { type: "spring" as const, stiffness: 300, damping: 24 }
    }
};

// === SUCCESS CHECK ANIMATION ===
export function SuccessCheck({ size = 64 }: { size?: number }) {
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

// === FADE IN VIEW - For content reveals ===
export function FadeInView({ children, delay = 0, className = "" }: {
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

// === SHIMMER BUTTON - For buttons (CSS-based for performance) ===
export function ShimmerButton({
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
