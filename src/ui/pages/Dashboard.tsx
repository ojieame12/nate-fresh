"use client";

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    Gear,
    CreditCard,
    ClockCounterClockwise,
    Question,
    SignOut,
    Bell,
    Check,
    CurrencyDollar,
    X,
    ListChecks,
    FileText,
    UsersThree,
    Briefcase,
    Repeat,
    Camera,
    Code,
    CookingPot,
    CaretRight
} from "@phosphor-icons/react";

function Dashboard() {
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [notificationsOpen, setNotificationsOpen] = useState(false);

    const menuItems = [
        { id: 'preview', title: 'Client Quote Preview', subtitle: 'The polished client view', icon: Briefcase, path: '/request' },
        { id: 'clients', title: 'Clients', subtitle: 'Manage your clients', icon: UsersThree, path: '/clients' },
        { id: 'contracts', title: 'Contracts & Documents', subtitle: 'View all contracts', icon: FileText, path: '/contracts' },
        { id: 'payment', title: 'Payment Methods', subtitle: 'Cards & bank accounts', icon: CreditCard, path: '/settings/payments' },
        { id: 'history', title: 'Transaction History', subtitle: 'All your payments', icon: ClockCounterClockwise, path: '/settings/history' },
        { id: 'settings', title: 'Settings', subtitle: 'Account & preferences', icon: Gear, path: '/profile' },
        { id: 'help', title: 'Help & Support', subtitle: 'FAQ & contact us', icon: Question, path: '/settings/help' },
    ];

    const notifications = [
        { id: 1, type: 'payment', title: 'Payment Received', desc: 'Temi sent you $180 for Brazilian Lace Wig', time: '2m ago', read: false },
        { id: 2, type: 'request', title: 'Quote Accepted', desc: 'Michael accepted your plumbing quote', time: '1h ago', read: false },
        { id: 3, type: 'subscription', title: 'Subscription Due', desc: 'Monthly payment from James due tomorrow', time: '3h ago', read: true },
        { id: 4, type: 'payment', title: 'Payment Received', desc: 'Thompson.M paid $5,300', time: 'Yesterday', read: true },
        { id: 5, type: 'request', title: 'New Request', desc: 'Sarah wants to split dinner - $45', time: 'Yesterday', read: true },
    ];

    return (
        <div className="absolute inset-0 flex flex-col bg-white overflow-y-auto">
            {/* STICKY TOP NAV */}
            <div
                className="sticky top-0 left-0 right-0 bg-white/80 backdrop-blur-xl z-10"
                style={{ paddingTop: 'env(safe-area-inset-top)' }}
            >
                <div className="flex items-center justify-between px-4 py-2">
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
                    <div
                        onClick={() => setNotificationsOpen(true)}
                        className="w-12 h-12 flex items-center justify-center rounded-xl active:bg-neutral-100 relative"
                    >
                        <Bell size={24} weight="regular" className="text-neutral-900" />
                        {/* Notification dot */}
                        <div className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white" />
                    </div>
                </div>
            </div>

            {/* Slide-out Menu */}
            <AnimatePresence>
                {menuOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setMenuOpen(false)}
                            className="fixed inset-0 bg-black/50"
                            style={{ zIndex: 10000 }}
                        />
                        <motion.div
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            className="fixed left-0 top-0 bottom-0 w-[280px] bg-white shadow-2xl rounded-r-3xl flex flex-col"
                            style={{ paddingTop: 'env(safe-area-inset-top)', zIndex: 10001 }}
                        >
                            {/* Fixed Header */}
                            <div className="flex items-center justify-between p-4 pb-2 flex-shrink-0">
                                <span className="text-[20px] font-medium text-neutral-900">Menu</span>
                                <button onClick={() => setMenuOpen(false)} className="w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center">
                                    <X size={16} weight="bold" className="text-neutral-500" />
                                </button>
                            </div>
                            {/* Scrollable Content */}
                            <div className="flex-1 overflow-y-auto px-4 pb-4" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 16px)' }}>
                                <div className="flex flex-col">
                                    {menuItems.map((item) => (
                                        <button
                                            key={item.id}
                                            onClick={() => { setMenuOpen(false); navigate(item.path); }}
                                            className="flex items-center gap-3 py-3 text-left transition-colors active:bg-neutral-50 w-full"
                                        >
                                            <item.icon size={22} weight="regular" className="text-neutral-900" />
                                            <div className="flex flex-col">
                                                <span className="text-[15px] font-medium text-neutral-900">{item.title}</span>
                                                <span className="text-[12px] text-neutral-500">{item.subtitle}</span>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                                <div className="h-px bg-neutral-200 my-3" />
                                {/* Demo Showcase Section */}
                                <div className="mb-3">
                                    <span className="text-[11px] font-medium text-neutral-400 uppercase tracking-wide">
                                        Demo Showcase
                                    </span>
                                    <div className="flex flex-col gap-1 mt-2">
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
                                                className="flex items-center gap-3 py-2 text-left active:bg-neutral-50 w-full"
                                            >
                                                <demo.Icon size={20} weight="regular" className="text-neutral-600" />
                                                <div className="flex flex-col">
                                                    <span className="text-[14px] font-medium text-neutral-800">{demo.label}</span>
                                                    <span className="text-[11px] text-neutral-400">{demo.desc}</span>
                                                </div>
                                                <CaretRight size={16} weight="regular" className="ml-auto text-neutral-300" />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="h-px bg-neutral-200 my-3" />
                                <button onClick={() => { setMenuOpen(false); }} className="flex items-center gap-3 py-3 text-left w-full active:bg-red-50">
                                    <SignOut size={22} weight="regular" className="text-red-600" />
                                    <span className="text-[15px] font-medium text-red-600">Sign Out</span>
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Notifications Panel */}
            <AnimatePresence>
                {notificationsOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setNotificationsOpen(false)}
                            className="fixed inset-0 bg-black/50"
                            style={{ zIndex: 10000 }}
                        />
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            className="fixed right-0 top-0 bottom-0 w-[320px] bg-white shadow-2xl rounded-l-3xl"
                            style={{ paddingTop: 'env(safe-area-inset-top)', zIndex: 10001 }}
                        >
                            <div className="p-4 h-full flex flex-col">
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-[20px] font-medium text-neutral-900">Notifications</span>
                                    <button onClick={() => setNotificationsOpen(false)} className="w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center">
                                        <X size={16} weight="bold" className="text-neutral-500" />
                                    </button>
                                </div>
                                <div className="flex-1 overflow-y-auto">
                                    <div className="flex flex-col">
                                        {notifications.map((notif) => (
                                            <div
                                                key={notif.id}
                                                className={`py-3 transition-colors ${notif.read ? '' : 'bg-brand-50 -mx-4 px-4'}`}
                                            >
                                                <div className="flex items-start gap-3">
                                                    <div className="flex-shrink-0 pt-0.5">
                                                        {notif.type === 'payment' && <CurrencyDollar size={22} weight="regular" className="text-neutral-900" />}
                                                        {notif.type === 'request' && <Check size={22} weight="bold" className="text-neutral-900" />}
                                                        {notif.type === 'subscription' && <ClockCounterClockwise size={22} weight="regular" className="text-neutral-900" />}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center justify-between gap-2">
                                                            <span className="text-[14px] font-medium text-neutral-900">{notif.title}</span>
                                                            <span className="text-[12px] text-neutral-400 flex-shrink-0">{notif.time}</span>
                                                        </div>
                                                        <p className="text-[13px] text-neutral-500 mt-0.5 line-clamp-2">{notif.desc}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="pt-3 border-t border-neutral-100">
                                    <button className="w-full py-2.5 text-center text-[14px] font-medium text-brand-primary">
                                        Mark all as read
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
                <div className="flex flex-col gap-4 px-4 pb-24">
                    {/* Stats Card */}
                    <div className="flex h-52 w-full flex-col items-start justify-between rounded-3xl bg-brand-primary px-6 py-5 shadow-lg bg-[url('https://res.cloudinary.com/subframe/image/upload/v1764752654/uploads/13740/v9f2hoymuwi5cbdl0pd0.png')] bg-cover bg-center">
                        <div className="flex flex-col items-start gap-1">
                            <span className="text-[14px] font-light text-white/70">
                                Total Paid Requests
                            </span>
                            <span className="text-[32px] font-bold tracking-tight text-white">
                                $9,880
                            </span>
                        </div>
                        <div className="flex w-full items-start justify-between">
                            <div className="flex flex-col items-start gap-0.5">
                                <div className="flex items-center gap-2">
                                    <span className="text-[24px] font-bold tracking-tight text-white">
                                        $1,980
                                    </span>
                                    <div className="rounded-full bg-[#3f0a4d] px-2 py-0.5">
                                        <span className="text-[13px] font-bold text-warning-300">
                                            +5%
                                        </span>
                                    </div>
                                </div>
                                <span className="text-[13px] font-light text-white/70">
                                    Expected Revenue
                                </span>
                            </div>
                            <div className="flex flex-col items-start gap-0.5">
                                <div className="flex items-center gap-2">
                                    <span className="text-[24px] font-bold tracking-tight text-white">
                                        $5k/m
                                    </span>
                                    <div className="rounded-full bg-[#3f0a4d] px-2 py-0.5">
                                        <span className="text-[13px] font-bold text-warning-300">
                                            +9%
                                        </span>
                                    </div>
                                </div>
                                <span className="text-[13px] font-light text-white/70">
                                    Subscriptions
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex w-full gap-4">
                        <button
                            onClick={() => navigate('/new-request')}
                            className="flex grow flex-col items-center justify-center gap-2 rounded-2xl bg-white px-4 py-4 shadow-lg active:bg-neutral-50"
                        >
                            <img
                                className="h-7 w-7"
                                src="https://res.cloudinary.com/subframe/image/upload/v1764753905/uploads/13740/iys4kmzutftmmr4b9tnz.svg"
                                alt="New Request"
                            />
                            <span className="text-[16px] font-normal tracking-tight text-neutral-800">
                                New Request
                            </span>
                        </button>
                        <button
                            onClick={() => navigate('/view-requests')}
                            className="flex grow flex-col items-center justify-center gap-2 rounded-2xl bg-white px-4 py-4 shadow-lg active:bg-neutral-50"
                        >
                            <ListChecks size={28} weight="regular" className="text-neutral-900" />
                            <span className="text-[16px] font-normal tracking-tight text-neutral-800">
                                View Requests
                            </span>
                        </button>
                    </div>

                    {/* Activity Section */}
                    <div className="flex flex-col w-full rounded-2xl bg-white px-5 pt-2 pb-3 shadow-lg">
                        {/* Header */}
                        <div className="flex w-full items-center justify-between border-b border-neutral-100 py-2">
                            <span className="text-[17px] font-light text-neutral-400">
                                Activity
                            </span>
                            <button
                                onClick={() => navigate('/all-activity')}
                                className="rounded-full bg-neutral-100 px-3.5 py-0.5 active:bg-neutral-200"
                            >
                                <span className="text-[16px] font-normal text-neutral-800">
                                    View All
                                </span>
                            </button>
                        </div>

                        {/* Activity Items */}
                        <ActivityItem
                            type="freelancer"
                            title="Invoice Paid"
                            time="8:34pm"
                            name="Thompson.M"
                            amount="+$5,300"
                            action="View"
                            onClick={() => navigate('/activity/freelancer/act-1')}
                        />
                        <ActivityItem
                            type="subscription"
                            title="Re-Subscribed"
                            time="9:00pm"
                            name="Jameson.Y"
                            amount="+$43"
                            action="View"
                            onClick={() => navigate('/activity/subscription/act-2')}
                        />
                        <ActivityItem
                            type="freelancer"
                            title="Invoice Sent"
                            time="9/11"
                            name="Acme Corp"
                            amount="$2,400"
                            action="Remind"
                            onClick={() => navigate('/activity/freelancer/act-5')}
                        />
                        <ActivityItem
                            type="subscription"
                            title="New Subscriber"
                            time="12/11"
                            name="Sarah.K"
                            amount="+$53"
                            action="View"
                            onClick={() => navigate('/activity/subscription/act-6')}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

type ActivityType = 'freelancer' | 'subscription';

function ActivityItem({
    type,
    title,
    time,
    name,
    amount,
    action,
    onClick
}: {
    type: ActivityType;
    title: string;
    time: string;
    name: string;
    amount: string;
    action: string;
    onClick: () => void;
}) {
    const getTypeIcon = () => {
        switch (type) {
            case 'freelancer':
                return <Briefcase size={20} weight="regular" className="text-neutral-700" />;
            case 'subscription':
                return <Repeat size={20} weight="regular" className="text-neutral-700" />;
        }
    };

    return (
        <button
            onClick={onClick}
            className="flex w-full items-center gap-3 border-b border-neutral-100 py-2.5 text-left active:bg-neutral-50"
        >
            {/* Icon - no background */}
            <div className="flex-shrink-0">
                {getTypeIcon()}
            </div>

            {/* Content */}
            <div className="flex-1 flex items-center justify-between">
                <div className="flex flex-col items-start gap-0.5">
                    <span className="text-[17px] font-normal text-neutral-900">
                        {title}
                    </span>
                    <span className="text-[14px] font-light text-neutral-500">
                        {time} · {name}
                    </span>
                </div>
                <div className="flex flex-col items-end gap-0.5">
                    <span className="text-[17px] font-semibold text-neutral-900">
                        {amount}
                    </span>
                    <span className="text-[14px] font-light text-neutral-500">
                        {action}
                    </span>
                </div>
            </div>
        </button>
    );
}

export default Dashboard;
