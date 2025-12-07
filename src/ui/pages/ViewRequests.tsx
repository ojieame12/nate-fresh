"use client";

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft,
    CaretDown,
    Eye,
    Clock,
    Check,
    Warning,
    X,
    Bell,
    CopySimple,
    PaperPlaneTilt,
    Lightning,
    Hourglass,
    CurrencyDollar,
    ChatCircle,
    DotsThree,
    Funnel,
    ArrowsDownUp
} from "@phosphor-icons/react";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
    medium: () => Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}),
};

// Request status types
type RequestStatus =
    | 'draft'
    | 'pending'
    | 'viewed'
    | 'negotiating'
    | 'accepted'
    | 'partial_paid'
    | 'paid'
    | 'completed'
    | 'expired'
    | 'declined';

type RequestType = 'freelancer' | 'casual' | 'informal' | 'subscription';

interface Request {
    id: string;
    title: string;
    clientName: string;
    clientEmail: string;
    amount: number;
    type: RequestType;
    status: RequestStatus;
    createdAt: Date;
    sentAt?: Date;
    viewedAt?: Date;
    expiresAt?: Date;
    paidAmount?: number;
    lastActivity: string;
    needsAttention?: boolean;
    attentionReason?: string;
}

// Mock data
const mockRequests: Request[] = [
    {
        id: '1',
        title: 'Website Redesign Project',
        clientName: 'John Smith',
        clientEmail: 'john@acme.co',
        amount: 3400,
        type: 'freelancer',
        status: 'viewed',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        sentAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        viewedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        expiresAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        lastActivity: 'Viewed 1 day ago',
        needsAttention: false
    },
    {
        id: '2',
        title: 'Logo Design',
        clientName: 'Sarah Lee',
        clientEmail: 'sarah@startup.io',
        amount: 800,
        type: 'freelancer',
        status: 'pending',
        createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
        sentAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
        expiresAt: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
        lastActivity: 'Expires tomorrow',
        needsAttention: true,
        attentionReason: 'Expires tomorrow'
    },
    {
        id: '3',
        title: 'Photography Package',
        clientName: 'Mike Brown',
        clientEmail: 'mike@photos.com',
        amount: 1200,
        type: 'freelancer',
        status: 'partial_paid',
        createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        sentAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        paidAmount: 600,
        lastActivity: 'Deposit received',
        needsAttention: false
    },
    {
        id: '4',
        title: 'Hair Styling',
        clientName: 'Emma Davis',
        clientEmail: 'emma@email.com',
        amount: 150,
        type: 'casual',
        status: 'accepted',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        sentAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        lastActivity: 'Accepted yesterday',
        needsAttention: true,
        attentionReason: 'Awaiting payment'
    },
    {
        id: '5',
        title: 'Monthly Cleaning',
        clientName: 'Tom Wilson',
        clientEmail: 'tom@home.com',
        amount: 200,
        type: 'subscription',
        status: 'paid',
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        paidAmount: 200,
        lastActivity: 'Paid 3 days ago',
        needsAttention: false
    },
    {
        id: '6',
        title: 'Garden Maintenance',
        clientName: 'Lisa Chen',
        clientEmail: 'lisa@garden.com',
        amount: 350,
        type: 'informal',
        status: 'completed',
        createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
        paidAmount: 350,
        lastActivity: 'Completed 2 days ago',
        needsAttention: false
    },
    {
        id: '7',
        title: 'App Consultation',
        clientName: 'Alex Turner',
        clientEmail: 'alex@tech.io',
        amount: 500,
        type: 'freelancer',
        status: 'negotiating',
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
        lastActivity: 'Client requested changes',
        needsAttention: true,
        attentionReason: 'Client message'
    },
    {
        id: '8',
        title: 'Old Project Quote',
        clientName: 'Jane Doe',
        clientEmail: 'jane@old.com',
        amount: 2000,
        type: 'freelancer',
        status: 'expired',
        createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
        expiresAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        lastActivity: 'Expired 5 days ago',
        needsAttention: false
    }
];

// Status config
const statusConfig: Record<RequestStatus, { label: string; color: string; bgColor: string; icon: React.ReactNode }> = {
    draft: { label: 'Draft', color: 'text-neutral-500', bgColor: 'bg-neutral-100', icon: <Clock size={14} /> },
    pending: { label: 'Pending', color: 'text-amber-600', bgColor: 'bg-amber-50', icon: <Hourglass size={14} /> },
    viewed: { label: 'Viewed', color: 'text-blue-600', bgColor: 'bg-blue-50', icon: <Eye size={14} /> },
    negotiating: { label: 'Negotiating', color: 'text-purple-600', bgColor: 'bg-purple-50', icon: <ChatCircle size={14} /> },
    accepted: { label: 'Accepted', color: 'text-green-600', bgColor: 'bg-green-50', icon: <Check size={14} /> },
    partial_paid: { label: 'Deposit Paid', color: 'text-teal-600', bgColor: 'bg-teal-50', icon: <CurrencyDollar size={14} /> },
    paid: { label: 'Paid', color: 'text-success-600', bgColor: 'bg-success-50', icon: <Check size={14} weight="bold" /> },
    completed: { label: 'Completed', color: 'text-success-700', bgColor: 'bg-success-100', icon: <Check size={14} weight="bold" /> },
    expired: { label: 'Expired', color: 'text-neutral-500', bgColor: 'bg-neutral-100', icon: <X size={14} /> },
    declined: { label: 'Declined', color: 'text-red-600', bgColor: 'bg-red-50', icon: <X size={14} /> }
};

type FilterType = 'all' | 'pending' | 'active' | 'completed';

function ViewRequests() {
    const navigate = useNavigate();
    const [filter, setFilter] = useState<FilterType>('all');
    const [showFilterMenu, setShowFilterMenu] = useState(false);

    // Group requests
    const needsAttention = mockRequests.filter(r => r.needsAttention);
    const pending = mockRequests.filter(r => ['draft', 'pending', 'viewed', 'negotiating'].includes(r.status) && !r.needsAttention);
    const active = mockRequests.filter(r => ['accepted', 'partial_paid', 'paid'].includes(r.status) && !r.needsAttention);
    const completed = mockRequests.filter(r => ['completed', 'expired', 'declined'].includes(r.status));

    // Filter based on selection
    const getFilteredRequests = () => {
        switch (filter) {
            case 'pending':
                return { needsAttention: needsAttention.filter(r => ['pending', 'viewed', 'negotiating'].includes(r.status)), pending, active: [], completed: [] };
            case 'active':
                return { needsAttention: needsAttention.filter(r => ['accepted', 'partial_paid'].includes(r.status)), pending: [], active, completed: [] };
            case 'completed':
                return { needsAttention: [], pending: [], active: [], completed };
            default:
                return { needsAttention, pending, active, completed };
        }
    };

    const filtered = getFilteredRequests();

    const handleRequestTap = (request: Request) => {
        haptic.light();
        // Navigate to request detail
        navigate('/request');
    };

    const handleQuickAction = (action: string, request: Request, e: React.MouseEvent) => {
        e.stopPropagation();
        haptic.medium();
        console.log(action, request.id);
        // Handle quick actions
    };

    return (
        <div className="absolute inset-0 flex flex-col bg-neutral-50 overflow-hidden">
            {/* Header */}
            <div className="flex-none bg-white border-b border-neutral-100 px-5" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
                <div className="flex items-center justify-between py-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center"
                    >
                        <ArrowLeft size={20} className="text-neutral-700" />
                    </button>
                    <span className="text-[17px] font-medium text-neutral-900">View Requests</span>
                    <div className="w-10" />
                </div>

                {/* Filters */}
                <div className="flex items-center gap-2 pb-4 overflow-x-auto">
                    {(['all', 'pending', 'active', 'completed'] as FilterType[]).map((f) => (
                        <button
                            key={f}
                            onClick={() => { haptic.light(); setFilter(f); }}
                            className={`px-4 py-2 rounded-full text-[14px] font-medium whitespace-nowrap transition-colors ${
                                filter === f
                                    ? 'bg-neutral-900 text-white'
                                    : 'bg-neutral-100 text-neutral-600'
                            }`}
                        >
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                            {f === 'all' && ` (${mockRequests.length})`}
                            {f === 'pending' && ` (${pending.length + needsAttention.filter(r => ['pending', 'viewed', 'negotiating'].includes(r.status)).length})`}
                            {f === 'active' && ` (${active.length + needsAttention.filter(r => ['accepted', 'partial_paid'].includes(r.status)).length})`}
                            {f === 'completed' && ` (${completed.length})`}
                        </button>
                    ))}
                </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
                {/* Needs Attention Section */}
                {filtered.needsAttention.length > 0 && (
                    <div className="mb-6">
                        <div className="flex items-center gap-2 mb-3">
                            <Lightning size={18} weight="fill" className="text-amber-500" />
                            <span className="text-[14px] font-semibold text-amber-600">Needs Attention</span>
                            <span className="text-[12px] text-amber-500 bg-amber-100 px-2 py-0.5 rounded-full">
                                {filtered.needsAttention.length}
                            </span>
                        </div>
                        <div className="space-y-3">
                            {filtered.needsAttention.map((request) => (
                                <RequestCard
                                    key={request.id}
                                    request={request}
                                    onTap={handleRequestTap}
                                    onQuickAction={handleQuickAction}
                                    highlighted
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* Pending Section */}
                {filtered.pending.length > 0 && (
                    <div className="mb-6">
                        <div className="flex items-center gap-2 mb-3">
                            <Hourglass size={18} className="text-neutral-400" />
                            <span className="text-[14px] font-semibold text-neutral-600">Pending</span>
                            <span className="text-[12px] text-neutral-400 bg-neutral-100 px-2 py-0.5 rounded-full">
                                {filtered.pending.length}
                            </span>
                        </div>
                        <div className="space-y-3">
                            {filtered.pending.map((request) => (
                                <RequestCard
                                    key={request.id}
                                    request={request}
                                    onTap={handleRequestTap}
                                    onQuickAction={handleQuickAction}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* Active Section */}
                {filtered.active.length > 0 && (
                    <div className="mb-6">
                        <div className="flex items-center gap-2 mb-3">
                            <Check size={18} className="text-success-500" />
                            <span className="text-[14px] font-semibold text-neutral-600">Active</span>
                            <span className="text-[12px] text-success-500 bg-success-50 px-2 py-0.5 rounded-full">
                                {filtered.active.length}
                            </span>
                        </div>
                        <div className="space-y-3">
                            {filtered.active.map((request) => (
                                <RequestCard
                                    key={request.id}
                                    request={request}
                                    onTap={handleRequestTap}
                                    onQuickAction={handleQuickAction}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* Completed Section */}
                {filtered.completed.length > 0 && (
                    <div className="mb-6">
                        <div className="flex items-center gap-2 mb-3">
                            <Clock size={18} className="text-neutral-400" />
                            <span className="text-[14px] font-semibold text-neutral-600">Past</span>
                            <span className="text-[12px] text-neutral-400 bg-neutral-100 px-2 py-0.5 rounded-full">
                                {filtered.completed.length}
                            </span>
                        </div>
                        <div className="space-y-3">
                            {filtered.completed.map((request) => (
                                <RequestCard
                                    key={request.id}
                                    request={request}
                                    onTap={handleRequestTap}
                                    onQuickAction={handleQuickAction}
                                    muted
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* Empty State */}
                {filtered.needsAttention.length === 0 &&
                 filtered.pending.length === 0 &&
                 filtered.active.length === 0 &&
                 filtered.completed.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20">
                        <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center mb-4">
                            <CopySimple size={28} className="text-neutral-400" />
                        </div>
                        <span className="text-[17px] font-medium text-neutral-700 mb-1">No requests yet</span>
                        <span className="text-[14px] text-neutral-400">Create your first request to get started</span>
                    </div>
                )}

                {/* Spacer */}
                <div className="h-8" />
            </div>
        </div>
    );
}

// Request Card Component
function RequestCard({
    request,
    onTap,
    onQuickAction,
    highlighted = false,
    muted = false
}: {
    request: Request;
    onTap: (request: Request) => void;
    onQuickAction: (action: string, request: Request, e: React.MouseEvent) => void;
    highlighted?: boolean;
    muted?: boolean;
}) {
    const status = statusConfig[request.status];
    const [showActions, setShowActions] = useState(false);

    // Get quick actions based on status
    const getQuickActions = () => {
        switch (request.status) {
            case 'pending':
            case 'viewed':
                return [
                    { id: 'remind', label: 'Remind', icon: <Bell size={16} /> },
                    { id: 'copy', label: 'Copy Link', icon: <CopySimple size={16} /> }
                ];
            case 'negotiating':
                return [
                    { id: 'review', label: 'Review', icon: <Eye size={16} /> },
                    { id: 'message', label: 'Message', icon: <ChatCircle size={16} /> }
                ];
            case 'accepted':
                return [
                    { id: 'payment', label: 'Send Payment Link', icon: <PaperPlaneTilt size={16} /> }
                ];
            case 'partial_paid':
            case 'paid':
                return [
                    { id: 'track', label: 'Track', icon: <Eye size={16} /> },
                    { id: 'complete', label: 'Mark Complete', icon: <Check size={16} /> }
                ];
            case 'expired':
                return [
                    { id: 'resend', label: 'Resend', icon: <PaperPlaneTilt size={16} /> }
                ];
            default:
                return [];
        }
    };

    const quickActions = getQuickActions();

    return (
        <motion.div
            onClick={() => onTap(request)}
            className={`rounded-2xl p-4 transition-all ${
                highlighted
                    ? 'bg-amber-50 border-2 border-amber-200'
                    : muted
                    ? 'bg-neutral-100'
                    : 'bg-white shadow-sm'
            }`}
            whileTap={{ scale: 0.98 }}
        >
            {/* Attention Badge */}
            {request.needsAttention && request.attentionReason && (
                <div className="flex items-center gap-1.5 mb-2">
                    <Lightning size={14} weight="fill" className="text-amber-500" />
                    <span className="text-[12px] font-medium text-amber-600">{request.attentionReason}</span>
                </div>
            )}

            {/* Header Row */}
            <div className="flex items-start justify-between mb-2">
                <div className="flex-1 min-w-0">
                    <h3 className={`text-[16px] font-medium truncate ${muted ? 'text-neutral-500' : 'text-neutral-900'}`}>
                        {request.title}
                    </h3>
                    <p className={`text-[14px] ${muted ? 'text-neutral-400' : 'text-neutral-500'}`}>
                        {request.clientName}
                    </p>
                </div>
                <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full ${status.bgColor}`}>
                    <span className={status.color}>{status.icon}</span>
                    <span className={`text-[12px] font-medium ${status.color}`}>{status.label}</span>
                </div>
            </div>

            {/* Amount & Progress */}
            <div className="flex items-center justify-between mb-3">
                <span className={`text-[20px] font-semibold ${muted ? 'text-neutral-400' : 'text-neutral-900'}`}>
                    ${request.amount.toLocaleString()}
                </span>
                {request.paidAmount !== undefined && request.paidAmount > 0 && request.paidAmount < request.amount && (
                    <div className="flex items-center gap-2">
                        <div className="w-24 h-1.5 rounded-full bg-neutral-200 overflow-hidden">
                            <div
                                className="h-full bg-teal-500 rounded-full"
                                style={{ width: `${(request.paidAmount / request.amount) * 100}%` }}
                            />
                        </div>
                        <span className="text-[12px] text-neutral-500">
                            ${request.paidAmount.toLocaleString()} paid
                        </span>
                    </div>
                )}
            </div>

            {/* Last Activity */}
            <div className="flex items-center justify-between">
                <span className={`text-[13px] ${muted ? 'text-neutral-400' : 'text-neutral-500'}`}>
                    {request.lastActivity}
                </span>

                {/* Quick Actions */}
                {quickActions.length > 0 && !muted && (
                    <div className="flex items-center gap-2">
                        {quickActions.slice(0, 2).map((action) => (
                            <button
                                key={action.id}
                                onClick={(e) => onQuickAction(action.id, request, e)}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-100 text-neutral-600 hover:bg-neutral-200 transition-colors"
                            >
                                {action.icon}
                                <span className="text-[12px] font-medium">{action.label}</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </motion.div>
    );
}

export default ViewRequests;
