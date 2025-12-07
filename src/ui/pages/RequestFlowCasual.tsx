"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence, PanInfo, useSpring, useTransform, useMotionValue } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { VoiceNotePlayer } from "../components/VoiceNote";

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
    { id: 1, name: "details" },
    { id: 2, name: "message" },
    { id: 3, name: "payment" },
];

const VIEW_ACTIONS: Record<number, { label: string; icon: string; nextView?: number } | null> = {
    0: { label: "View Details", icon: "details", nextView: 1 },
    1: { label: "See Her Message", icon: "message", nextView: 2 },
    2: { label: "Send Money", icon: "payment", nextView: 3 },
    3: null,
};

function RequestFlowCasual() {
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

            {/* Card Area */}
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
                            <motion.div style={{ overflow: 'hidden', position: 'relative' }} animate={{ height: currentView === 3 ? 500 : 440 }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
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
                                        {currentView === 1 && <DetailsView />}
                                        {currentView === 2 && <MessageView />}
                                        {currentView === 3 && <PaymentView />}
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

                        {/* Main CTA Button */}
                        <AnimatePresence>
                            {currentView !== 3 && (
                                <motion.div initial={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
                                    <ShimmerButton className="w-full py-5 flex items-center justify-center gap-2" variant="dark" onClick={() => goToView(3)}>
                                        <span className="text-[20px] font-normal text-white">Send Money</span>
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
                        { icon: "https://res.cloudinary.com/subframe/image/upload/v1764743857/uploads/13740/dmh1zukzr8rhtolisas5.svg", path: "/request-casual", active: true },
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
        details: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" /><rect x="9" y="3" width="6" height="4" rx="2" /></svg>,
        message: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>,
        payment: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2" /><line x1="1" y1="10" x2="23" y2="10" /></svg>,
    };
    return <span className="text-white">{icons[type] || icons.details}</span>;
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

// === OVERVIEW VIEW ===
function OverviewView() {
    const [hasAnimated, setHasAnimated] = useState(false);

    useEffect(() => {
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
                <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-pink-400" />
                    <span className="text-[14px] text-white/60">Personal Request</span>
                </div>
                <motion.div
                    className="h-10 w-10 rounded-full border-2 border-neutral-500 overflow-hidden bg-neutral-700 flex items-center justify-center"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.3, type: "spring", stiffness: 300, damping: 20 }}
                >
                    <span className="text-white text-[14px] font-medium">TM</span>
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
                        Temi
                    </motion.span>
                    <AnimatedNumber
                        value={hasAnimated ? 180 : 0}
                        prefix="$"
                        className="text-[48px] font-light text-white leading-none"
                    />
                    <motion.span
                        className="text-[16px] text-white/50 mt-1"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.8 }}
                    >
                        is asking for something
                    </motion.span>
                </div>
                {/* Tag */}
                <motion.div
                    className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.9, type: "spring", stiffness: 400, damping: 15 }}
                >
                    <span className="text-[13px] text-white/70">from bae</span>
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
                <span className="text-[18px] text-white block mb-1">Brazilian Lace Wig</span>
                <span className="text-[15px] text-white/50 leading-relaxed">She wants you to help her get this wig she's been eyeing for a while...</span>
            </motion.div>
        </div>
    );
}

// === DETAILS VIEW ===
function DetailsView() {
    return (
        <ViewWithHeader title="Request Details" subtitle="What she's asking for">
            {/* The Item */}
            <div className="rounded-xl bg-white/10 p-4 mb-4">
                <div className="flex items-center justify-between mb-3">
                    <span className="text-[16px] text-white">Brazilian Lace Wig</span>
                    <span className="text-[24px] font-light text-white">$180</span>
                </div>

                {/* Link to item */}
                <a
                    href="https://example.com/wig"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 py-3 px-4 rounded-lg bg-black border border-white/20"
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                        <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                        <polyline points="15 3 21 3 21 9" />
                        <line x1="10" y1="14" x2="21" y2="3" />
                    </svg>
                    <span className="text-[14px] text-white">View the item</span>
                </a>
            </div>

            {/* Request Info */}
            <div className="rounded-xl border border-white/10 overflow-hidden mb-4">
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                    <span className="text-[14px] text-white/60">From</span>
                    <span className="text-[14px] text-white">Temi</span>
                </div>
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                    <span className="text-[14px] text-white/60">Relationship</span>
                    <span className="text-[14px] text-white">Partner</span>
                </div>
                <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-[14px] text-white/60">Request Type</span>
                    <span className="text-[14px] text-white">Gift</span>
                </div>
            </div>

            {/* Voice Note */}
            <div className="mb-2">
                <span className="text-[12px] text-white/40 block mb-2">Her Message</span>
                <VoiceNotePlayer duration={12} variant="dark" />
            </div>
        </ViewWithHeader>
    );
}

// === MESSAGE VIEW ===
function MessageView() {
    return (
        <ViewWithHeader title="Her Message" subtitle="Listen to what she has to say">
            {/* Voice Note */}
            <div className="mb-6">
                <span className="text-[12px] text-white/40 block mb-3">Voice Note</span>
                <VoiceNotePlayer
                    duration={12}
                    variant="dark"
                />
            </div>

            {/* Text message */}
            <div className="mb-6">
                <span className="text-[12px] text-white/40 block mb-2">She also said</span>
                <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                    <span className="text-[15px] text-white/80 leading-relaxed">
                        "Babe please, my current one is looking so rough and this one would look so good on me. I'll style it real nice for your birthday dinner next week..."
                    </span>
                </div>
            </div>

            {/* Reminder of the ask */}
            <div className="rounded-xl bg-white/10 p-4">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                        <span className="text-[14px] text-white/60">She's asking for</span>
                        <span className="text-[16px] text-white">Brazilian Lace Wig</span>
                    </div>
                    <span className="text-[24px] font-light text-white">$180</span>
                </div>
            </div>
        </ViewWithHeader>
    );
}

// === PAYMENT VIEW ===
function PaymentView() {
    const [paid, setPaid] = useState(false);
    const [selectedReply, setSelectedReply] = useState<string | null>(null);

    const quickReplies = [
        "Anything for you",
        "You owe me",
        "Get whatever you want",
    ];

    if (paid) {
        return (
            <div className="flex flex-col items-center justify-center h-full p-6">
                <SuccessCheck size={80} />
                <motion.div
                    className="flex flex-col items-center mt-6"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                >
                    <span className="text-[24px] font-medium text-white mb-2">Sent!</span>
                    <span className="text-[16px] text-white/50 text-center mb-4">
                        Temi will be notified
                    </span>
                    {selectedReply && (
                        <div className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 mb-3">
                            <span className="text-[14px] text-white/70">"{selectedReply}"</span>
                        </div>
                    )}
                    <div className="flex items-center gap-2 rounded-full bg-success-500/20 px-4 py-2">
                        <span className="text-[16px] text-success-400 font-medium">$180 sent</span>
                    </div>
                </motion.div>
            </div>
        );
    }

    return (
        <ViewWithHeader title="Send Money" subtitle="One-Off Payment">
            {/* Amount */}
            <div className="flex flex-col items-center py-4">
                <span className="text-[12px] text-white/50 mb-1">Amount</span>
                <span className="text-[42px] font-light text-white">$180</span>
            </div>

            {/* Request Reference */}
            <div className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 mb-4">
                <div className="h-10 w-10 rounded-full bg-neutral-700 flex items-center justify-center">
                    <span className="text-white text-[14px] font-medium">TM</span>
                </div>
                <div className="flex-1">
                    <span className="text-[14px] text-white block">Temi</span>
                    <span className="text-[12px] text-white/40">Brazilian Lace Wig</span>
                </div>
            </div>

            {/* Quick Reply */}
            <div className="mb-4">
                <span className="text-[12px] text-white/40 block mb-2">Add a message (optional)</span>
                <div className="flex flex-wrap gap-2">
                    {quickReplies.map((reply, i) => (
                        <button
                            key={i}
                            onClick={() => { haptic.light(); setSelectedReply(selectedReply === reply ? null : reply); }}
                            className={`rounded-full px-4 py-2 text-[13px] transition-all ${
                                selectedReply === reply
                                    ? 'bg-brand-primary text-white'
                                    : 'bg-white/10 text-white/70'
                            }`}
                        >
                            {reply}
                        </button>
                    ))}
                </div>
            </div>

            {/* Payment methods */}
            <span className="text-[12px] text-white/50 mb-3 block">Payment Method</span>

            <ShimmerButton
                onClick={() => { haptic.heavy(); setPaid(true); }}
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

export default RequestFlowCasual;
