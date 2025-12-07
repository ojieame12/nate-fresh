import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { useOnboardingStore } from './store';

interface OnboardingLayoutProps {
    children: React.ReactNode;
}

export function OnboardingLayout({ children }: OnboardingLayoutProps) {
    const { currentStep } = useOnboardingStore();
    const prevStepRef = useRef(currentStep);
    const direction = currentStep > prevStepRef.current ? 1 : -1;

    useEffect(() => {
        prevStepRef.current = currentStep;
    }, [currentStep]);

    // Direction-aware slide animations
    const slideVariants = {
        enter: (direction: number) => ({
            x: direction > 0 ? 60 : -60,
            opacity: 0,
        }),
        center: {
            x: 0,
            opacity: 1,
        },
        exit: (direction: number) => ({
            x: direction > 0 ? -60 : 60,
            opacity: 0,
        }),
    };

    return (
        <div className="fixed inset-0 overflow-hidden bg-white">
            <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                    key={currentStep}
                    custom={direction}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                        duration: 0.35,
                        ease: [0.4, 0, 0.2, 1] as const
                    }}
                    className="absolute inset-0"
                >
                    {children}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

// Reusable stagger container for child elements
export const staggerContainer: Variants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.08,
            delayChildren: 0.1,
        },
    },
};

// Reusable fade-up animation for individual elements
export const fadeUpItem: Variants = {
    hidden: {
        opacity: 0,
        y: 20,
    },
    show: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.4,
            ease: "easeOut",
        },
    },
};

// Scale pop animation (for OTP boxes, buttons)
export const popItem: Variants = {
    hidden: {
        opacity: 0,
        scale: 0.8,
    },
    show: {
        opacity: 1,
        scale: 1,
        transition: {
            type: "spring",
            stiffness: 400,
            damping: 25,
        },
    },
};

// Subtle scale animation for icon badges
export const scaleIn: Variants = {
    hidden: {
        opacity: 0,
        scale: 0.9,
    },
    show: {
        opacity: 1,
        scale: 1,
        transition: {
            duration: 0.35,
            ease: "easeOut",
        },
    },
};
