"use client";

import React, { useState } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
    ArrowLeft,
    Phone,
    Envelope,
    PlusCircle,
    DotsThreeOutline,
    Star,
    Clock,
    CurrencyDollar,
    Briefcase,
    NotePencil,
    Check,
    Hourglass,
    X,
    PencilSimple,
    Trash,
    FileText,
    FilePdf,
    DownloadSimple,
    Eye,
    PenNib,
    Warning
} from "@phosphor-icons/react";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
    medium: () => Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}),
};

// Types
type ClientTag = 'VIP' | 'Repeat' | 'New' | 'Lead' | 'Pending';
type RequestStatus = 'paid' | 'pending' | 'expired' | 'completed';

interface Client {
    id: string;
    name: string;
    email: string;
    phone?: string;
    initials: string;
    tags: ClientTag[];
    createdAt: Date;
    lastContactedAt?: Date;
    totalRequests: number;
    totalPaid: number;
    pendingAmount: number;
    status: 'active' | 'inactive' | 'lead';
    notes?: string;
}

interface RequestHistory {
    id: string;
    title: string;
    amount: number;
    status: RequestStatus;
    date: Date;
}

type DocumentStatus = 'signed' | 'pending_signature' | 'sent' | 'expired' | 'draft';
type DocumentType = 'contract' | 'quote' | 'invoice' | 'agreement';

interface ClientDocument {
    id: string;
    title: string;
    type: DocumentType;
    status: DocumentStatus;
    createdAt: Date;
    signedAt?: Date;
    expiresAt?: Date;
    amount?: number;
}

// Mock data
const mockClient: Client = {
    id: '1',
    name: 'John Kirby',
    email: 'john@acme.co',
    phone: '+1 555 123 4567',
    initials: 'JK',
    tags: ['VIP', 'Repeat'],
    createdAt: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000),
    lastContactedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    totalRequests: 5,
    totalPaid: 4200,
    pendingAmount: 0,
    status: 'active',
    notes: 'Prefers email communication. Works on tight deadlines but always pays on time. Budget conscious but values quality work.'
};

const mockHistory: RequestHistory[] = [
    {
        id: '1',
        title: 'Website Redesign',
        amount: 3400,
        status: 'paid',
        date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    },
    {
        id: '2',
        title: 'Logo Design',
        amount: 800,
        status: 'paid',
        date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000)
    },
    {
        id: '3',
        title: 'Brand Guidelines',
        amount: 1200,
        status: 'pending',
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
    }
];

const mockDocuments: ClientDocument[] = [
    {
        id: '1',
        title: 'Website Redesign Contract',
        type: 'contract',
        status: 'signed',
        createdAt: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000),
        signedAt: new Date(Date.now() - 32 * 24 * 60 * 60 * 1000),
        amount: 3400
    },
    {
        id: '2',
        title: 'Brand Guidelines Agreement',
        type: 'agreement',
        status: 'pending_signature',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        expiresAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        amount: 1200
    },
    {
        id: '3',
        title: 'Logo Design Quote',
        type: 'quote',
        status: 'signed',
        createdAt: new Date(Date.now() - 65 * 24 * 60 * 60 * 1000),
        signedAt: new Date(Date.now() - 62 * 24 * 60 * 60 * 1000),
        amount: 800
    },
    {
        id: '4',
        title: 'Monthly Invoice - Dec 2024',
        type: 'invoice',
        status: 'sent',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        amount: 1200
    }
];

// Tag config
const tagConfig: Record<ClientTag, { color: string; bgColor: string }> = {
    'VIP': { color: 'text-amber-600', bgColor: 'bg-amber-50' },
    'Repeat': { color: 'text-blue-600', bgColor: 'bg-blue-50' },
    'New': { color: 'text-green-600', bgColor: 'bg-green-50' },
    'Lead': { color: 'text-neutral-500', bgColor: 'bg-neutral-100' },
    'Pending': { color: 'text-orange-600', bgColor: 'bg-orange-50' }
};

// Status config
const statusConfig: Record<RequestStatus, { label: string; color: string; bgColor: string; icon: React.ReactNode }> = {
    paid: { label: 'Paid', color: 'text-success-600', bgColor: 'bg-success-50', icon: <Check size={12} weight="bold" /> },
    completed: { label: 'Completed', color: 'text-success-600', bgColor: 'bg-success-50', icon: <Check size={12} weight="bold" /> },
    pending: { label: 'Pending', color: 'text-orange-600', bgColor: 'bg-orange-50', icon: <Hourglass size={12} /> },
    expired: { label: 'Expired', color: 'text-neutral-500', bgColor: 'bg-neutral-100', icon: <X size={12} /> }
};

// Document status config
const docStatusConfig: Record<DocumentStatus, { label: string; color: string; bgColor: string; icon: React.ReactNode }> = {
    signed: { label: 'Signed', color: 'text-success-600', bgColor: 'bg-success-50', icon: <Check size={12} weight="bold" /> },
    pending_signature: { label: 'Awaiting Signature', color: 'text-amber-600', bgColor: 'bg-amber-50', icon: <PenNib size={12} /> },
    sent: { label: 'Sent', color: 'text-blue-600', bgColor: 'bg-blue-50', icon: <Eye size={12} /> },
    expired: { label: 'Expired', color: 'text-neutral-500', bgColor: 'bg-neutral-100', icon: <X size={12} /> },
    draft: { label: 'Draft', color: 'text-neutral-500', bgColor: 'bg-neutral-100', icon: <FileText size={12} /> }
};

// Document type config
const docTypeConfig: Record<DocumentType, { label: string; icon: React.ReactNode }> = {
    contract: { label: 'Contract', icon: <FileText size={20} className="text-neutral-900" /> },
    quote: { label: 'Quote', icon: <FileText size={20} className="text-neutral-900" /> },
    invoice: { label: 'Invoice', icon: <FilePdf size={20} className="text-neutral-900" /> },
    agreement: { label: 'Agreement', icon: <FileText size={20} className="text-neutral-900" /> }
};

function ClientDetail() {
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams();
    const [showMenu, setShowMenu] = useState(false);
    const [notes, setNotes] = useState(mockClient.notes || '');
    const [isEditingNotes, setIsEditingNotes] = useState(false);

    // Get client from location state or use mock
    const client = location.state?.client || mockClient;
    const history = mockHistory;
    const documents = mockDocuments;

    const handleCall = () => {
        haptic.medium();
        if (client.phone) {
            window.location.href = `tel:${client.phone}`;
        }
    };

    const handleEmail = () => {
        haptic.medium();
        window.location.href = `mailto:${client.email}`;
    };

    const handleNewRequest = () => {
        haptic.medium();
        navigate('/new-request', { state: { client } });
    };

    const handleViewRequest = (request: RequestHistory) => {
        haptic.light();
        navigate('/request');
    };

    const formatDate = (date: Date) => {
        return new Intl.DateTimeFormat('en-US', {
            month: 'short',
            year: 'numeric'
        }).format(date);
    };

    return (
        <div className="absolute inset-0 flex flex-col bg-neutral-50 overflow-hidden">
            {/* Header */}
            <div className="flex-none bg-white px-5" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
                <div className="flex items-center justify-between py-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center"
                    >
                        <ArrowLeft size={20} className="text-neutral-700" />
                    </button>
                    <button
                        onClick={() => setShowMenu(!showMenu)}
                        className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center"
                    >
                        <DotsThreeOutline size={20} weight="fill" className="text-neutral-700" />
                    </button>
                </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto">
                {/* Profile Header */}
                <div className="bg-white px-5 pb-6 border-b border-neutral-100">
                    <div className="flex flex-col items-center">
                        {/* Avatar */}
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-neutral-700 to-neutral-900 flex items-center justify-center mb-4">
                            <span className="text-[28px] font-semibold text-white">{client.initials}</span>
                        </div>

                        {/* Name & Tags */}
                        <h1 className="text-[24px] font-semibold text-neutral-900 mb-2">{client.name}</h1>
                        <div className="flex items-center gap-2 mb-4">
                            {client.tags.map((tag: ClientTag) => (
                                <span
                                    key={tag}
                                    className={`px-3 py-1 rounded-full text-[12px] font-medium ${tagConfig[tag].color} ${tagConfig[tag].bgColor}`}
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>

                        {/* Contact Info */}
                        <span className="text-[15px] text-neutral-500 mb-1">{client.email}</span>
                        {client.phone && (
                            <span className="text-[15px] text-neutral-500">{client.phone}</span>
                        )}

                        {/* Quick Actions */}
                        <div className="flex items-center gap-3 mt-6">
                            {client.phone && (
                                <button
                                    onClick={handleCall}
                                    className="flex items-center gap-2 px-5 py-3 rounded-xl bg-neutral-100 text-neutral-700"
                                >
                                    <Phone size={20} />
                                    <span className="text-[15px] font-medium">Call</span>
                                </button>
                            )}
                            <button
                                onClick={handleEmail}
                                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-neutral-100 text-neutral-700"
                            >
                                <Envelope size={20} />
                                <span className="text-[15px] font-medium">Email</span>
                            </button>
                            <button
                                onClick={handleNewRequest}
                                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-primary text-white"
                            >
                                <PlusCircle size={20} weight="bold" />
                                <span className="text-[15px] font-medium">Request</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Stats */}
                <div className="px-5 py-5">
                    <div className="flex gap-3">
                        <div className="flex-1 bg-white rounded-2xl p-4 shadow-sm">
                            <div className="flex items-center gap-2 mb-2">
                                <CurrencyDollar size={18} className="text-success-500" />
                                <span className="text-[13px] text-neutral-500">Earned</span>
                            </div>
                            <span className="text-[24px] font-semibold text-neutral-900">
                                ${client.totalPaid.toLocaleString()}
                            </span>
                        </div>
                        <div className="flex-1 bg-white rounded-2xl p-4 shadow-sm">
                            <div className="flex items-center gap-2 mb-2">
                                <Briefcase size={18} className="text-blue-500" />
                                <span className="text-[13px] text-neutral-500">Jobs</span>
                            </div>
                            <span className="text-[24px] font-semibold text-neutral-900">
                                {client.totalRequests}
                            </span>
                        </div>
                        <div className="flex-1 bg-white rounded-2xl p-4 shadow-sm">
                            <div className="flex items-center gap-2 mb-2">
                                <Hourglass size={18} className="text-orange-500" />
                                <span className="text-[13px] text-neutral-500">Pending</span>
                            </div>
                            <span className="text-[24px] font-semibold text-neutral-900">
                                ${client.pendingAmount.toLocaleString()}
                            </span>
                        </div>
                    </div>
                </div>

                {/* History Section */}
                <div className="px-5 pb-4">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-[16px] font-semibold text-neutral-700">History</span>
                        <span className="text-[14px] text-neutral-400">{history.length} requests</span>
                    </div>
                    <div className="space-y-2">
                        {history.map((request) => {
                            const status = statusConfig[request.status];
                            return (
                                <motion.button
                                    key={request.id}
                                    onClick={() => handleViewRequest(request)}
                                    className="w-full flex items-center justify-between p-4 rounded-2xl bg-white shadow-sm text-left"
                                    whileTap={{ scale: 0.98 }}
                                >
                                    <div>
                                        <span className="text-[16px] font-medium text-neutral-900 block">
                                            {request.title}
                                        </span>
                                        <span className="text-[14px] text-neutral-500">
                                            {formatDate(request.date)}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-[17px] font-medium text-neutral-900">
                                            ${request.amount.toLocaleString()}
                                        </span>
                                        <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${status.bgColor}`}>
                                            <span className={status.color}>{status.icon}</span>
                                            <span className={`text-[11px] font-medium ${status.color}`}>
                                                {status.label}
                                            </span>
                                        </div>
                                    </div>
                                </motion.button>
                            );
                        })}
                    </div>
                </div>

                {/* Documents Section */}
                <div className="px-5 pb-4">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-[16px] font-semibold text-neutral-700">Documents</span>
                        <span className="text-[14px] text-neutral-400">{documents.length} files</span>
                    </div>
                    <div className="space-y-2">
                        {documents.map((doc) => {
                            const docStatus = docStatusConfig[doc.status];
                            const docType = docTypeConfig[doc.type];
                            const isUrgent = doc.status === 'pending_signature' && doc.expiresAt && doc.expiresAt.getTime() < Date.now() + 3 * 24 * 60 * 60 * 1000;

                            return (
                                <motion.button
                                    key={doc.id}
                                    className={`w-full flex items-center gap-3 p-4 rounded-2xl bg-white shadow-sm text-left ${isUrgent ? 'ring-2 ring-amber-300' : ''}`}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => {
                                        haptic.light();
                                        // Navigate to document view
                                    }}
                                >
                                    {/* Icon */}
                                    <div className="flex-shrink-0">
                                        {docType.icon}
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[15px] font-medium text-neutral-900 truncate">
                                                {doc.title}
                                            </span>
                                            {isUrgent && (
                                                <Warning size={14} className="text-amber-500 flex-shrink-0" />
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2 mt-0.5">
                                            <span className="text-[13px] text-neutral-500">
                                                {docType.label}
                                            </span>
                                            {doc.amount && (
                                                <>
                                                    <span className="text-neutral-300">•</span>
                                                    <span className="text-[13px] text-neutral-600">
                                                        ${doc.amount.toLocaleString()}
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    {/* Status & Actions */}
                                    <div className="flex items-center gap-2 flex-shrink-0">
                                        <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${docStatus.bgColor}`}>
                                            <span className={docStatus.color}>{docStatus.icon}</span>
                                            <span className={`text-[10px] font-medium ${docStatus.color}`}>
                                                {docStatus.label}
                                            </span>
                                        </div>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                haptic.light();
                                                // Download/view document
                                            }}
                                            className="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center"
                                        >
                                            <DownloadSimple size={16} className="text-neutral-600" />
                                        </button>
                                    </div>
                                </motion.button>
                            );
                        })}
                    </div>
                </div>

                {/* Notes Section */}
                <div className="px-5 pb-8">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-[16px] font-semibold text-neutral-700">Notes</span>
                        <button
                            onClick={() => {
                                haptic.light();
                                setIsEditingNotes(!isEditingNotes);
                            }}
                            className="flex items-center gap-1 text-brand-primary"
                        >
                            <PencilSimple size={16} />
                            <span className="text-[14px] font-medium">
                                {isEditingNotes ? 'Done' : 'Edit'}
                            </span>
                        </button>
                    </div>
                    <div className="bg-white rounded-2xl p-4 shadow-sm">
                        {isEditingNotes ? (
                            <textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Add notes about this client..."
                                rows={4}
                                className="w-full text-[15px] text-neutral-700 placeholder:text-neutral-400 resize-none focus:outline-none"
                            />
                        ) : (
                            <p className="text-[15px] text-neutral-600 leading-relaxed">
                                {notes || (
                                    <span className="text-neutral-400 italic">No notes yet. Tap edit to add.</span>
                                )}
                            </p>
                        )}
                    </div>
                </div>

                {/* Member Since */}
                <div className="px-5 pb-8">
                    <div className="flex items-center justify-center gap-2 text-neutral-400">
                        <Clock size={14} />
                        <span className="text-[13px]">
                            Client since {formatDate(client.createdAt)}
                        </span>
                    </div>
                </div>
            </div>

            {/* Context Menu (if shown) */}
            {showMenu && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 z-50"
                    onClick={() => setShowMenu(false)}
                >
                    <div className="absolute inset-0 bg-black/20" />
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute top-24 right-5 bg-white rounded-2xl shadow-xl overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button className="flex items-center gap-3 px-5 py-4 w-full border-b border-neutral-100">
                            <PencilSimple size={20} className="text-neutral-600" />
                            <span className="text-[16px] text-neutral-900">Edit Client</span>
                        </button>
                        <button className="flex items-center gap-3 px-5 py-4 w-full border-b border-neutral-100">
                            <Star size={20} className="text-amber-500" />
                            <span className="text-[16px] text-neutral-900">Add to VIP</span>
                        </button>
                        <button className="flex items-center gap-3 px-5 py-4 w-full">
                            <Trash size={20} className="text-red-500" />
                            <span className="text-[16px] text-red-500">Delete Client</span>
                        </button>
                    </motion.div>
                </motion.div>
            )}
        </div>
    );
}

export default ClientDetail;
