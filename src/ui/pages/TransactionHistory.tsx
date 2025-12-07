"use client";

import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
    ArrowLeft,
    MagnifyingGlass,
    ArrowDown,
    ArrowUp,
    Clock,
    Check,
    X,
    Funnel
} from "@phosphor-icons/react";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
};

type TransactionType = 'received' | 'sent' | 'pending' | 'failed';
type FilterType = 'all' | 'received' | 'sent' | 'pending';

interface Transaction {
    id: string;
    type: TransactionType;
    clientName: string;
    description: string;
    amount: number;
    date: Date;
    status: 'completed' | 'pending' | 'failed';
}

// Mock data
const mockTransactions: Transaction[] = [
    { id: '1', type: 'received', clientName: 'John Kirby', description: 'Website Redesign', amount: 3400, date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), status: 'completed' },
    { id: '2', type: 'received', clientName: 'Sarah Lee', description: 'App Development Deposit', amount: 4250, date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), status: 'completed' },
    { id: '3', type: 'pending', clientName: 'Mike Brown', description: 'Logo Design', amount: 800, date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), status: 'pending' },
    { id: '4', type: 'received', clientName: 'Emma Davis', description: 'Consultation Fee', amount: 150, date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), status: 'completed' },
    { id: '5', type: 'sent', clientName: 'Stripe', description: 'Payout to Bank', amount: 5200, date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), status: 'completed' },
    { id: '6', type: 'received', clientName: 'Alex Martinez', description: 'Monthly Retainer', amount: 2000, date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000), status: 'completed' },
    { id: '7', type: 'failed', clientName: 'Tom Wilson', description: 'Payment Failed', amount: 450, date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), status: 'failed' },
    { id: '8', type: 'received', clientName: 'Lisa Chen', description: 'Photography Package', amount: 700, date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), status: 'completed' },
    { id: '9', type: 'sent', clientName: 'Stripe', description: 'Payout to Bank', amount: 3800, date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), status: 'completed' },
    { id: '10', type: 'received', clientName: 'John Kirby', description: 'Brand Guidelines', amount: 1200, date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000), status: 'completed' },
];

const typeConfig: Record<TransactionType, { icon: React.ReactNode; color: string; bgColor: string }> = {
    received: { icon: <ArrowDown size={16} weight="bold" />, color: 'text-success-600', bgColor: 'bg-success-50' },
    sent: { icon: <ArrowUp size={16} weight="bold" />, color: 'text-blue-600', bgColor: 'bg-blue-50' },
    pending: { icon: <Clock size={16} />, color: 'text-amber-600', bgColor: 'bg-amber-50' },
    failed: { icon: <X size={16} weight="bold" />, color: 'text-red-600', bgColor: 'bg-red-50' }
};

function TransactionHistory() {
    const navigate = useNavigate();
    const [filter, setFilter] = useState<FilterType>('all');
    const [searchQuery, setSearchQuery] = useState('');

    // Filter transactions
    const filteredTransactions = useMemo(() => {
        let txns = mockTransactions;

        if (filter !== 'all') {
            txns = txns.filter(t => t.type === filter);
        }

        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            txns = txns.filter(t =>
                t.clientName.toLowerCase().includes(query) ||
                t.description.toLowerCase().includes(query)
            );
        }

        return txns;
    }, [filter, searchQuery]);

    // Group by date
    const groupedTransactions = useMemo(() => {
        const groups: Record<string, Transaction[]> = {};

        filteredTransactions.forEach(txn => {
            const dateKey = formatDateGroup(txn.date);
            if (!groups[dateKey]) groups[dateKey] = [];
            groups[dateKey].push(txn);
        });

        return groups;
    }, [filteredTransactions]);

    // Stats
    const stats = useMemo(() => {
        const thisMonth = mockTransactions.filter(t => {
            const now = new Date();
            return t.date.getMonth() === now.getMonth() && t.date.getFullYear() === now.getFullYear();
        });

        return {
            received: thisMonth.filter(t => t.type === 'received' && t.status === 'completed').reduce((sum, t) => sum + t.amount, 0),
            pending: thisMonth.filter(t => t.status === 'pending').reduce((sum, t) => sum + t.amount, 0)
        };
    }, []);

    const getCounts = () => ({
        all: mockTransactions.length,
        received: mockTransactions.filter(t => t.type === 'received').length,
        sent: mockTransactions.filter(t => t.type === 'sent').length,
        pending: mockTransactions.filter(t => t.type === 'pending').length
    });

    const counts = getCounts();

    return (
        <div className="absolute inset-0 flex flex-col bg-neutral-50 overflow-hidden">
            {/* Header */}
            <div className="flex-none bg-white border-b border-neutral-100 px-5" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
                <div className="flex items-center gap-4 py-4">
                    <button
                        onClick={() => { haptic.light(); navigate(-1); }}
                        className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center"
                    >
                        <ArrowLeft size={20} className="text-neutral-700" />
                    </button>
                    <span className="text-[24px] font-semibold text-neutral-900">Transactions</span>
                </div>

                {/* Search */}
                <div className="relative mb-4">
                    <MagnifyingGlass size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
                    <input
                        type="text"
                        placeholder="Search transactions..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 rounded-xl bg-neutral-100 text-[16px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                    />
                </div>

                {/* Filter Tabs */}
                <div className="flex bg-neutral-100 rounded-xl p-1 mb-4">
                    {(['all', 'received', 'sent', 'pending'] as FilterType[]).map((f) => (
                        <button
                            key={f}
                            onClick={() => { haptic.light(); setFilter(f); }}
                            className={`flex-1 py-2.5 rounded-lg text-[13px] font-medium transition-colors ${
                                filter === f
                                    ? 'bg-white text-neutral-900 shadow-sm'
                                    : 'text-neutral-500'
                            }`}
                        >
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                            <span className="ml-1 text-[11px] opacity-60">({counts[f]})</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-5 py-4" style={{ paddingBottom: 'env(safe-area-inset-bottom, 20px)' }}>
                {/* Stats */}
                <div className="flex gap-3 mb-5">
                    <div className="flex-1 bg-white rounded-2xl p-4 shadow-sm">
                        <div className="flex items-center gap-2 mb-1">
                            <ArrowDown size={16} weight="bold" className="text-success-500" />
                            <span className="text-[12px] text-neutral-500">Received</span>
                        </div>
                        <span className="text-[20px] font-semibold text-neutral-900">
                            ${stats.received.toLocaleString()}
                        </span>
                        <span className="text-[11px] text-neutral-400 block">This month</span>
                    </div>
                    <div className="flex-1 bg-white rounded-2xl p-4 shadow-sm">
                        <div className="flex items-center gap-2 mb-1">
                            <Clock size={16} className="text-amber-500" />
                            <span className="text-[12px] text-neutral-500">Pending</span>
                        </div>
                        <span className="text-[20px] font-semibold text-neutral-900">
                            ${stats.pending.toLocaleString()}
                        </span>
                        <span className="text-[11px] text-neutral-400 block">Awaiting</span>
                    </div>
                </div>

                {/* Transaction Groups */}
                {Object.entries(groupedTransactions).map(([date, transactions]) => (
                    <div key={date} className="mb-5">
                        <span className="text-[13px] font-medium text-neutral-400 block mb-2">{date}</span>
                        <div className="space-y-2">
                            {transactions.map((txn) => {
                                const config = typeConfig[txn.type];
                                return (
                                    <motion.button
                                        key={txn.id}
                                        className="w-full flex items-center gap-3 p-4 rounded-2xl bg-white shadow-sm text-left"
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => haptic.light()}
                                    >
                                        {/* Icon */}
                                        <div className={`w-10 h-10 rounded-full ${config.bgColor} flex items-center justify-center`}>
                                            <span className={config.color}>{config.icon}</span>
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <span className="text-[15px] font-medium text-neutral-900 block truncate">
                                                {txn.clientName}
                                            </span>
                                            <span className="text-[13px] text-neutral-500 truncate block">
                                                {txn.description}
                                            </span>
                                        </div>

                                        {/* Amount */}
                                        <div className="text-right">
                                            <span className={`text-[16px] font-semibold block ${
                                                txn.type === 'received' ? 'text-success-600' :
                                                txn.type === 'sent' ? 'text-neutral-900' :
                                                txn.type === 'pending' ? 'text-amber-600' :
                                                'text-red-600'
                                            }`}>
                                                {txn.type === 'received' ? '+' : txn.type === 'sent' ? '-' : ''}${txn.amount.toLocaleString()}
                                            </span>
                                            <span className="text-[11px] text-neutral-400">
                                                {formatTime(txn.date)}
                                            </span>
                                        </div>
                                    </motion.button>
                                );
                            })}
                        </div>
                    </div>
                ))}

                {/* Empty State */}
                {filteredTransactions.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20">
                        <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center mb-4">
                            <Funnel size={28} className="text-neutral-400" />
                        </div>
                        <span className="text-[17px] font-medium text-neutral-700 mb-1">No transactions found</span>
                        <span className="text-[14px] text-neutral-400 text-center">
                            {searchQuery ? 'Try a different search term' : 'No transactions match this filter'}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}

function formatDateGroup(date: Date): string {
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / (24 * 60 * 60 * 1000));

    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    if (diff < 7) return 'This Week';
    if (diff < 14) return 'Last Week';

    return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(date);
}

function formatTime(date: Date): string {
    return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(date);
}

export default TransactionHistory;
