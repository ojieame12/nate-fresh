"use client";

import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft,
    Briefcase,
    Clock,
    Check,
    DownloadSimple,
    PaperPlaneTilt,
    DotsThree,
    Trash,
    Bell,
    X,
    Copy,
    Receipt,
    CalendarBlank,
    User,
    Buildings
} from "@phosphor-icons/react";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
    medium: () => Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}),
};

// Mock invoice data
const mockInvoice = {
    id: 'INV-1042',
    client: {
        name: 'Thompson Marketing Inc.',
        contactName: 'Michael Thompson',
        email: 'michael@thompsonmarketing.com',
        phone: '+1 555 987 6543'
    },
    project: {
        title: 'Website Redesign',
        description: 'Complete redesign of company website including new branding, responsive design, and CMS integration.'
    },
    lineItems: [
        { id: 1, description: 'UI/UX Design', quantity: 40, rate: 75, total: 3000 },
        { id: 2, description: 'Frontend Development', quantity: 60, rate: 85, total: 5100 },
        { id: 3, description: 'CMS Integration', quantity: 20, rate: 90, total: 1800 },
    ],
    subtotal: 9900,
    tax: 0,
    total: 5300,
    paid: 5300,
    remaining: 0,
    status: 'complete' as 'pending' | 'complete' | 'overdue',
    paymentTerms: 'Net 30',
    createdAt: 'Nov 15, 2024',
    dueDate: 'Dec 15, 2024',
    paidAt: 'Dec 7, 2024',
    timeline: [
        { id: 1, event: 'Payment Received', date: 'Dec 7, 2024', time: '8:34 PM', amount: '$5,300' },
        { id: 2, event: 'Reminder Sent', date: 'Dec 5, 2024', time: '10:00 AM' },
        { id: 3, event: 'Invoice Viewed', date: 'Nov 20, 2024', time: '3:45 PM' },
        { id: 4, event: 'Invoice Sent', date: 'Nov 15, 2024', time: '2:30 PM' },
    ]
};

function FreelancerActivityDetail() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [showOptions, setShowOptions] = useState(false);
    const [activeTab, setActiveTab] = useState<'details' | 'timeline'>('details');

    const getStatusBadge = () => {
        switch (mockInvoice.status) {
            case 'pending':
                return (
                    <div className="rounded-full bg-amber-100 px-3 py-1">
                        <span className="text-[13px] font-medium text-amber-700">Pending</span>
                    </div>
                );
            case 'complete':
                return (
                    <div className="flex items-center gap-1 rounded-full bg-green-100 px-3 py-1">
                        <Check size={14} weight="bold" className="text-green-600" />
                        <span className="text-[13px] font-medium text-green-700">Paid</span>
                    </div>
                );
            case 'overdue':
                return (
                    <div className="rounded-full bg-red-100 px-3 py-1">
                        <span className="text-[13px] font-medium text-red-700">Overdue</span>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="fixed inset-0 flex flex-col bg-neutral-50">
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
                        <Briefcase size={20} weight="fill" className="text-brand-primary" />
                        <span className="text-[17px] font-medium text-neutral-900">Invoice</span>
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
                {/* Invoice Header Card */}
                <div className="px-5 py-4">
                    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                        <div className="bg-gradient-to-br from-brand-primary to-brand-700 px-5 py-5">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2 bg-white/20 rounded-full px-3 py-1">
                                    <Receipt size={14} className="text-white" />
                                    <span className="text-[13px] text-white font-medium">{mockInvoice.id}</span>
                                </div>
                                {getStatusBadge()}
                            </div>
                            <h2 className="text-[20px] font-medium text-white mb-1">
                                {mockInvoice.project.title}
                            </h2>
                            <p className="text-[14px] text-white/70 mb-4">
                                {mockInvoice.client.name}
                            </p>
                            <div className="flex items-end justify-between">
                                <div>
                                    <span className="text-[13px] text-white/50 block">Total Amount</span>
                                    <span className="text-[36px] font-light text-white">
                                        ${mockInvoice.total.toLocaleString()}
                                    </span>
                                </div>
                                {mockInvoice.status === 'complete' && (
                                    <div className="flex items-center gap-1.5 bg-green-500 rounded-full px-3 py-1.5">
                                        <Check size={14} weight="bold" className="text-white" />
                                        <span className="text-[12px] font-medium text-white">Paid in Full</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Quick Info */}
                        <div className="grid grid-cols-2 divide-x divide-neutral-100 border-b border-neutral-100">
                            <div className="p-4">
                                <span className="text-[12px] text-neutral-500 block mb-1">Created</span>
                                <span className="text-[14px] font-medium text-neutral-900">{mockInvoice.createdAt}</span>
                            </div>
                            <div className="p-4">
                                <span className="text-[12px] text-neutral-500 block mb-1">
                                    {mockInvoice.status === 'complete' ? 'Paid On' : 'Due Date'}
                                </span>
                                <span className="text-[14px] font-medium text-neutral-900">
                                    {mockInvoice.status === 'complete' ? mockInvoice.paidAt : mockInvoice.dueDate}
                                </span>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="flex border-b border-neutral-100">
                            <button
                                onClick={() => setActiveTab('details')}
                                className={`flex-1 py-3 text-center text-[14px] font-medium transition-colors ${
                                    activeTab === 'details'
                                        ? 'text-brand-primary border-b-2 border-brand-primary'
                                        : 'text-neutral-500'
                                }`}
                            >
                                Details
                            </button>
                            <button
                                onClick={() => setActiveTab('timeline')}
                                className={`flex-1 py-3 text-center text-[14px] font-medium transition-colors ${
                                    activeTab === 'timeline'
                                        ? 'text-brand-primary border-b-2 border-brand-primary'
                                        : 'text-neutral-500'
                                }`}
                            >
                                Timeline
                            </button>
                        </div>

                        {/* Tab Content */}
                        <div className="p-4">
                            {activeTab === 'details' ? (
                                <div className="space-y-6">
                                    {/* Client Info */}
                                    <div>
                                        <h3 className="text-[12px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                                            Client
                                        </h3>
                                        <div className="flex items-start gap-3">
                                            <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center">
                                                <Buildings size={20} className="text-brand-primary" />
                                            </div>
                                            <div>
                                                <span className="text-[15px] font-medium text-neutral-900 block">
                                                    {mockInvoice.client.name}
                                                </span>
                                                <span className="text-[13px] text-neutral-500">
                                                    {mockInvoice.client.contactName}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Line Items */}
                                    <div>
                                        <h3 className="text-[12px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                                            Line Items
                                        </h3>
                                        <div className="space-y-2">
                                            {mockInvoice.lineItems.map((item) => (
                                                <div key={item.id} className="flex items-center justify-between py-2 border-b border-neutral-100">
                                                    <div>
                                                        <span className="text-[14px] text-neutral-900 block">{item.description}</span>
                                                        <span className="text-[12px] text-neutral-500">
                                                            {item.quantity} hrs × ${item.rate}/hr
                                                        </span>
                                                    </div>
                                                    <span className="text-[14px] font-medium text-neutral-900">
                                                        ${item.total.toLocaleString()}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="flex items-center justify-between pt-3 mt-2 border-t border-neutral-200">
                                            <span className="text-[15px] font-medium text-neutral-900">Total</span>
                                            <span className="text-[18px] font-semibold text-neutral-900">
                                                ${mockInvoice.total.toLocaleString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {mockInvoice.timeline.map((event, index) => (
                                        <div key={event.id} className="flex gap-4">
                                            <div className="flex flex-col items-center">
                                                <div className={`w-3 h-3 rounded-full ${
                                                    index === 0 ? 'bg-green-500' : 'bg-neutral-300'
                                                }`} />
                                                {index < mockInvoice.timeline.length - 1 && (
                                                    <div className="w-0.5 h-full bg-neutral-200 mt-1" />
                                                )}
                                            </div>
                                            <div className="flex-1 pb-4">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-[14px] font-medium text-neutral-900">{event.event}</span>
                                                    {event.amount && (
                                                        <span className="text-[14px] font-semibold text-green-600">{event.amount}</span>
                                                    )}
                                                </div>
                                                <span className="text-[12px] text-neutral-500">
                                                    {event.date} at {event.time}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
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
                        onClick={() => haptic.light()}
                        className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-neutral-100 text-neutral-700"
                    >
                        <DownloadSimple size={20} weight="bold" />
                        <span className="text-[15px] font-medium">Download PDF</span>
                    </button>
                    {mockInvoice.status !== 'complete' && (
                        <button
                            onClick={() => haptic.medium()}
                            className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-brand-primary text-white"
                        >
                            <Bell size={20} weight="bold" />
                            <span className="text-[15px] font-medium">Send Reminder</span>
                        </button>
                    )}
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
                                        <Copy size={22} className="text-neutral-700" />
                                        <span className="text-[16px] text-neutral-900">Duplicate Invoice</span>
                                    </button>
                                    <button className="flex items-center gap-4 w-full py-3 text-left">
                                        <PaperPlaneTilt size={22} className="text-neutral-700" />
                                        <span className="text-[16px] text-neutral-900">Resend Invoice</span>
                                    </button>
                                    <button className="flex items-center gap-4 w-full py-3 text-left">
                                        <Trash size={22} className="text-red-500" />
                                        <span className="text-[16px] text-red-500">Delete Invoice</span>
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

export default FreelancerActivityDetail;
