"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence, PanInfo, useSpring, useTransform, useMotionValue } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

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
    const sliderRef = useRef<HTMLDivElement>(null);

    const handleInteraction = (clientX: number) => {
        if (!sliderRef.current) return;
        const rect = sliderRef.current.getBoundingClientRect();
        const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
        const newPercent = x / rect.width;
        const newValue = Math.round(min + newPercent * (max - min));
        onChange(newValue);
        haptic.light();
    };

    return (
        <div className="w-full">
            <div
                ref={sliderRef}
                className="relative h-2 rounded-full bg-white/20 cursor-pointer"
                onClick={(e) => handleInteraction(e.clientX)}
            >
                {/* Fill */}
                <motion.div
                    className="absolute h-full rounded-full bg-gradient-to-r from-brand-primary to-warning-300"
                    style={{ width: `${percentage}%` }}
                    layoutId="slider-fill"
                />
                {/* Thumb */}
                <motion.div
                    className="absolute top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white shadow-lg border-2 border-brand-primary"
                    style={{ left: `${percentage}%`, x: '-50%' }}
                    drag="x"
                    dragConstraints={sliderRef}
                    dragElastic={0}
                    dragMomentum={false}
                    onDrag={(_, info) => {
                        if (!sliderRef.current) return;
                        const rect = sliderRef.current.getBoundingClientRect();
                        const newPercent = Math.max(0, Math.min((info.point.x - rect.left) / rect.width, 1));
                        const newValue = Math.round(min + newPercent * (max - min));
                        onChange(newValue);
                    }}
                    whileTap={{ scale: 1.2 }}
                />
            </div>
            {/* Labels */}
            <div className="flex justify-between mt-2">
                <span className="text-[13px] text-white/40">{prefix}{min.toLocaleString()}</span>
                <span className="text-[13px] text-white/40">{prefix}{max.toLocaleString()}</span>
            </div>
        </div>
    );
}

// View flow configuration - order matters!
const VIEWS = [
    { id: 0, name: "overview", dot: 0 },      // Hook - The Offer
    { id: 1, name: "breakdown", dot: 1 },     // Transparency - Line Items
    { id: 2, name: "research", dot: 2 },      // Trust - Market Intelligence
    { id: 3, name: "deliverables", dot: 3 },  // Value - What They Get
    { id: 4, name: "negotiate", dot: 4 },     // Flexibility - Customize
    { id: 5, name: "signature", dot: 5 },     // Commitment - Sign
    { id: 6, name: "payment", dot: 5 },       // Close - Pay
];

// Inner action button config for each view - guides the conversation
const VIEW_ACTIONS: Record<number, { label: string; icon: string; nextView?: number } | null> = {
    0: { label: "Full Breakdown", icon: "breakdown", nextView: 1 },
    1: { label: "How This Compares", icon: "compare", nextView: 2 },
    2: { label: "What This Gets You", icon: "deliverables", nextView: 3 },
    3: { label: "Customize This Quote", icon: "adjust", nextView: 4 },
    4: { label: "Review Agreement", icon: "contract", nextView: 5 },
    5: null, // Sign view has its own action button
    6: null, // Payment view is final
};

function RequestFlow() {
    const navigate = useNavigate();
    const [currentView, setCurrentView] = useState(0);
    const [direction, setDirection] = useState(0);
    const [hasEntered, setHasEntered] = useState(false);
    const [edgeHit, setEdgeHit] = useState<'left' | 'right' | null>(null);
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
                                animate={{ height: currentView === 6 ? 500 : 440 }}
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
                                        {currentView === 0 && <ScrollableView><OverviewView /></ScrollableView>}
                                        {/* All other views use ViewWithHeader which handles its own scrolling */}
                                        {currentView === 1 && <BreakdownView />}
                                        {currentView === 2 && <ResearchView />}
                                        {currentView === 3 && <DeliverablesView />}
                                        {currentView === 4 && <NegotiateView />}
                                        {currentView === 5 && <SignatureView onSigned={() => { setDirection(1); setCurrentView(6); }} />}
                                        {currentView === 6 && <PaymentView />}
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
                                {[0, 1, 2, 3, 4, 5].map((i) => {
                                    const isActive = i === currentView || (currentView === 6 && i === 5);
                                    return (
                                        <motion.button
                                            key={i}
                                            onClick={() => { haptic.light(); goToView(i); }}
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

                        {/* Bottom Action - Make Payment (hides on payment view) */}
                        <AnimatePresence>
                            {currentView !== 6 && (
                                <motion.div
                                    initial={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                >
                                    <ShimmerButton
                                        className="w-full py-5 flex items-center justify-center gap-2"
                                        variant="dark"
                                        onClick={() => goToView(6)}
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

            {/* Bottom Nav */}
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

    return <span className="text-white">{icons[type] || icons.breakdown}</span>;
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

function OverviewView() {
    const [hasAnimated, setHasAnimated] = useState(false);

    useEffect(() => {
        // Trigger animation after mount
        const timer = setTimeout(() => setHasAnimated(true), 100);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <motion.div
                className="flex items-center justify-between px-6 pt-5 pb-6"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, type: "spring", stiffness: 200, damping: 20 }}
            >
                <img className="w-20" src="https://res.cloudinary.com/subframe/image/upload/v1764786808/uploads/13740/ri7lgvsqgulvcdhhkdhi.svg" alt="" />
                <motion.div
                    className="h-10 w-10 rounded-full border-2 border-neutral-500 overflow-hidden"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.3, type: "spring", stiffness: 300, damping: 20 }}
                >
                    <img className="w-full h-full object-cover" src="https://res.cloudinary.com/subframe/image/upload/v1711417512/shared/m0kfajqpwkfief00it4v.jpg" alt="" />
                </motion.div>
            </motion.div>

            {/* Price Section */}
            <div className="flex items-end justify-between px-6 py-3">
                <div className="flex flex-col gap-1">
                    <motion.span
                        className="text-[20px] text-white/80"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                    >
                        Judy Lawson
                    </motion.span>
                    {/* Animated Price */}
                    <AnimatedNumber
                        value={hasAnimated ? 3404 : 0}
                        prefix="$"
                        className="text-[48px] font-light text-white leading-none"
                    />
                    <motion.span
                        className="text-[16px] text-white/50 mt-1"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.8 }}
                    >
                        Market Rate: $5,500
                    </motion.span>
                </div>
                {/* Savings Badge with pulse */}
                <motion.div
                    className="flex items-center gap-1 rounded-full border-2 border-warning-300 px-2.5 py-1"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.9, type: "spring", stiffness: 400, damping: 15 }}
                >
                    <motion.div
                        animate={{ scale: [1, 1.05, 1] }}
                        transition={{ delay: 1.2, duration: 0.5, repeat: 2 }}
                        className="flex items-center gap-1"
                    >
                        <span className="text-[14px] text-white/60">Save</span>
                        <span className="text-[14px] font-medium text-white">23%</span>
                    </motion.div>
                </motion.div>
            </div>

            {/* Description - pushed to bottom */}
            <div className="flex-1" />
            <motion.div
                className="px-6 py-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, type: "spring", stiffness: 200, damping: 20 }}
            >
                <span className="text-[18px] text-white block mb-1">Landing Page Design</span>
                <span className="text-[15px] text-white/50 leading-relaxed">Landing Page Design and brand identity curation with color palette generation and synthesizing...</span>
            </motion.div>
        </div>
    );
}

function BreakdownView() {
    const [descExpanded, setDescExpanded] = useState(false);
    const [expandedItem, setExpandedItem] = useState<string | null>(null);

    const costItems = [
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

    const fullDescription = "Landing Page Design and brand identity curation with color palette generation, typography selection, and comprehensive brand guidelines. Includes responsive web design optimized for all devices, with a focus on conversion and user experience.";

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
                        {descExpanded ? fullDescription : fullDescription.slice(0, 80) + '...'}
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
                    <span className="text-[24px] font-light text-white">$3,404</span>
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

function ResearchView() {
    const [openAccordion, setOpenAccordion] = useState<string | null>(null);

    return (
        <ViewWithHeader title="Market Intelligence" subtitle="How your quote compares to the market">

            {/* Price Comparison Header */}
            <div className="flex items-center justify-between mb-3">
                <div className="flex flex-col">
                    <span className="text-[13px] text-white/50">Your Price</span>
                    <span className="text-[28px] font-light text-white">$3,404</span>
                </div>
                <div className="flex flex-col items-end">
                    <span className="text-[13px] text-white/50">Market Avg</span>
                    <span className="text-[20px] text-white/60 line-through">$5,500</span>
                </div>
                <div className="flex items-center gap-1 rounded-full bg-success-500/20 px-3 py-1.5">
                    <span className="text-[14px] font-medium text-success-400">38% below</span>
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
                        style={{ left: '28%', transform: 'translateX(-50%)' }}
                    >
                        <div className="w-2 h-2 rounded-full bg-white" />
                    </div>
                </div>

                {/* Labels */}
                <div className="flex justify-between text-[11px] mb-3">
                    <span className="text-white/40">$2,500</span>
                    <span className="text-white/40">$5,500</span>
                    <span className="text-white/40">$8,500</span>
                </div>

                {/* Your position callout */}
                <div className="flex items-center justify-center gap-2 py-2 rounded-lg bg-brand-primary/10">
                    <div className="w-3 h-3 rounded-full bg-brand-primary" />
                    <span className="text-[13px] text-white">Your quote is in the <span className="text-success-400 font-medium">lower 28%</span> of market</span>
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
                        <span className="text-[13px] text-white/60">Avg. Landing Page</span>
                        <span className="text-[13px] text-white">$2,800 - $4,500</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-[13px] text-white/60">Avg. Brand Identity</span>
                        <span className="text-[13px] text-white">$3,000 - $6,000</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-[13px] text-white/60">Combined Bundle</span>
                        <span className="text-[13px] text-white">$5,200 - $9,500</span>
                    </div>
                    <div className="text-[12px] text-success-400 mt-1">Your bundle is 35% below combined average</div>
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
                        <span className="text-[13px] text-white">8+ years in fintech design</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-brand-primary" />
                        <span className="text-[13px] text-white">50+ landing pages delivered</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-brand-primary" />
                        <span className="text-[13px] text-white">Avg. 2.3x conversion lift</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-brand-primary" />
                        <span className="text-[13px] text-white">Featured in Awwwards</span>
                    </div>
                </div>
            </Accordion>

            <Accordion
                title="Your Personal Context"
                subtitle="Tailored to your needs"
                isOpen={openAccordion === 'context'}
                onToggle={() => setOpenAccordion(openAccordion === 'context' ? null : 'context')}
            >
                <div className="flex flex-col gap-2">
                    <div className="flex justify-between">
                        <span className="text-[13px] text-white/60">Your Industry</span>
                        <span className="text-[13px] text-white">SaaS / Fintech</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-[13px] text-white/60">Company Stage</span>
                        <span className="text-[13px] text-white">Series A</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-[13px] text-white/60">Similar Projects</span>
                        <span className="text-[13px] text-white">12 completed</span>
                    </div>
                    <div className="text-[12px] text-white/50 mt-1">Price adjusted for startup-friendly terms</div>
                </div>
            </Accordion>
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

function DeliverablesView() {
    const [showAllIncluded, setShowAllIncluded] = useState(false);

    const included = [
        'Responsive Landing Page Design',
        'Brand Identity Guidelines',
        'Logo Suite (Primary + Secondary)',
        'Color Palette Documentation',
        'Typography System',
        'Component Library',
        'Developer Handoff Files',
        '3 Rounds of Revisions',
    ];

    const notIncluded = [
        'Development / Coding',
        'Copywriting',
        'Stock Photography',
    ];

    const displayedIncluded = showAllIncluded ? included : included.slice(0, 5);

    return (
        <ViewWithHeader title="What This Buys You" subtitle="In 4 weeks you will have">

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
                {included.length > 5 && (
                    <Pressable
                        onClick={() => setShowAllIncluded(!showAllIncluded)}
                        className="mt-2 text-[12px] text-brand-primary"
                    >
                        {showAllIncluded ? 'Show less' : `+${included.length - 5} more included`}
                    </Pressable>
                )}
            </div>

            {/* Not Included Items */}
            <div className="mb-4">
                <span className="text-[12px] text-white/40 mb-2 block">Not Included</span>
                <div className="flex flex-col gap-2">
                    {notIncluded.map((item, i) => (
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

            {/* Testimonial - Simple version */}
            <div className="rounded-xl bg-white/5 p-3">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/20">
                        <img
                            src="https://res.cloudinary.com/subframe/image/upload/v1711417512/shared/m0kfajqpwkfief00it4v.jpg"
                            alt="Client"
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <div className="flex-1">
                        <span className="text-[13px] text-white block">Hear from a past client</span>
                        <span className="text-[11px] text-white/40">30 sec audio testimonial</span>
                    </div>
                    <button className="w-10 h-10 rounded-full bg-brand-primary flex items-center justify-center">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
                            <polygon points="5 3 19 12 5 21 5 3" />
                        </svg>
                    </button>
                </div>
            </div>
        </ViewWithHeader>
    );
}

function NegotiateView() {
    const [activeTab, setActiveTab] = useState<'time' | 'scope' | 'payment'>('time');
    const [selections, setSelections] = useState({
        time: 'standard',
        scope: 'core',
        payment: 'split'
    });
    const [customPaymentAmount, setCustomPaymentAmount] = useState(2500);

    const basePrice = 3404;

    const options = {
        time: [
            { id: 'rush', label: 'Rush (2 Weeks)', desc: 'Priority scheduling, overtime', adjustment: 5403 },
            { id: 'standard', label: 'Standard (4 weeks)', desc: 'Recommended', adjustment: 0 },
            { id: 'relaxed', label: 'Relaxed (6 weeks)', desc: 'Flexible scheduling', adjustment: -1403 },
        ],
        scope: [
            { id: 'full', label: 'Full Package', desc: 'Logo + Guidelines + Social', adjustment: 2403 },
            { id: 'core', label: 'Core Brand', desc: 'Logo + Guidelines', adjustment: 0 },
            { id: 'logo', label: 'Logo Only', desc: 'Just the logo', adjustment: -1203 },
        ],
        payment: [
            { id: 'full', label: 'Pay in Full', desc: 'Best value', adjustment: -200 },
            { id: 'split', label: '50/50 Split', desc: 'Half now, half on delivery', adjustment: 0 },
            { id: 'custom', label: 'Custom Payment', desc: 'Choose specific amount', adjustment: 100 },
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

function SignatureView({ onSigned }: { onSigned: () => void }) {
    const [agreed, setAgreed] = useState(false);
    const [signMode, setSignMode] = useState<'draw' | 'type' | 'upload'>('draw');
    const [typedName, setTypedName] = useState('');
    const [signed, setSigned] = useState(false);
    const [signatureData, setSignatureData] = useState<string | null>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);

    const startDrawing = (e: React.TouchEvent | React.MouseEvent) => {
        setIsDrawing(true);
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
        ctx.lineWidth = 2;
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
    };

    const handleSign = () => {
        haptic.medium(); // Satisfying feedback for signing
        if (signMode === 'draw') {
            const canvas = canvasRef.current;
            if (canvas) {
                setSignatureData(canvas.toDataURL());
            }
        } else if (signMode === 'type' && typedName) {
            setSignatureData(typedName);
        }
        setSigned(true);
        // Celebration haptic pattern
        setTimeout(() => haptic.light(), 300);
        setTimeout(() => haptic.light(), 500);
        setTimeout(() => {
            haptic.heavy(); // Final confirmation
            onSigned();
        }, 1800);
    };

    return (
        <ViewWithHeader title="Sign Agreement" subtitle="Final Amount: $3,404">
            {/* Contract Document - Download & Share */}
            <div className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 mb-4">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <path d="M14 2v6h6" />
                </svg>
                <div className="flex-1">
                    <span className="text-[14px] text-white block">Service Agreement</span>
                    <span className="text-[11px] text-white/40">Agreement.pdf</span>
                </div>
                <div className="flex gap-2">
                    <button className="p-2 rounded-lg bg-white/10">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="7 10 12 15 17 10" />
                            <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                    </button>
                    <button className="p-2 rounded-lg bg-white/10">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                            <circle cx="18" cy="5" r="3" />
                            <circle cx="6" cy="12" r="3" />
                            <circle cx="18" cy="19" r="3" />
                            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Agreement checkbox */}
            <button
                onClick={() => setAgreed(!agreed)}
                className="flex items-start gap-3 mb-4 w-full text-left"
            >
                <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center mt-0.5 flex-shrink-0 transition-colors ${agreed ? 'bg-brand-primary border-brand-primary' : 'border-white/30'}`}>
                    {agreed && (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                            <path d="M20 6L9 17l-5-5" />
                        </svg>
                    )}
                </div>
                <span className="text-[12px] text-white/60">
                    I agree to the terms of service and payment schedule
                </span>
            </button>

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
                        {signMode === 'type' && signatureData ? (
                            <span className="text-[20px] text-white italic font-serif">{signatureData}</span>
                        ) : (
                            <img className="w-24" src="https://res.cloudinary.com/subframe/image/upload/v1764786808/uploads/13740/ri7lgvsqgulvcdhhkdhi.svg" alt="" />
                        )}
                        <span className="text-[13px] text-success-400 mt-2">Agreement signed</span>
                        <span className="text-[11px] text-white/40 mt-1">Redirecting to payment...</span>
                    </motion.div>
                </motion.div>
            ) : (
                <div className="rounded-xl bg-white/5 overflow-hidden">
                    <div className="flex border-b border-white/10">
                        {[
                            { id: 'draw', label: 'Draw', icon: 'M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z' },
                            { id: 'type', label: 'Type', icon: 'M4 7V4h16v3M9 20h6M12 4v16' },
                            { id: 'upload', label: 'Upload', icon: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12' },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setSignMode(tab.id as 'draw' | 'type' | 'upload')}
                                className={`flex-1 py-2.5 flex items-center justify-center gap-1.5 text-[12px] transition-colors ${
                                    signMode === tab.id ? 'bg-white/10 text-white' : 'text-white/50'
                                }`}
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d={tab.icon} />
                                </svg>
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <div className="p-3">
                        {signMode === 'draw' && (
                            <div className="relative">
                                <canvas
                                    ref={canvasRef}
                                    width={280}
                                    height={80}
                                    className="w-full bg-white/5 rounded-lg border border-white/10 touch-none"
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
                                    className="absolute top-2 right-2 text-[10px] text-white/40 px-2 py-1 rounded bg-white/10"
                                >
                                    Clear
                                </button>
                                <span className="text-[10px] text-white/30 block mt-1 text-center">Draw your signature above</span>
                            </div>
                        )}

                        {signMode === 'type' && (
                            <div>
                                <input
                                    type="text"
                                    value={typedName}
                                    onChange={(e) => setTypedName(e.target.value)}
                                    placeholder="Type your full name"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white text-[16px] placeholder:text-white/30 focus:outline-none focus:border-brand-primary"
                                />
                                {typedName && (
                                    <div className="mt-2 p-3 bg-white/5 rounded-lg text-center">
                                        <span className="text-[22px] text-white italic font-serif">{typedName}</span>
                                    </div>
                                )}
                            </div>
                        )}

                        {signMode === 'upload' && (
                            <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-white/20 rounded-lg cursor-pointer hover:border-brand-primary/50 transition-colors">
                                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="1.5" className="mb-2">
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" />
                                </svg>
                                <span className="text-[13px] text-white/50">Tap to upload signature image</span>
                                <input type="file" accept="image/*" className="hidden" />
                            </label>
                        )}
                    </div>

                    <div className="p-3 pt-0">
                        <button
                            onClick={handleSign}
                            disabled={!agreed || (signMode === 'type' && !typedName)}
                            className={`w-full py-3 rounded-xl text-[14px] font-medium transition-all ${
                                agreed && (signMode !== 'type' || typedName)
                                    ? 'bg-brand-primary text-white active:bg-brand-primary/80'
                                    : 'bg-white/10 text-white/30'
                            }`}
                        >
                            {agreed ? 'Confirm Signature' : 'Agree to terms first'}
                        </button>
                    </div>
                </div>
            )}
        </ViewWithHeader>
    );
}

function PaymentView() {
    return (
        <ViewWithHeader title="Make Payment" subtitle="One-Off Payment">
            {/* Amount */}
            <div className="flex flex-col items-center py-4">
                <span className="text-[12px] text-white/50 mb-1">Amount Due</span>
                <span className="text-[42px] font-light text-white">$3,404</span>
            </div>

            {/* Contract Reference */}
            <div className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 mb-4">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <path d="M14 2v6h6" />
                </svg>
                <div className="flex-1">
                    <span className="text-[14px] text-white block">Freelance Project Agreement</span>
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

export default RequestFlow;
