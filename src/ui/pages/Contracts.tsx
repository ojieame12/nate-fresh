"use client";

import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
    ArrowLeft,
    MagnifyingGlass,
    FileText,
    FilePdf,
    Check,
    PenNib,
    Eye,
    X,
    Warning,
    DownloadSimple,
    FunnelSimple,
    CalendarBlank,
    User,
    CaretRight
} from "@phosphor-icons/react";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
    medium: () => Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}),
};

type DocumentStatus = 'signed' | 'pending_signature' | 'sent' | 'expired' | 'draft';
type DocumentType = 'contract' | 'quote' | 'invoice' | 'agreement';
type FilterType = 'all' | 'pending' | 'signed' | 'expired';

interface Contract {
    id: string;
    title: string;
    type: DocumentType;
    status: DocumentStatus;
    clientName: string;
    clientId: string;
    createdAt: Date;
    signedAt?: Date;
    expiresAt?: Date;
    amount?: number;
}

// Mock data for all contracts
const mockContracts: Contract[] = [
    {
        id: '1',
        title: 'Website Redesign Contract',
        type: 'contract',
        status: 'signed',
        clientName: 'John Kirby',
        clientId: '1',
        createdAt: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000),
        signedAt: new Date(Date.now() - 32 * 24 * 60 * 60 * 1000),
        amount: 3400
    },
    {
        id: '2',
        title: 'Brand Guidelines Agreement',
        type: 'agreement',
        status: 'pending_signature',
        clientName: 'John Kirby',
        clientId: '1',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        expiresAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        amount: 1200
    },
    {
        id: '3',
        title: 'Logo Design Quote',
        type: 'quote',
        status: 'signed',
        clientName: 'John Kirby',
        clientId: '1',
        createdAt: new Date(Date.now() - 65 * 24 * 60 * 60 * 1000),
        signedAt: new Date(Date.now() - 62 * 24 * 60 * 60 * 1000),
        amount: 800
    },
    {
        id: '4',
        title: 'App Development Contract',
        type: 'contract',
        status: 'pending_signature',
        clientName: 'Sarah Lee',
        clientId: '2',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        expiresAt: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
        amount: 8500
    },
    {
        id: '5',
        title: 'Monthly Retainer Agreement',
        type: 'agreement',
        status: 'signed',
        clientName: 'Mike Brown',
        clientId: '3',
        createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
        signedAt: new Date(Date.now() - 88 * 24 * 60 * 60 * 1000),
        amount: 2000
    },
    {
        id: '6',
        title: 'Photo Editing Quote',
        type: 'quote',
        status: 'expired',
        clientName: 'Emma Davis',
        clientId: '4',
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        expiresAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        amount: 450
    },
    {
        id: '7',
        title: 'Social Media Package',
        type: 'contract',
        status: 'sent',
        clientName: 'Alex Martinez',
        clientId: '5',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        amount: 1500
    },
    {
        id: '8',
        title: 'E-commerce Build Quote',
        type: 'quote',
        status: 'draft',
        clientName: 'Amy Turner',
        clientId: '6',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        amount: 12000
    }
];

// Document status config
const docStatusConfig: Record<DocumentStatus, { label: string; color: string; bgColor: string; icon: React.ReactNode }> = {
    signed: { label: 'Signed', color: 'text-success-600', bgColor: 'bg-success-50', icon: <Check size={12} weight="bold" /> },
    pending_signature: { label: 'Awaiting Signature', color: 'text-amber-600', bgColor: 'bg-amber-50', icon: <PenNib size={12} /> },
    sent: { label: 'Sent', color: 'text-blue-600', bgColor: 'bg-blue-50', icon: <Eye size={12} /> },
    expired: { label: 'Expired', color: 'text-neutral-500', bgColor: 'bg-neutral-100', icon: <X size={12} /> },
    draft: { label: 'Draft', color: 'text-neutral-500', bgColor: 'bg-neutral-100', icon: <FileText size={12} /> }
};

// Document type config
const docTypeConfig: Record<DocumentType, { label: string; icon: React.ReactNode; color: string }> = {
    contract: { label: 'Contract', icon: <FileText size={20} />, color: 'text-neutral-900' },
    quote: { label: 'Quote', icon: <FileText size={20} />, color: 'text-neutral-900' },
    invoice: { label: 'Invoice', icon: <FilePdf size={20} />, color: 'text-neutral-900' },
    agreement: { label: 'Agreement', icon: <FileText size={20} />, color: 'text-neutral-900' }
};

function Contracts() {
    const navigate = useNavigate();
    const [filter, setFilter] = useState<FilterType>('all');
    const [searchQuery, setSearchQuery] = useState('');

    // Filter contracts
    const filteredContracts = useMemo(() => {
        let contracts = mockContracts;

        // Apply status filter
        if (filter === 'pending') {
            contracts = contracts.filter(c => c.status === 'pending_signature' || c.status === 'sent');
        } else if (filter === 'signed') {
            contracts = contracts.filter(c => c.status === 'signed');
        } else if (filter === 'expired') {
            contracts = contracts.filter(c => c.status === 'expired');
        }

        // Apply search
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            contracts = contracts.filter(c =>
                c.title.toLowerCase().includes(query) ||
                c.clientName.toLowerCase().includes(query)
            );
        }

        // Sort by date (newest first)
        return contracts.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    }, [filter, searchQuery]);

    // Stats
    const stats = useMemo(() => ({
        pending: mockContracts.filter(c => c.status === 'pending_signature' || c.status === 'sent').length,
        signed: mockContracts.filter(c => c.status === 'signed').length,
        totalValue: mockContracts.filter(c => c.status === 'signed').reduce((sum, c) => sum + (c.amount || 0), 0)
    }), []);

    // Get urgent contracts (pending signature, expiring soon)
    const urgentContracts = useMemo(() => {
        return mockContracts.filter(c =>
            c.status === 'pending_signature' &&
            c.expiresAt &&
            c.expiresAt.getTime() < Date.now() + 3 * 24 * 60 * 60 * 1000
        );
    }, []);

    const formatDate = (date: Date) => {
        return new Intl.DateTimeFormat('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        }).format(date);
    };

    const getCounts = () => ({
        all: mockContracts.length,
        pending: mockContracts.filter(c => c.status === 'pending_signature' || c.status === 'sent').length,
        signed: mockContracts.filter(c => c.status === 'signed').length,
        expired: mockContracts.filter(c => c.status === 'expired').length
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
                    <span className="text-[24px] font-semibold text-neutral-900">Contracts</span>
                </div>

                {/* Search Bar */}
                <div className="relative mb-4">
                    <MagnifyingGlass size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
                    <input
                        type="text"
                        placeholder="Search contracts or clients..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 rounded-xl bg-neutral-100 text-[16px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                    />
                </div>

                {/* Filter Tabs */}
                <div className="flex bg-neutral-100 rounded-xl p-1 mb-4">
                    {(['all', 'pending', 'signed', 'expired'] as FilterType[]).map((f) => (
                        <button
                            key={f}
                            onClick={() => { haptic.light(); setFilter(f); }}
                            className={`flex-1 py-2.5 rounded-lg text-[13px] font-medium transition-colors ${
                                filter === f
                                    ? 'bg-white text-neutral-900 shadow-sm'
                                    : 'text-neutral-500'
                            }`}
                        >
                            {f === 'all' ? 'All' : f === 'pending' ? 'Pending' : f === 'signed' ? 'Signed' : 'Expired'}
                            <span className="ml-1 text-[11px] opacity-60">
                                ({counts[f]})
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-5 py-4" style={{ paddingBottom: 'env(safe-area-inset-bottom, 20px)' }}>
                {/* Stats Cards */}
                <div className="flex gap-3 mb-6">
                    <div className="flex-1 bg-white rounded-2xl p-4 shadow-sm">
                        <div className="flex items-center gap-2 mb-1">
                            <PenNib size={16} className="text-amber-500" />
                            <span className="text-[12px] text-neutral-500">Pending</span>
                        </div>
                        <span className="text-[22px] font-semibold text-neutral-900">{stats.pending}</span>
                    </div>
                    <div className="flex-1 bg-white rounded-2xl p-4 shadow-sm">
                        <div className="flex items-center gap-2 mb-1">
                            <Check size={16} weight="bold" className="text-success-500" />
                            <span className="text-[12px] text-neutral-500">Signed</span>
                        </div>
                        <span className="text-[22px] font-semibold text-neutral-900">{stats.signed}</span>
                    </div>
                    <div className="flex-1 bg-white rounded-2xl p-4 shadow-sm">
                        <div className="flex items-center gap-2 mb-1">
                            <FileText size={16} className="text-blue-500" />
                            <span className="text-[12px] text-neutral-500">Value</span>
                        </div>
                        <span className="text-[20px] font-semibold text-neutral-900">${(stats.totalValue / 1000).toFixed(1)}k</span>
                    </div>
                </div>

                {/* Urgent Contracts Alert */}
                {urgentContracts.length > 0 && filter === 'all' && !searchQuery && (
                    <div className="mb-4 p-4 bg-amber-50 rounded-2xl border border-amber-200">
                        <div className="flex items-center gap-2 mb-2">
                            <Warning size={18} className="text-amber-600" />
                            <span className="text-[14px] font-semibold text-amber-800">
                                {urgentContracts.length} contract{urgentContracts.length > 1 ? 's' : ''} expiring soon
                            </span>
                        </div>
                        <p className="text-[13px] text-amber-700">
                            These contracts need signatures within the next 3 days.
                        </p>
                    </div>
                )}

                {/* Contracts List */}
                <div className="space-y-2">
                    {filteredContracts.map((contract) => {
                        const docStatus = docStatusConfig[contract.status];
                        const docType = docTypeConfig[contract.type];
                        const isUrgent = contract.status === 'pending_signature' &&
                            contract.expiresAt &&
                            contract.expiresAt.getTime() < Date.now() + 3 * 24 * 60 * 60 * 1000;

                        return (
                            <motion.button
                                key={contract.id}
                                className={`w-full flex items-center gap-3 p-4 rounded-2xl bg-white shadow-sm text-left ${isUrgent ? 'ring-2 ring-amber-300' : ''}`}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => {
                                    haptic.light();
                                    // Navigate to contract detail
                                }}
                            >
                                {/* Icon */}
                                <div className={`flex-shrink-0 ${docType.color}`}>
                                    {docType.icon}
                                </div>

                                {/* Info */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className="text-[15px] font-medium text-neutral-900 truncate">
                                            {contract.title}
                                        </span>
                                        {isUrgent && (
                                            <Warning size={14} className="text-amber-500 flex-shrink-0" />
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 mt-0.5">
                                        <User size={12} className="text-neutral-400" />
                                        <span className="text-[13px] text-neutral-500">
                                            {contract.clientName}
                                        </span>
                                        <span className="text-neutral-300">•</span>
                                        <CalendarBlank size={12} className="text-neutral-400" />
                                        <span className="text-[13px] text-neutral-500">
                                            {formatDate(contract.createdAt)}
                                        </span>
                                    </div>
                                    {contract.amount && (
                                        <span className="text-[14px] font-medium text-neutral-700 mt-1 block">
                                            ${contract.amount.toLocaleString()}
                                        </span>
                                    )}
                                </div>

                                {/* Status */}
                                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                                    <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${docStatus.bgColor}`}>
                                        <span className={docStatus.color}>{docStatus.icon}</span>
                                        <span className={`text-[10px] font-medium ${docStatus.color}`}>
                                            {docStatus.label}
                                        </span>
                                    </div>
                                    <CaretRight size={16} className="text-neutral-300" />
                                </div>
                            </motion.button>
                        );
                    })}
                </div>

                {/* Empty State */}
                {filteredContracts.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20">
                        <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center mb-4">
                            <FileText size={28} className="text-neutral-400" />
                        </div>
                        <span className="text-[17px] font-medium text-neutral-700 mb-1">
                            {searchQuery ? 'No contracts found' : 'No contracts yet'}
                        </span>
                        <span className="text-[14px] text-neutral-400 text-center">
                            {searchQuery
                                ? 'Try a different search term'
                                : 'Create your first request to generate a contract'}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Contracts;
