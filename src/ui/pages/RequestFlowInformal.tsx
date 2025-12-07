"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence, PanInfo, useSpring, useTransform, useMotionValue } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Wrench } from "@phosphor-icons/react";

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

// === ANIMATED PRICE COUNTDOWN ===
function AnimatedPriceReveal({
    actualPrice,
    marketPrice,
    prefix = "$"
}: {
    actualPrice: number;
    marketPrice: number;
    prefix?: string;
}) {
    const [phase, setPhase] = useState<'anchor' | 'counting' | 'done'>('anchor');
    const [displayPrice, setDisplayPrice] = useState(marketPrice);
    const [opacity, setOpacity] = useState(0.85);

    useEffect(() => {
        const showAnchor = setTimeout(() => {
            setPhase('counting');
            haptic.light();

            const duration = 1500;
            const startTime = Date.now();
            const startPrice = marketPrice;
            const endPrice = actualPrice;

            const animate = () => {
                const elapsed = Date.now() - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);

                const currentPrice = Math.round(startPrice - (startPrice - endPrice) * eased);
                setDisplayPrice(currentPrice);
                setOpacity(0.85 + (0.15 * eased));

                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    setPhase('done');
                    haptic.medium();
                }
            };

            requestAnimationFrame(animate);
        }, 800);

        return () => clearTimeout(showAnchor);
    }, [actualPrice, marketPrice]);

    const savings = marketPrice - actualPrice;
    const savingsPercent = Math.round((savings / marketPrice) * 100);

    return (
        <>
            {/* Animated Price */}
            <div style={{ opacity }}>
                <span className="text-[48px] font-light text-white leading-none">
                    {prefix}{displayPrice.toLocaleString()}
                </span>
            </div>

            {/* Market Rate + Savings Badge on same line */}
            <div className="flex items-center gap-3 mt-1">
                <motion.span
                    className="text-[16px] text-white/50"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    Market Rate: {prefix}{marketPrice.toLocaleString()}
                </motion.span>

                {/* Savings Badge - inline */}
                {phase === 'done' && (
                    <motion.div
                        className="flex items-center gap-1 rounded-full border-2 border-warning-300 px-2.5 py-1"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.2, type: "spring", stiffness: 400, damping: 15 }}
                    >
                        <span className="text-[14px] text-white/60">Save</span>
                        <span className="text-[14px] font-medium text-white">{savingsPercent}%</span>
                    </motion.div>
                )}
            </div>
        </>
    );
}

// === STAGGER ANIMATIONS ===
const staggerContainer = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.05, delayChildren: 0.1 }
    }
} as const;

const staggerItem = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
};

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
    { id: 1, name: "breakdown" },
    { id: 2, name: "research" },
    { id: 3, name: "deliverables" },
    { id: 4, name: "negotiate" },
    { id: 5, name: "signature" },
    { id: 6, name: "payment" },
];

const VIEW_ACTIONS: Record<number, { label: string; icon: string; nextView?: number } | null> = {
    0: { label: "Full Breakdown", icon: "breakdown", nextView: 1 },
    1: { label: "How This Compares", icon: "compare", nextView: 2 },
    2: { label: "What This Gets You", icon: "deliverables", nextView: 3 },
    3: { label: "Customize This Quote", icon: "adjust", nextView: 4 },
    4: { label: "Review Agreement", icon: "contract", nextView: 5 },
    5: null,
    6: null,
};

function RequestFlowInformal() {
    const navigate = useNavigate();
    const [currentView, setCurrentView] = useState(0);
    const [direction, setDirection] = useState(0);
    const [hasEntered, setHasEntered] = useState(false);
    const [edgeHit, setEdgeHit] = useState<'left' | 'right' | null>(null);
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
                            <motion.div style={{ overflow: 'hidden', position: 'relative' }} animate={{ height: currentView === 6 ? 500 : 440 }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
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
                                        {currentView === 0 && <ScrollableView><OverviewView /></ScrollableView>}
                                        {currentView === 1 && <BreakdownView />}
                                        {currentView === 2 && <ResearchView />}
                                        {currentView === 3 && <DeliverablesView />}
                                        {currentView === 4 && <NegotiateView />}
                                        {currentView === 5 && <SignatureView onSigned={() => { setDirection(1); setCurrentView(6); }} />}
                                        {currentView === 6 && <PaymentView />}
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
                                {[0, 1, 2, 3, 4, 5].map((i) => {
                                    const isActive = i === currentView || (currentView === 6 && i === 5);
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

                        {/* Make Payment Button */}
                        <AnimatePresence>
                            {currentView !== 6 && (
                                <motion.div initial={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
                                    <ShimmerButton className="w-full py-5 flex items-center justify-center gap-2" variant="dark" onClick={() => goToView(6)}>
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
                        { icon: "https://res.cloudinary.com/subframe/image/upload/v1764743857/uploads/13740/dmh1zukzr8rhtolisas5.svg", path: "/request-informal", active: true },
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
        breakdown: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" /><rect x="9" y="3" width="6" height="4" rx="2" /><line x1="9" y1="12" x2="15" y2="12" /><line x1="9" y1="16" x2="15" y2="16" /></svg>,
        compare: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>,
        deliverables: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>,
        adjust: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4" /></svg>,
        contract: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>,
    };
    return <span className="text-white">{icons[type] || icons.breakdown}</span>;
}

// === SCROLLABLE VIEW ===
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
            <div ref={scrollRef} className="h-full overflow-y-auto overflow-x-hidden" style={{ scrollbarWidth: 'none' }}>{children}</div>
            <div className="absolute bottom-0 left-0 right-0 h-16 pointer-events-none transition-opacity duration-300" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0) 100%)', opacity: showFade ? 1 : 0 }} />
        </div>
    );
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

// === OVERVIEW VIEW - Plumber Quote ===
function OverviewView() {
    const marketPrice = 36000; // Naira
    const actualPrice = 27500;

    return (
        <div className="flex flex-col">
            {/* Header */}
            <motion.div className="flex items-center justify-between px-6 pt-6 pb-2" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <div className="flex items-center gap-2">
                    <Wrench size={20} weight="fill" className="text-white/60" />
                    <span className="text-[14px] text-white/60">Pro Plumber</span>
                </div>
                <motion.div className="h-10 w-10 rounded-full border-2 border-neutral-500 overflow-hidden bg-neutral-700 flex items-center justify-center" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 }}>
                    <span className="text-white text-[14px] font-medium">MO</span>
                </motion.div>
            </motion.div>

            {/* Price Section with Animated Countdown */}
            <div className="flex flex-col px-6 py-3">
                <motion.span className="text-[20px] text-white/80" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
                    Michael Okonkwo
                </motion.span>

                <AnimatedPriceReveal
                    actualPrice={actualPrice}
                    marketPrice={marketPrice}
                    prefix="₦"
                />
            </div>

            {/* Description */}
            <motion.div className="px-6 py-3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                <span className="text-[18px] text-white block mb-1">Emergency Pipe Repair</span>
                <span className="text-[15px] text-white/50 leading-relaxed">Complete repair of burst kitchen pipe, including leak detection, pipe replacement, and water damage prevention...</span>
            </motion.div>

        </div>
    );
}

// === BREAKDOWN VIEW ===
function BreakdownView() {
    const [descExpanded, setDescExpanded] = useState(false);
    const [expandedItem, setExpandedItem] = useState<string | null>(null);

    const costItems = [
        { id: 'labor', label: 'Labor', amount: 16000, hours: 4, rate: 4000, marketRate: 5500, includes: ['Pipe removal', 'New pipe installation', 'Pressure testing', 'Cleanup'] },
        { id: 'parts', label: 'Parts & Materials', amount: 8500, detail: 'PVC pipes, fittings, sealant' },
        { id: 'emergency', label: 'Emergency Fee', amount: 3000, detail: 'Same-day response' },
    ];

    const fullDescription = "Emergency repair of burst kitchen pipe including full diagnosis, removal of damaged section, installation of new PVC pipes with proper fittings, pressure testing to ensure no leaks, and cleanup of work area.";

    return (
        <ViewWithHeader title="Full Breakdown" subtitle="Cost breakdown for this job">
            <Pressable onClick={() => setDescExpanded(!descExpanded)} className="rounded-xl bg-white/10 px-4 py-3 mb-4 w-full text-left" hapticStyle="light">
                <div className="flex items-start justify-between gap-2">
                    <span className="text-[14px] text-white/60 leading-relaxed">{descExpanded ? fullDescription : fullDescription.slice(0, 80) + '...'}</span>
                    <motion.div animate={{ rotate: descExpanded ? 180 : 0 }} className="flex-shrink-0 mt-0.5">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
                    </motion.div>
                </div>
            </Pressable>

            <div className="rounded-xl border border-white/10 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/5">
                    <span className="text-[16px] text-white">Total</span>
                    <span className="text-[24px] font-light text-white">₦27,500</span>
                </div>
                {costItems.map((item, index) => (
                    <ExpandableCostItem key={item.id} item={item} isExpanded={expandedItem === item.id} onToggle={() => { haptic.light(); setExpandedItem(expandedItem === item.id ? null : item.id); }} isLast={index === costItems.length - 1} />
                ))}
            </div>
        </ViewWithHeader>
    );
}

function ExpandableCostItem({ item, isExpanded, onToggle, isLast }: { item: any; isExpanded: boolean; onToggle: () => void; isLast: boolean }) {
    const hasDetails = item.hours && item.rate;
    const savings = item.marketRate ? ((item.marketRate - item.rate) / item.marketRate * 100).toFixed(0) : null;

    return (
        <div className={`${!isLast ? 'border-b border-white/10' : ''}`}>
            <button onClick={hasDetails ? onToggle : undefined} className={`w-full flex items-center justify-between px-4 py-3 ${hasDetails ? 'cursor-pointer active:bg-white/5' : ''}`}>
                <div className="flex flex-col items-start">
                    <span className="text-[15px] text-white">{item.label}</span>
                    <span className="text-[13px] text-white/40">{item.hours ? `${item.hours} hours at ₦${item.rate.toLocaleString()}/hr` : item.detail}</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-[18px] text-white">₦{item.amount.toLocaleString()}</span>
                    {hasDetails && <motion.div animate={{ rotate: isExpanded ? 180 : 0 }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg></motion.div>}
                </div>
            </button>
            <AnimatePresence>
                {isExpanded && hasDetails && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                        <div className="px-4 pb-3 pt-1 bg-white/5">
                            {item.marketRate && (
                                <div className="flex items-center justify-between mb-3 p-2 rounded-lg bg-success-500/10">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-success-400" />
                                        <span className="text-[12px] text-white/60">Your rate</span>
                                        <span className="text-[13px] text-white font-medium">₦{item.rate.toLocaleString()}/hr</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[12px] text-white/40">Market avg</span>
                                        <span className="text-[13px] text-white/40 line-through">₦{item.marketRate.toLocaleString()}/hr</span>
                                        <span className="text-[11px] text-success-400 font-medium">{savings}% less</span>
                                    </div>
                                </div>
                            )}
                            {item.includes && (
                                <div className="space-y-1.5">
                                    <span className="text-[11px] text-white/40 uppercase tracking-wide">Includes</span>
                                    {item.includes.map((inc: string, i: number) => (
                                        <div key={i} className="flex items-center gap-2">
                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5"><path d="M20 6L9 17l-5-5" /></svg>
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

// === RESEARCH VIEW ===
function ResearchView() {
    return (
        <ViewWithHeader title="Market Intelligence" subtitle="How your quote compares to the market">
            <div className="flex items-center justify-between mb-3">
                <div className="flex flex-col">
                    <span className="text-[13px] text-white/50">Your Price</span>
                    <span className="text-[28px] font-light text-white">₦27,500</span>
                </div>
                <div className="flex flex-col items-end">
                    <span className="text-[13px] text-white/50">Market Avg</span>
                    <span className="text-[20px] text-white/60 line-through">₦36,000</span>
                </div>
                <div className="flex items-center gap-1 rounded-full bg-success-500/20 px-3 py-1.5">
                    <span className="text-[14px] font-medium text-success-400">24% below</span>
                </div>
            </div>

            <div className="rounded-xl bg-white/5 p-4 mb-4">
                <div className="flex justify-between text-[11px] text-white/40 mb-2">
                    <span>Budget</span>
                    <span>Market Avg</span>
                    <span>Premium</span>
                </div>
                <div className="relative h-3 rounded-full bg-gradient-to-r from-success-500/40 via-warning-300/40 to-error-400/40 mb-2">
                    <div className="absolute top-0 h-3 w-0.5 bg-white/60" style={{ left: '50%' }} />
                    <div className="absolute -top-1 w-5 h-5 rounded-full bg-brand-primary border-2 border-white shadow-lg flex items-center justify-center" style={{ left: '30%', transform: 'translateX(-50%)' }}>
                        <div className="w-2 h-2 rounded-full bg-white" />
                    </div>
                </div>
                <div className="flex justify-between text-[11px] mb-3">
                    <span className="text-white/40">₦20,000</span>
                    <span className="text-white/40">₦36,000</span>
                    <span className="text-white/40">₦55,000</span>
                </div>
                <div className="flex items-center justify-center gap-2 py-2 rounded-lg bg-brand-primary/10">
                    <div className="w-3 h-3 rounded-full bg-brand-primary" />
                    <span className="text-[13px] text-white">Your quote is in the <span className="text-success-400 font-medium">lower 30%</span> of market</span>
                </div>
            </div>

            <div className="rounded-xl bg-white/10 p-4">
                <span className="text-[14px] text-white block mb-2">Plumber rates in Lagos</span>
                <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between"><span className="text-[13px] text-white/60">Emergency repair</span><span className="text-[13px] text-white">₦25,000 - ₦45,000</span></div>
                    <div className="flex justify-between"><span className="text-[13px] text-white/60">Pipe replacement</span><span className="text-[13px] text-white">₦15,000 - ₦30,000</span></div>
                    <div className="flex justify-between"><span className="text-[13px] text-white/60">Hourly rate</span><span className="text-[13px] text-white">₦4,000 - ₦7,000</span></div>
                </div>
            </div>
        </ViewWithHeader>
    );
}

// === DELIVERABLES VIEW ===
function DeliverablesView() {
    const included = ['Complete pipe repair', 'Quality PVC materials', 'Pressure testing', 'Leak warranty (30 days)', 'Same-day service', 'Cleanup of work area'];
    const notIncluded = ['Wall repair/painting', 'Furniture moving', 'Water damage restoration'];

    return (
        <ViewWithHeader title="What This Gets You" subtitle="After the job is complete">
            <div className="mb-4">
                <span className="text-[12px] text-white/40 mb-2 block">Included</span>
                <motion.div className="flex flex-col gap-2" variants={staggerContainer} initial="hidden" animate="show">
                    {included.map((item, i) => (
                        <motion.div key={i} variants={staggerItem} className="flex items-center gap-3">
                            <div className="w-5 h-5 rounded-full bg-success-500/20 flex items-center justify-center">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="3"><path d="M20 6L9 17l-5-5" /></svg>
                            </div>
                            <span className="text-[14px] text-white">{item}</span>
                        </motion.div>
                    ))}
                </motion.div>
            </div>

            <div className="mb-4">
                <span className="text-[12px] text-white/40 mb-2 block">Not Included</span>
                <div className="flex flex-col gap-2">
                    {notIncluded.map((item, i) => (
                        <div key={i} className="flex items-center gap-3">
                            <div className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center">
                                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="3"><path d="M18 6L6 18M6 6l12 12" /></svg>
                            </div>
                            <span className="text-[14px] text-white/50">{item}</span>
                        </div>
                    ))}
                </div>
            </div>
        </ViewWithHeader>
    );
}

// === NEGOTIATE VIEW ===
function NegotiateView() {
    const [activeTab, setActiveTab] = useState<'time' | 'scope' | 'payment'>('time');
    const [selections, setSelections] = useState({ time: 'standard', scope: 'full', payment: 'full' });

    const basePrice = 27500;

    const options = {
        time: [
            { id: 'emergency', label: 'Emergency (Today)', desc: 'Priority response', adjustment: 5000 },
            { id: 'standard', label: 'Standard (Tomorrow)', desc: 'Recommended', adjustment: 0 },
            { id: 'scheduled', label: 'Scheduled (This Week)', desc: 'Flexible timing', adjustment: -2000 },
        ],
        scope: [
            { id: 'full', label: 'Full Service', desc: 'Repair + materials + warranty', adjustment: 0 },
            { id: 'labor', label: 'Labor Only', desc: 'You provide materials', adjustment: -8500 },
        ],
        payment: [
            { id: 'full', label: 'Pay in Full', desc: 'Best value', adjustment: -1500 },
            { id: 'deposit', label: '50% Deposit', desc: 'Half now, half after', adjustment: 0 },
        ],
    };

    const totalAdjustment = (options.time.find(o => o.id === selections.time)?.adjustment || 0) + (options.scope.find(o => o.id === selections.scope)?.adjustment || 0) + (options.payment.find(o => o.id === selections.payment)?.adjustment || 0);
    const totalPrice = basePrice + totalAdjustment;

    return (
        <ViewWithHeader title="Adjust to Fit Your Needs">
            <div className="flex flex-col items-center py-2 mb-3">
                <span className="text-[11px] text-white/40 mb-1">Your Total</span>
                <AnimatedNumber value={totalPrice} prefix="₦" className="text-[36px] font-light text-white" />
            </div>

            <div className="flex rounded-xl bg-white/5 p-1 mb-4">
                {(['time', 'scope', 'payment'] as const).map((tab) => (
                    <Pressable key={tab} onClick={() => setActiveTab(tab)} className={`flex-1 py-2 rounded-lg text-[13px] capitalize ${activeTab === tab ? 'bg-white/15 text-white' : 'text-white/50'}`} hapticStyle="none">
                        {tab}
                    </Pressable>
                ))}
            </div>

            <motion.div key={activeTab + '-options'} className="flex flex-col gap-2" variants={staggerContainer} initial="hidden" animate="show">
                {options[activeTab].map((option) => {
                    const isSelected = selections[activeTab] === option.id;
                    const priceText = option.adjustment === 0 ? 'Included' : option.adjustment > 0 ? `+₦${option.adjustment.toLocaleString()}` : `-₦${Math.abs(option.adjustment).toLocaleString()}`;

                    return (
                        <motion.div key={option.id} variants={staggerItem}>
                            <Pressable onClick={() => { haptic.light(); setSelections(prev => ({ ...prev, [activeTab]: option.id })); }} className={`flex items-center justify-between w-full rounded-xl px-4 py-3.5 text-left ${isSelected ? 'bg-white/15 border-2 border-warning-300' : 'bg-white/10 border-2 border-transparent'}`} hapticStyle="none">
                                <div className="flex flex-col">
                                    <span className="text-[15px] text-white">{option.label}</span>
                                    <span className="text-[12px] text-white/50">{option.desc}</span>
                                </div>
                                <span className={`text-[14px] ${option.adjustment > 0 ? 'text-error-400' : option.adjustment < 0 ? 'text-success-400' : 'text-white/60'}`}>{priceText}</span>
                            </Pressable>
                        </motion.div>
                    );
                })}
            </motion.div>
        </ViewWithHeader>
    );
}

// === SIGNATURE VIEW ===
function SignatureView({ onSigned }: { onSigned: () => void }) {
    const [agreed, setAgreed] = useState(false);
    const [signed, setSigned] = useState(false);
    const [typedName, setTypedName] = useState('');

    const handleSign = () => {
        if (!agreed || !typedName) return;
        haptic.medium();
        setSigned(true);
        setTimeout(() => haptic.light(), 300);
        setTimeout(() => { haptic.heavy(); onSigned(); }, 1800);
    };

    return (
        <ViewWithHeader title="Sign Agreement" subtitle="Final Amount: ₦27,500">
            <div className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 mb-4">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></svg>
                <div className="flex-1">
                    <span className="text-[14px] text-white block">Service Agreement</span>
                    <span className="text-[11px] text-white/40">Plumbing Service Contract</span>
                </div>
            </div>

            <button onClick={() => setAgreed(!agreed)} className="flex items-start gap-3 mb-4 w-full text-left">
                <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center mt-0.5 flex-shrink-0 transition-colors ${agreed ? 'bg-brand-primary border-brand-primary' : 'border-white/30'}`}>
                    {agreed && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><path d="M20 6L9 17l-5-5" /></svg>}
                </div>
                <span className="text-[12px] text-white/60">I agree to the service terms and payment schedule</span>
            </button>

            {signed ? (
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-xl border-2 border-success-500/50 bg-success-500/10 p-6 flex flex-col items-center">
                    <SuccessCheck size={56} />
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="flex flex-col items-center mt-3">
                        <span className="text-[20px] text-white italic font-serif">{typedName}</span>
                        <span className="text-[13px] text-success-400 mt-2">Agreement signed</span>
                        <span className="text-[11px] text-white/40 mt-1">Redirecting to payment...</span>
                    </motion.div>
                </motion.div>
            ) : (
                <div className="rounded-xl bg-white/5 p-4">
                    <input type="text" value={typedName} onChange={(e) => setTypedName(e.target.value)} placeholder="Type your full name" className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white text-[16px] placeholder:text-white/30 focus:outline-none focus:border-brand-primary mb-3" />
                    {typedName && <div className="p-3 bg-white/5 rounded-lg text-center mb-3"><span className="text-[22px] text-white italic font-serif">{typedName}</span></div>}
                    <button onClick={handleSign} disabled={!agreed || !typedName} className={`w-full py-3 rounded-xl text-[14px] font-medium transition-all ${agreed && typedName ? 'bg-brand-primary text-white' : 'bg-white/10 text-white/30'}`}>
                        {agreed ? 'Confirm Signature' : 'Agree to terms first'}
                    </button>
                </div>
            )}
        </ViewWithHeader>
    );
}

// === PAYMENT VIEW ===
function PaymentView() {
    return (
        <ViewWithHeader title="Make Payment" subtitle="Service Payment">
            <div className="flex flex-col items-center py-4">
                <span className="text-[12px] text-white/50 mb-1">Amount Due</span>
                <span className="text-[42px] font-light text-white">₦27,500</span>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 mb-4">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></svg>
                <div className="flex-1">
                    <span className="text-[14px] text-white block">Plumbing Service Agreement</span>
                    <span className="text-[12px] text-white/40">Emergency Pipe Repair</span>
                </div>
            </div>

            <span className="text-[12px] text-white/50 mb-3 block">Choose Payment Method</span>

            <ShimmerButton className="flex items-center justify-between rounded-xl bg-white px-5 py-4 mb-3 w-full" variant="light">
                <span className="text-[16px] font-medium text-neutral-900">Pay with Paystack</span>
                <div className="h-8 w-8 rounded bg-[#00C3F7] flex items-center justify-center">
                    <span className="text-white font-bold text-[12px]">P</span>
                </div>
            </ShimmerButton>

            <ShimmerButton className="flex items-center justify-between rounded-xl bg-black border border-white/20 px-5 py-4 w-full" variant="dark">
                <span className="text-[16px] text-white">Bank Transfer</span>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                    <rect x="3" y="6" width="18" height="12" rx="2" />
                    <path d="M3 10h18" />
                </svg>
            </ShimmerButton>
        </ViewWithHeader>
    );
}

export default RequestFlowInformal;
