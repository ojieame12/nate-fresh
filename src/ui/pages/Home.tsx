"use client";

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    Briefcase, ClipboardText, UsersThree, FileText,
    Camera, Code, CookingPot, CaretRight
} from "@phosphor-icons/react";

function Home() {
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);

    const explorations = [
        {
            id: 'new-quote',
            title: 'New Quote',
            subtitle: 'One-time projects & retainers',
            Icon: Briefcase,
            path: '/setup-freelancer',
            active: true,
        },
        {
            id: 'view-requests',
            title: 'View Requests',
            subtitle: 'Track sent quotes & payments',
            Icon: ClipboardText,
            path: '/view-requests',
            active: true,
        },
        {
            id: 'clients',
            title: 'Clients',
            subtitle: 'Manage your client list',
            Icon: UsersThree,
            path: '/clients',
            active: true,
        },
        {
            id: 'contracts',
            title: 'Contracts',
            subtitle: 'Templates & agreements',
            Icon: FileText,
            path: '/contracts',
            active: true,
        },
    ];

    return (
        <div className="absolute inset-0 flex flex-col bg-white overflow-y-auto">
            {/* TOP NAV - positioned at top of content area */}
            <div
                className="sticky top-0 left-0 right-0 bg-white z-10"
                style={{ paddingTop: 'env(safe-area-inset-top)' }}
            >
                <div className="flex items-center justify-between px-4 py-3">
                    <div
                        onClick={() => setMenuOpen(true)}
                        className="w-12 h-12 flex items-center justify-center rounded-xl active:bg-neutral-100"
                    >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1a1a1a" strokeWidth="2.5" strokeLinecap="round">
                            <line x1="4" y1="6" x2="20" y2="6" />
                            <line x1="4" y1="12" x2="20" y2="12" />
                            <line x1="4" y1="18" x2="20" y2="18" />
                        </svg>
                    </div>
                    <img
                        className="w-28 pointer-events-none"
                        src="https://res.cloudinary.com/subframe/image/upload/v1764681840/uploads/13740/v2zalsmo9u7uvxi24kwz.svg"
                        alt="NatePay"
                    />
                    <div className="w-12 h-12 flex items-center justify-center">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1a1a1a" strokeWidth="2">
                            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                        </svg>
                    </div>
                </div>
            </div>

            {/* Slide-out Menu */}
            <AnimatePresence>
                {menuOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setMenuOpen(false)}
                            className="fixed inset-0 bg-black/50 z-[100]"
                        />
                        {/* Menu Panel */}
                        <motion.div
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            className="fixed left-0 top-0 bottom-0 w-[280px] bg-white z-[101] shadow-2xl"
                            style={{ paddingTop: 'env(safe-area-inset-top)' }}
                        >
                            <div className="p-5">
                                {/* Menu Header */}
                                <div className="flex items-center justify-between mb-6">
                                    <span className="text-[20px] font-medium text-neutral-900">Menu</span>
                                    <button
                                        onClick={() => setMenuOpen(false)}
                                        className="w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center"
                                    >
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2">
                                            <path d="M18 6L6 18M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>

                                {/* Exploration Links */}
                                <div className="flex flex-col gap-2">
                                    {explorations.map((item) => (
                                        <button
                                            key={item.id}
                                            onClick={() => {
                                                setMenuOpen(false);
                                                if (item.active) {
                                                    navigate(item.path);
                                                }
                                            }}
                                            className={`flex items-center gap-3 p-3 rounded-xl text-left transition-colors ${
                                                item.active
                                                    ? 'bg-brand-50 border-2 border-brand-primary'
                                                    : 'bg-neutral-50 opacity-60'
                                            }`}
                                        >
                                            <item.Icon size={24} weight="regular" className="text-brand-primary" />
                                            <div className="flex flex-col">
                                                <span className="text-[15px] font-medium text-neutral-900">
                                                    {item.title}
                                                    {!item.active && <span className="text-[11px] text-neutral-400 ml-2">Coming Soon</span>}
                                                </span>
                                                <span className="text-[12px] text-neutral-500">{item.subtitle}</span>
                                            </div>
                                        </button>
                                    ))}
                                </div>

                                {/* Divider */}
                                <div className="h-px bg-neutral-200 my-4" />

                                {/* Demo Showcase Section */}
                                <div className="mb-4">
                                    <span className="text-[12px] font-medium text-neutral-400 uppercase tracking-wide px-1">
                                        Demo Showcase
                                    </span>
                                    <div className="flex flex-col gap-1.5 mt-2">
                                        {[
                                            { id: 'freelancer', label: 'Freelancer', Icon: Briefcase, desc: 'Project quotes' },
                                            { id: 'photography', label: 'Photographer', Icon: Camera, desc: 'Photo packages' },
                                            { id: 'developer', label: 'Developer', Icon: Code, desc: 'Software projects' },
                                            { id: 'chef', label: 'Personal Chef', Icon: CookingPot, desc: 'Meal services' },
                                        ].map((demo) => (
                                            <button
                                                key={demo.id}
                                                onClick={() => {
                                                    setMenuOpen(false);
                                                    navigate(`/request-view/${demo.id}`);
                                                }}
                                                className="flex items-center gap-3 p-2.5 rounded-xl text-left hover:bg-neutral-50 active:bg-neutral-100 transition-colors"
                                            >
                                                <demo.Icon size={20} weight="regular" className="text-neutral-600 w-8" />
                                                <div className="flex flex-col">
                                                    <span className="text-[14px] font-medium text-neutral-800">{demo.label}</span>
                                                    <span className="text-[11px] text-neutral-400">{demo.desc}</span>
                                                </div>
                                                <CaretRight size={16} weight="regular" className="ml-auto text-neutral-300" />
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Divider */}
                                <div className="h-px bg-neutral-200 my-4" />

                                {/* Quick Links */}
                                <div className="flex flex-col gap-1">
                                    <button
                                        onClick={() => { setMenuOpen(false); navigate('/profile'); }}
                                        className="flex items-center gap-3 p-2 rounded-lg text-left hover:bg-neutral-50"
                                    >
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2">
                                            <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                                            <circle cx="12" cy="7" r="4" />
                                        </svg>
                                        <span className="text-[14px] text-neutral-600">Profile</span>
                                    </button>
                                    <button
                                        onClick={() => { setMenuOpen(false); navigate('/dashboard'); }}
                                        className="flex items-center gap-3 p-2 rounded-lg text-left hover:bg-neutral-50"
                                    >
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2">
                                            <rect x="3" y="3" width="7" height="7" />
                                            <rect x="14" y="3" width="7" height="7" />
                                            <rect x="14" y="14" width="7" height="7" />
                                            <rect x="3" y="14" width="7" height="7" />
                                        </svg>
                                        <span className="text-[14px] text-neutral-600">Dashboard</span>
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Main Content */}
            <div className="flex-1">

                {/* Content */}
                <div className="flex flex-col gap-4 px-4 pb-24 pt-2">
                    {/* Stats Card */}
                    <div className="flex h-72 w-full flex-col items-start justify-between rounded-3xl bg-brand-primary px-6 py-6 shadow-lg bg-[url('https://res.cloudinary.com/subframe/image/upload/v1764752654/uploads/13740/v9f2hoymuwi5cbdl0pd0.png')] bg-cover bg-center">
                        <div className="flex flex-col items-start gap-2">
                            <span className="text-[16px] font-light text-white/70">
                                Total Paid Requests
                            </span>
                            <span className="text-[32px] font-medium tracking-tight text-white">
                                $9,880
                            </span>
                        </div>
                        <div className="flex w-full items-start justify-between">
                            <div className="flex flex-col items-start gap-1">
                                <div className="flex items-center gap-2">
                                    <span className="text-[28px] font-medium tracking-tight text-white">
                                        $1,980
                                    </span>
                                    <div className="rounded-full bg-[#3f0a4d] px-2 py-0.5">
                                        <span className="text-[15px] font-medium text-warning-300">
                                            +5%
                                        </span>
                                    </div>
                                </div>
                                <span className="text-[16px] font-light text-white/70">
                                    Expected Revenue
                                </span>
                            </div>
                            <div className="flex flex-col items-start gap-1">
                                <div className="flex items-center gap-2">
                                    <span className="text-[28px] font-medium tracking-tight text-white">
                                        $5k/m
                                    </span>
                                    <div className="rounded-full bg-[#3f0a4d] px-2 py-0.5">
                                        <span className="text-[15px] font-medium text-warning-300">
                                            +9%
                                        </span>
                                    </div>
                                </div>
                                <span className="text-[16px] font-light text-white/70">
                                    Subscriptions
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex w-full gap-4">
                        <div className="flex grow flex-col items-center justify-center gap-2 rounded-2xl bg-white px-4 py-4 shadow-lg">
                            <img
                                className="h-7 w-7"
                                src="https://res.cloudinary.com/subframe/image/upload/v1764753905/uploads/13740/iys4kmzutftmmr4b9tnz.svg"
                                alt="New Request"
                            />
                            <span className="text-[16px] font-normal tracking-tight text-neutral-800">
                                New Request
                            </span>
                        </div>
                        <div className="flex grow flex-col items-center justify-center gap-2 rounded-2xl bg-white px-4 py-4 shadow-lg">
                            <img
                                className="h-7 w-7"
                                src="https://res.cloudinary.com/subframe/image/upload/v1764754199/uploads/13740/almo5zrjjqsq6wumgduo.svg"
                                alt="Update Contract"
                            />
                            <span className="text-[16px] font-normal tracking-tight text-neutral-800">
                                Update Contract
                            </span>
                        </div>
                    </div>

                    {/* Activity Section */}
                    <div className="flex flex-col w-full rounded-2xl bg-white px-5 pt-2 pb-3 shadow-lg">
                        {/* Header */}
                        <div className="flex w-full items-center justify-between border-b border-neutral-100 py-2">
                            <span className="text-[17px] font-light text-neutral-400">
                                Activity
                            </span>
                            <div className="rounded-full bg-neutral-100 px-3.5 py-0.5">
                                <span className="text-[16px] font-normal text-neutral-800">
                                    View All
                                </span>
                            </div>
                        </div>

                        {/* Activity Items */}
                        <ActivityItem
                            title="Quote Paid"
                            time="8:34pm"
                            name="Thompson.M"
                            amount="+$5300"
                            status="Complete"
                            statusColor="green"
                        />
                        <ActivityItem
                            title="Re Subscribed"
                            time="9:00pm"
                            name="Jameson.Y"
                            amount="+$43"
                        />
                        <ActivityItem
                            title="Quote Paid"
                            time="8:34pm"
                            name="Thompson.M"
                            amount="+$5300"
                            status="Partial"
                            statusColor="purple"
                        />
                        <ActivityItem
                            title="Rejected"
                            time="Yesterday"
                            name="Thompson.M"
                            amount="$5300"
                            amountColor="warning"
                            action="Message"
                        />
                        <ActivityItem
                            title="Quote Paid"
                            time="9/11"
                            name="Thompson.M"
                            amount="+$5300"
                            status="Complete"
                            statusColor="green"
                        />
                        <ActivityItem
                            title="New Subscriber"
                            time="12/11"
                            name="Thompson.M"
                            amount="+$53"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

function ActivityItem({
    title,
    time,
    name,
    amount,
    amountColor = "brand",
    status,
    statusColor,
    action
}: {
    title: string;
    time: string;
    name: string;
    amount: string;
    amountColor?: "brand" | "warning";
    status?: string;
    statusColor?: "green" | "purple";
    action?: string;
}) {
    return (
        <div className="flex w-full items-center justify-between border-b border-neutral-100 py-2.5">
            <div className="flex flex-col items-start gap-1">
                <span className="text-[18px] font-normal tracking-tight text-neutral-900">
                    {title}
                </span>
                <div className="flex items-center gap-2">
                    <span className="text-[14px] font-light text-neutral-400">
                        {time} - {name}
                    </span>
                    <span className={`text-[16px] font-semibold ${amountColor === "warning" ? "text-warning-500" : "text-brand-900"}`}>
                        {amount}
                    </span>
                </div>
            </div>
            {status && (
                <div className={`rounded-full border px-3 py-0.5 ${
                    statusColor === "green"
                        ? "border-green-600"
                        : "border-brand-primary"
                }`}>
                    <span className={`text-[14px] font-normal ${
                        statusColor === "green"
                            ? "text-green-700"
                            : "text-neutral-800"
                    }`}>
                        {status}
                    </span>
                </div>
            )}
            {action && (
                <div className="rounded-full bg-neutral-900 px-3.5 py-1.5">
                    <span className="text-[16px] font-normal text-white">
                        {action}
                    </span>
                </div>
            )}
        </div>
    );
}

export default Home;
