"use client";

import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft,
    Repeat,
    Check,
    CalendarBlank,
    User,
    Pause,
    Play,
    DotsThree,
    Trash,
    X,
    CurrencyDollar,
    Clock,
    ChartLine
} from "@phosphor-icons/react";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
    medium: () => Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}),
};

// Mock subscription data
const mockSubscription = {
    id: 'act-2',
    subscriber: {
        name: 'Jameson York',
        email: 'jameson@email.com',
        since: 'Oct 15, 2024'
    },
    plan: {
        name: 'Monthly Consulting',
        description: 'Monthly strategy consulting and support sessions',
        amount: 43,
        interval: 'month'
    },
    status: 'active' as 'active' | 'cancelled',
    nextBilling: 'Jan 7, 2025',
    totalCollected: 129,
    paymentsCount: 3,
    payments: [
        { id: 1, date: 'Dec 7, 2024', amount: 43, status: 'success' },
        { id: 2, date: 'Nov 7, 2024', amount: 43, status: 'success' },
        { id: 3, date: 'Oct 15, 2024', amount: 43, status: 'success' },
    ],
    timeline: [
        { id: 1, event: 'Payment Received', date: 'Dec 7, 2024', time: '9:00 PM', amount: '$43' },
        { id: 2, event: 'Payment Received', date: 'Nov 7, 2024', time: '9:00 AM', amount: '$43' },
        { id: 3, event: 'Subscription Started', date: 'Oct 15, 2024', time: '2:00 PM', amount: '$43' },
    ]
};

function SubscriptionActivityDetail() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [showOptions, setShowOptions] = useState(false);
    const [isPaused, setIsPaused] = useState(false);

    const getStatusBadge = () => {
        if (isPaused) {
            return (
                <div className="flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1">
                    <Pause size={14} weight="fill" className="text-amber-600" />
                    <span className="text-[13px] font-medium text-amber-700">Paused</span>
                </div>
            );
        }
        switch (mockSubscription.status) {
            case 'active':
                return (
                    <div className="flex items-center gap-1 rounded-full bg-green-100 px-3 py-1">
                        <Check size={14} weight="bold" className="text-green-600" />
                        <span className="text-[13px] font-medium text-green-700">Active</span>
                    </div>
                );
            case 'cancelled':
                return (
                    <div className="rounded-full bg-neutral-200 px-3 py-1">
                        <span className="text-[13px] font-medium text-neutral-600">Cancelled</span>
                    </div>
                );
            default:
                return null;
        }
    };

    const togglePause = () => {
        haptic.medium();
        setIsPaused(!isPaused);
    };

    return (
        <div className="absolute inset-0 flex flex-col bg-neutral-50">
            {/* Header */}
            <div className="flex-none bg-white border-b border-neutral-100 px-5" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
                <div className="flex items-center justify-between py-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center"
                    >
                        <ArrowLeft size={20} className="text-neutral-700" />
                    </button>
                    <div className="flex items-center gap-2">
                        <Repeat size={20} weight="fill" className="text-emerald-500" />
                        <span className="text-[17px] font-medium text-neutral-900">Subscription</span>
                    </div>
                    <button
                        onClick={() => setShowOptions(true)}
                        className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center"
                    >
                        <DotsThree size={20} weight="bold" className="text-neutral-700" />
                    </button>
                </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto">
                {/* Subscription Header Card */}
                <div className="px-5 py-4">
                    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 px-5 py-5">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2 bg-white/20 rounded-full px-3 py-1">
                                    <Repeat size={14} className="text-white" />
                                    <span className="text-[13px] text-white font-medium">
                                        {mockSubscription.plan.interval}ly
                                    </span>
                                </div>
                                {getStatusBadge()}
                            </div>
                            <h2 className="text-[20px] font-medium text-white mb-1">
                                {mockSubscription.plan.name}
                            </h2>
                            <p className="text-[14px] text-white/70 mb-4">
                                {mockSubscription.subscriber.name}
                            </p>
                            <div className="flex items-end justify-between">
                                <div>
                                    <span className="text-[13px] text-white/50 block">Per {mockSubscription.plan.interval}</span>
                                    <span className="text-[36px] font-light text-white">
                                        ${mockSubscription.plan.amount}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-3 divide-x divide-neutral-100 border-b border-neutral-100">
                            <div className="p-4 text-center">
                                <span className="text-[20px] font-semibold text-neutral-900 block">
                                    ${mockSubscription.totalCollected}
                                </span>
                                <span className="text-[11px] text-neutral-500">Total Collected</span>
                            </div>
                            <div className="p-4 text-center">
                                <span className="text-[20px] font-semibold text-neutral-900 block">
                                    {mockSubscription.paymentsCount}
                                </span>
                                <span className="text-[11px] text-neutral-500">Payments</span>
                            </div>
                            <div className="p-4 text-center">
                                <span className="text-[20px] font-semibold text-emerald-600 block">
                                    Active
                                </span>
                                <span className="text-[11px] text-neutral-500">Since Oct</span>
                            </div>
                        </div>

                        {/* Details */}
                        <div className="p-4 space-y-5">
                            {/* Next Billing */}
                            <div className="flex items-center justify-between p-4 rounded-2xl bg-emerald-50">
                                <div className="flex items-center gap-3">
                                    <CalendarBlank size={24} className="text-emerald-600" />
                                    <div>
                                        <span className="text-[13px] text-emerald-700 block">Next Billing</span>
                                        <span className="text-[16px] font-medium text-emerald-900">{mockSubscription.nextBilling}</span>
                                    </div>
                                </div>
                                <span className="text-[18px] font-semibold text-emerald-700">
                                    ${mockSubscription.plan.amount}
                                </span>
                            </div>

                            {/* Subscriber Info */}
                            <div>
                                <h3 className="text-[12px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                                    Subscriber
                                </h3>
                                <div className="flex items-start gap-3">
                                    <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                                        <User size={20} className="text-emerald-600" />
                                    </div>
                                    <div>
                                        <span className="text-[15px] font-medium text-neutral-900 block">
                                            {mockSubscription.subscriber.name}
                                        </span>
                                        <span className="text-[13px] text-neutral-500">
                                            Member since {mockSubscription.subscriber.since}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Plan Description */}
                            <div>
                                <h3 className="text-[12px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                                    Plan Details
                                </h3>
                                <p className="text-[15px] text-neutral-700 leading-relaxed">
                                    {mockSubscription.plan.description}
                                </p>
                            </div>

                            {/* Payment History */}
                            <div>
                                <h3 className="text-[12px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                                    Payment History
                                </h3>
                                <div className="space-y-2">
                                    {mockSubscription.payments.map((payment) => (
                                        <div key={payment.id} className="flex items-center justify-between py-2 border-b border-neutral-100">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                                                    <Check size={14} weight="bold" className="text-green-600" />
                                                </div>
                                                <span className="text-[14px] text-neutral-900">{payment.date}</span>
                                            </div>
                                            <span className="text-[14px] font-medium text-green-600">
                                                +${payment.amount}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Spacer */}
                <div className="h-24" />
            </div>

            {/* Bottom Actions */}
            <div
                className="flex-none bg-white border-t border-neutral-100 px-5 pt-4"
                style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 16px)' }}
            >
                <div className="flex gap-3">
                    <button
                        onClick={togglePause}
                        className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl ${
                            isPaused
                                ? 'bg-emerald-500 text-white'
                                : 'bg-neutral-100 text-neutral-700'
                        }`}
                    >
                        {isPaused ? (
                            <>
                                <Play size={20} weight="fill" />
                                <span className="text-[15px] font-medium">Resume</span>
                            </>
                        ) : (
                            <>
                                <Pause size={20} weight="fill" />
                                <span className="text-[15px] font-medium">Pause</span>
                            </>
                        )}
                    </button>
                    <button
                        onClick={() => haptic.light()}
                        className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-neutral-100 text-neutral-700"
                    >
                        <ChartLine size={20} weight="bold" />
                        <span className="text-[15px] font-medium">Analytics</span>
                    </button>
                </div>
            </div>

            {/* Options Menu */}
            <AnimatePresence>
                {showOptions && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowOptions(false)}
                            className="fixed inset-0 bg-black/50"
                            style={{ zIndex: 10000 }}
                        />
                        <motion.div
                            initial={{ y: '100%' }}
                            animate={{ y: 0 }}
                            exit={{ y: '100%' }}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl"
                            style={{ paddingBottom: 'env(safe-area-inset-bottom)', zIndex: 10001 }}
                        >
                            <div className="p-5">
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-[18px] font-medium text-neutral-900">Options</span>
                                    <button onClick={() => setShowOptions(false)}>
                                        <X size={24} className="text-neutral-500" />
                                    </button>
                                </div>
                                <div className="space-y-2">
                                    <button className="flex items-center gap-4 w-full py-3 text-left">
                                        <CurrencyDollar size={22} className="text-neutral-700" />
                                        <span className="text-[16px] text-neutral-900">Change Price</span>
                                    </button>
                                    <button className="flex items-center gap-4 w-full py-3 text-left">
                                        <Clock size={22} className="text-neutral-700" />
                                        <span className="text-[16px] text-neutral-900">Change Billing Date</span>
                                    </button>
                                    <button className="flex items-center gap-4 w-full py-3 text-left">
                                        <Trash size={22} className="text-red-500" />
                                        <span className="text-[16px] text-red-500">Cancel Subscription</span>
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}

export default SubscriptionActivityDetail;
