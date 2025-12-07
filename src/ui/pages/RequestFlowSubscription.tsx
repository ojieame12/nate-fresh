"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence, PanInfo, useSpring, useTransform, useMotionValue } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

// === HAPTIC HELPERS ===
const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
    medium: () => Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}),
    heavy: () => Haptics.impact({ style: ImpactStyle.Heavy }).catch(() => {}),
};

// === PRESSABLE BUTTON ===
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

// === ANIMATED NUMBER ===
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

// === SUCCESS CHECK ===
function SuccessCheck({ size = 64 }: { size?: number }) {
    return (
        <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}>
            <svg width={size} height={size} viewBox="0 0 64 64">
                <motion.circle cx="32" cy="32" r="30" fill="none" stroke="#22c55e" strokeWidth="3" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, ease: "easeOut" }} />
                <motion.path d="M20 32 L28 40 L44 24" fill="none" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.3, delay: 0.3, ease: "easeOut" }} />
            </svg>
        </motion.div>
    );
}

// === SHIMMER BUTTON (CSS-based for performance) ===
function ShimmerButton({ children, onClick, className = "", variant = "light" }: { children: React.ReactNode; onClick?: () => void; className?: string; variant?: "light" | "dark"; }) {
    return (
        <Pressable onClick={onClick} className={`relative overflow-hidden ${className}`} hapticStyle="medium">
            {children}
            <div
                className="absolute inset-0 shimmer-effect"
                style={{ background: variant === "light" ? 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)' : 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%)' }}
            />
            <style>{`
                .shimmer-effect { animation: shimmer 5s ease-in-out 1; animation-delay: 1s; }
                @keyframes shimmer { 0% { transform: translateX(-100%); } 100% { transform: translateX(200%); } }
            `}</style>
        </Pressable>
    );
}

// View configuration
const VIEWS = [
    { id: 0, name: "overview" },
    { id: 1, name: "schedule" },
    { id: 2, name: "terms" },
    { id: 3, name: "payment" },
];

const VIEW_ACTIONS: Record<number, { label: string; icon: string; nextView?: number } | null> = {
    0: { label: "Billing Schedule", icon: "calendar", nextView: 1 },
    1: { label: "Review Terms", icon: "terms", nextView: 2 },
    2: { label: "Subscribe Now", icon: "subscribe", nextView: 3 },
    3: null,
};

function RequestFlowSubscription() {
    const navigate = useNavigate();
    const [currentView, setCurrentView] = useState(0);
    const [direction, setDirection] = useState(0);
    const [hasEntered, setHasEntered] = useState(false);
    const [edgeHit, setEdgeHit] = useState<'left' | 'right' | null>(null);
    const [selectedCycle, setSelectedCycle] = useState<'weekly' | 'monthly' | 'quarterly'>('monthly');
    const bgX = useMotionValue(0);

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

    const handleDrag = (_: any, info: PanInfo) => {
        bgX.set(info.offset.x * -0.1);
    };

    const variants = {
        enter: (dir: number) => ({ x: dir > 0 ? 300 : -300, opacity: 0 }),
        center: { x: 0, opacity: 1 },
        exit: (dir: number) => ({ x: dir < 0 ? 300 : -300, opacity: 0 })
    };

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
                {/* Edge feedback */}
                <AnimatePresence>
                    {edgeHit === 'left' && (
                        <motion.div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-brand-primary/30 to-transparent z-20 pointer-events-none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
                    )}
                    {edgeHit === 'right' && (
                        <motion.div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-brand-primary/30 to-transparent z-20 pointer-events-none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
                    )}
                </AnimatePresence>

                <motion.div
                    className="w-full max-w-[calc(100%-16px)] mx-auto"
                    initial={{ opacity: 0, y: 60, scale: 0.97 }}
                    animate={{ opacity: hasEntered ? 1 : 0, y: hasEntered ? 0 : 60, scale: hasEntered ? 1 : 0.97 }}
                    transition={{ type: "spring", stiffness: 200, damping: 25, delay: 0.1 }}
                >
                    {/* Purple Border Wrapper */}
                    <div className="rounded-[32px] bg-brand-primary p-1.5 bg-[url('https://res.cloudinary.com/subframe/image/upload/v1764784448/uploads/13740/kljmhfsyieukutjv5tik.svg')] bg-cover">
                        {/* Black Card */}
                        <div className="rounded-[28px] bg-black bg-[url('https://res.cloudinary.com/subframe/image/upload/v1764785852/uploads/13740/emk7zb9kmedgaibpugkb.png')] bg-cover bg-top" style={{ boxShadow: '0 25px 80px -10px rgba(0, 0, 0, 0.8)', overflow: 'hidden' }}>

                            {/* Swipeable Content */}
                            <motion.div style={{ overflow: 'hidden', position: 'relative' }} animate={{ height: currentView === 3 ? 480 : 440 }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
                                <AnimatePresence initial={false} custom={direction} mode="popLayout">
                                    <motion.div
                                        key={currentView}
                                        custom={direction}
                                        variants={variants}
                                        initial="enter"
                                        animate="center"
                                        exit="exit"
                                        transition={{ x: { type: "spring", stiffness: 400, damping: 35 }, opacity: { duration: 0.15 } }}
                                        drag="x"
                                        dragConstraints={{ left: 0, right: 0 }}
                                        dragElastic={0.5}
                                        onDrag={handleDrag}
                                        onDragEnd={(e, info) => { handleDragEnd(e, info); bgX.set(0); }}
                                        className="h-full"
                                    >
                                        {currentView === 0 && <OverviewView />}
                                        {currentView === 1 && <ScheduleView selectedCycle={selectedCycle} onCycleChange={setSelectedCycle} />}
                                        {currentView === 2 && <TermsView />}
                                        {currentView === 3 && <PaymentView selectedCycle={selectedCycle} />}
                                    </motion.div>
                                </AnimatePresence>
                            </motion.div>

                            {/* Inner Action Button */}
                            {currentAction && (
                                <motion.div className="px-5 pb-3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, type: "spring", stiffness: 300, damping: 25 }}>
                                    <Pressable onClick={() => currentAction.nextView !== undefined && goToView(currentAction.nextView)} className="flex items-center justify-between w-full rounded-2xl bg-white/10 px-5 py-3.5" hapticStyle="light">
                                        <div className="flex items-center gap-3">
                                            <ActionIcon type={currentAction.icon} />
                                            <span className="text-[16px] text-white">{currentAction.label}</span>
                                        </div>
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><path d="M9 18l6-6-6-6" /></svg>
                                    </Pressable>
                                </motion.div>
                            )}

                            {/* Pagination Dots */}
                            <div className="flex items-center justify-center gap-2 py-4">
                                {VIEWS.map((_, i) => {
                                    const isActive = i === currentView;
                                    return (
                                        <motion.button
                                            key={i}
                                            onClick={() => { haptic.light(); goToView(i); }}
                                            className="rounded-full bg-white"
                                            initial={false}
                                            animate={{ width: isActive ? 20 : 8, height: 8, opacity: isActive ? 1 : 0.3 }}
                                            transition={{ type: "spring", stiffness: 300, damping: 25 }}
                                        />
                                    );
                                })}
                            </div>
                        </div>

                        {/* Subscribe Button */}
                        <AnimatePresence>
                            {currentView !== 3 && (
                                <motion.div initial={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
                                    <ShimmerButton className="w-full py-5 flex items-center justify-center gap-2" variant="dark" onClick={() => goToView(3)}>
                                        <span className="text-[20px] font-normal text-white">Subscribe Now</span>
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
                        { icon: "https://res.cloudinary.com/subframe/image/upload/v1764743857/uploads/13740/dmh1zukzr8rhtolisas5.svg", path: "/request-subscription", active: true },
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

// === ACTION ICON ===
function ActionIcon({ type }: { type: string }) {
    const icons: Record<string, React.ReactNode> = {
        calendar: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>,
        terms: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>,
        subscribe: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>,
    };
    return <span className="text-white">{icons[type] || icons.calendar}</span>;
}

// === VIEW WITH HEADER ===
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
            <div className="flex-shrink-0 px-5 pt-4 pb-3 border-b border-white/10" style={{ backgroundColor: 'rgba(0,0,0,0.15)', backdropFilter: 'blur(12px)' }}>
                <span className="text-[18px] text-white block">{title}</span>
                {subtitle && <span className="text-[12px] text-white/50">{subtitle}</span>}
            </div>
            <div className="flex-1 relative overflow-hidden">
                <div ref={scrollRef} className="h-full overflow-y-auto overflow-x-hidden px-5 py-3" style={{ scrollbarWidth: 'none' }}>{children}</div>
                <div className="absolute bottom-0 left-0 right-0 h-12 pointer-events-none transition-opacity duration-300" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0) 100%)', opacity: showFade ? 1 : 0 }} />
            </div>
        </div>
    );
}

// === OVERVIEW VIEW ===
function OverviewView() {
    return (
        <div className="flex flex-col">
            {/* Header */}
            <motion.div className="flex items-center justify-between px-6 pt-6 pb-2" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-brand-primary animate-pulse" />
                    <span className="text-[14px] text-white/60">Monthly Retainer</span>
                </div>
                <div className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1">
                    <span className="text-[12px] text-warning-300">AUTO-RENEW</span>
                </div>
            </motion.div>

            {/* Provider info */}
            <div className="flex flex-col px-6 py-3">
                <motion.span className="text-[20px] text-white/80" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
                    Design Studio Pro
                </motion.span>
                <div className="flex items-baseline gap-2">
                    <motion.span className="text-[48px] font-light text-white leading-none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
                        $500
                    </motion.span>
                    <motion.span className="text-[18px] text-white/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
                        /month
                    </motion.span>
                </div>
                <motion.span className="text-[16px] text-white/50 mt-1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
                    Creative Services Retainer
                </motion.span>
            </div>

            {/* What's included */}
            <motion.div className="px-6 py-3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                <span className="text-[12px] text-white/40 block mb-2">Includes</span>
                <div className="flex flex-col gap-2">
                    {['20 hours of design work', 'Unlimited revisions', 'Priority support', 'Monthly strategy call'].map((item, i) => (
                        <div key={i} className="flex items-center gap-2">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5">
                                <path d="M20 6L9 17l-5-5" />
                            </svg>
                            <span className="text-[14px] text-white">{item}</span>
                        </div>
                    ))}
                </div>
            </motion.div>

        </div>
    );
}

// === SCHEDULE VIEW ===
function ScheduleView({ selectedCycle, onCycleChange }: { selectedCycle: 'weekly' | 'monthly' | 'quarterly'; onCycleChange: (cycle: 'weekly' | 'monthly' | 'quarterly') => void }) {
    const cycles = [
        { id: 'weekly' as const, label: 'Weekly', price: '$150', perPeriod: '/week', annual: '$7,800' },
        { id: 'monthly' as const, label: 'Monthly', price: '$500', perPeriod: '/month', annual: '$6,000', badge: 'Best value' },
        { id: 'quarterly' as const, label: 'Quarterly', price: '$1,350', perPeriod: '/quarter', annual: '$5,400', badge: 'Save 10%' },
    ];

    return (
        <ViewWithHeader title="Billing Schedule" subtitle="Choose your billing cycle">
            {/* Billing cycle options */}
            <div className="flex flex-col gap-3 mb-4">
                {cycles.map((cycle, i) => (
                    <motion.button
                        key={cycle.id}
                        onClick={() => { haptic.light(); onCycleChange(cycle.id); }}
                        className={`flex items-center justify-between rounded-xl px-4 py-4 transition-all ${
                            selectedCycle === cycle.id
                                ? 'bg-white/15 border-2 border-warning-300'
                                : 'bg-white/10 border-2 border-transparent'
                        }`}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 + i * 0.05 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <div className="flex flex-col items-start">
                            <div className="flex items-center gap-2">
                                <span className="text-[16px] text-white">{cycle.label}</span>
                                {cycle.badge && (
                                    <span className="text-[11px] text-warning-300 bg-warning-300/20 px-2 py-0.5 rounded-full">
                                        {cycle.badge}
                                    </span>
                                )}
                            </div>
                            <span className="text-[13px] text-white/50">Billed {cycle.label.toLowerCase()}</span>
                        </div>
                        <div className="flex items-baseline gap-1">
                            <span className="text-[24px] font-light text-white">{cycle.price}</span>
                            <span className="text-[14px] text-white/50">{cycle.perPeriod}</span>
                        </div>
                    </motion.button>
                ))}
            </div>

            {/* Start date */}
            <div className="rounded-xl bg-white/10 p-4 mb-4">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                        <span className="text-[14px] text-white">First billing date</span>
                        <span className="text-[13px] text-white/50">Your subscription starts</span>
                    </div>
                    <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth="2">
                            <rect x="3" y="4" width="18" height="18" rx="2" />
                            <line x1="16" y1="2" x2="16" y2="6" />
                            <line x1="8" y1="2" x2="8" y2="6" />
                            <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                        <span className="text-[14px] text-white">Dec 15, 2024</span>
                    </div>
                </div>
            </div>

            {/* Annual summary */}
            <div className="rounded-xl bg-brand-primary/10 border border-brand-primary/30 p-4">
                <div className="flex items-center justify-between">
                    <span className="text-[14px] text-white/70">Annual cost</span>
                    <span className="text-[18px] text-white">
                        {cycles.find(c => c.id === selectedCycle)?.annual}
                    </span>
                </div>
            </div>
        </ViewWithHeader>
    );
}

// === TERMS VIEW ===
function TermsView() {
    const [autoRenew, setAutoRenew] = useState(true);
    const [agreed, setAgreed] = useState(false);

    return (
        <ViewWithHeader title="Subscription Terms" subtitle="Review before subscribing">
            {/* Auto-renewal toggle */}
            <button
                onClick={() => { haptic.light(); setAutoRenew(!autoRenew); }}
                className="flex items-center justify-between rounded-xl bg-white/10 p-4 mb-4 w-full"
            >
                <div className="flex flex-col items-start">
                    <span className="text-[16px] text-white">Auto-renewal</span>
                    <span className="text-[13px] text-white/50">Automatically renew each period</span>
                </div>
                <div className={`w-12 h-7 rounded-full p-1 transition-colors ${autoRenew ? 'bg-brand-primary' : 'bg-white/20'}`}>
                    <motion.div
                        className="w-5 h-5 rounded-full bg-white shadow-lg"
                        animate={{ x: autoRenew ? 20 : 0 }}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                </div>
            </button>

            {/* Key terms */}
            <div className="flex flex-col gap-2 mb-4">
                <span className="text-[12px] text-white/40">Key terms</span>
                {[
                    'Cancel anytime with 7 days notice',
                    'Billing reminder 3 days before renewal',
                    'Payment method charged automatically',
                    'Unused hours do not roll over',
                ].map((term, i) => (
                    <div key={i} className="flex items-start gap-3 rounded-lg bg-white/5 p-3">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth="2" className="mt-0.5 flex-shrink-0">
                            <circle cx="12" cy="12" r="10" />
                            <path d="M12 16v-4M12 8h.01" />
                        </svg>
                        <span className="text-[14px] text-white/80">{term}</span>
                    </div>
                ))}
            </div>

            {/* Agreement checkbox */}
            <button
                onClick={() => { haptic.light(); setAgreed(!agreed); }}
                className="flex items-start gap-3 w-full text-left"
            >
                <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center mt-0.5 flex-shrink-0 transition-colors ${agreed ? 'bg-brand-primary border-brand-primary' : 'border-white/30'}`}>
                    {agreed && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><path d="M20 6L9 17l-5-5" /></svg>}
                </div>
                <span className="text-[13px] text-white/60">
                    I agree to the subscription terms and authorize recurring charges to my payment method
                </span>
            </button>
        </ViewWithHeader>
    );
}

// === PAYMENT VIEW ===
function PaymentView({ selectedCycle }: { selectedCycle: 'weekly' | 'monthly' | 'quarterly' }) {
    const [subscribed, setSubscribed] = useState(false);

    const prices = { weekly: '$150', monthly: '$500', quarterly: '$1,350' };

    if (subscribed) {
        return (
            <div className="flex flex-col items-center justify-center h-full p-6">
                <SuccessCheck size={80} />
                <motion.div
                    className="flex flex-col items-center mt-6"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                >
                    <span className="text-[24px] font-medium text-white mb-2">Subscribed</span>
                    <span className="text-[16px] text-white/50 text-center mb-4">
                        Your subscription is now active
                    </span>
                    <div className="flex flex-col items-center gap-2 rounded-xl bg-brand-primary/20 border border-brand-primary/30 px-6 py-4">
                        <span className="text-[18px] text-white">Design Studio Pro</span>
                        <div className="flex items-center gap-2">
                            <span className="text-[16px] text-brand-primary">{prices[selectedCycle]}/{selectedCycle === 'weekly' ? 'week' : selectedCycle === 'monthly' ? 'month' : 'quarter'}</span>
                            <span className="text-[14px] text-white/40">Auto-renews</span>
                        </div>
                        <span className="text-[13px] text-white/50">First charge: Dec 15, 2024</span>
                    </div>
                </motion.div>
            </div>
        );
    }

    return (
        <ViewWithHeader title="Complete Subscription" subtitle="Recurring Payment">
            {/* Amount */}
            <div className="flex flex-col items-center py-4">
                <span className="text-[12px] text-white/50 mb-1">First Payment</span>
                <span className="text-[42px] font-light text-white">{prices[selectedCycle]}</span>
            </div>

            {/* Summary */}
            <div className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-brand-primary/20 flex items-center justify-center">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth="2">
                        <circle cx="12" cy="12" r="3" />
                        <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4" />
                    </svg>
                </div>
                <div className="flex-1">
                    <span className="text-[14px] text-white block">Design Studio Pro</span>
                    <span className="text-[12px] text-white/40">{selectedCycle.charAt(0).toUpperCase() + selectedCycle.slice(1)} subscription</span>
                </div>
            </div>

            {/* Payment methods */}
            <span className="text-[12px] text-white/50 mb-3 block">Payment Method</span>

            <ShimmerButton
                onClick={() => { haptic.heavy(); setSubscribed(true); }}
                className="flex items-center justify-between rounded-xl bg-white px-5 py-4 mb-3 w-full"
                variant="light"
            >
                <span className="text-[16px] font-medium text-neutral-900">Pay with Stripe</span>
                <svg width="40" height="16" viewBox="0 0 60 25" fill="#635BFF">
                    <path d="M59.64 14.28h-8.06c.19 1.93 1.6 2.55 3.2 2.55 1.64 0 2.96-.37 4.05-.95v3.32c-1.14.62-2.62 1.05-4.56 1.05-4.3 0-6.84-2.47-6.84-7.05 0-4.02 2.34-7.15 6.17-7.15 3.56 0 6.04 2.78 6.04 6.85 0 .51-.04 1.07-.11 1.38h.11zm-5.92-5.62c-1.23 0-2.11.93-2.27 2.47h4.35c-.08-1.54-.89-2.47-2.08-2.47z"/>
                </svg>
            </ShimmerButton>

            <ShimmerButton
                className="flex items-center justify-between rounded-xl bg-black border border-white/20 px-5 py-4 w-full"
                variant="dark"
            >
                <span className="text-[16px] text-white">Credit Card</span>
                <svg width="32" height="20" viewBox="0 0 32 20" fill="none">
                    <rect width="32" height="20" rx="4" fill="#1A1F71"/>
                    <circle cx="12" cy="10" r="6" fill="#EB001B"/>
                    <circle cx="20" cy="10" r="6" fill="#F79E1B"/>
                    <path d="M16 5.3a6 6 0 000 9.4 6 6 0 000-9.4z" fill="#FF5F00"/>
                </svg>
            </ShimmerButton>
        </ViewWithHeader>
    );
}

export default RequestFlowSubscription;
