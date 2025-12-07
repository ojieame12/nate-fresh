"use client";

import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
    MagnifyingGlass,
    Plus,
    Star,
    ArrowsClockwise,
    UserCirclePlus,
    Clock,
    CaretRight
} from "@phosphor-icons/react";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { BottomNav } from "../components/BottomNav";
import { AddClientSheet } from "../components/AddClientSheet";

const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
    medium: () => Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}),
};

// Client types
type ClientStatus = 'active' | 'inactive' | 'lead';
type ClientTag = 'VIP' | 'Repeat' | 'New' | 'Lead' | 'Pending';

interface Client {
    id: string;
    name: string;
    email: string;
    phone?: string;
    avatar?: string;
    initials: string;
    tags: ClientTag[];
    createdAt: Date;
    lastContactedAt?: Date;
    totalRequests: number;
    totalPaid: number;
    pendingAmount: number;
    status: ClientStatus;
}

// Mock clients data
const mockClients: Client[] = [
    {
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
        status: 'active'
    },
    {
        id: '2',
        name: 'Sarah Lee',
        email: 'sarah@startup.io',
        phone: '+1 555 234 5678',
        initials: 'SL',
        tags: ['New', 'Pending'],
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        lastContactedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        totalRequests: 1,
        totalPaid: 0,
        pendingAmount: 800,
        status: 'lead'
    },
    {
        id: '3',
        name: 'Mike Brown',
        email: 'mike@photos.com',
        phone: '+1 555 345 6789',
        initials: 'MB',
        tags: ['Repeat'],
        createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
        lastContactedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        totalRequests: 3,
        totalPaid: 2400,
        pendingAmount: 600,
        status: 'active'
    },
    {
        id: '4',
        name: 'Emma Davis',
        email: 'emma@email.com',
        initials: 'ED',
        tags: ['New'],
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        lastContactedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        totalRequests: 1,
        totalPaid: 150,
        pendingAmount: 0,
        status: 'active'
    },
    {
        id: '5',
        name: 'Alex Martinez',
        email: 'alex@tech.io',
        phone: '+1 555 456 7890',
        initials: 'AM',
        tags: ['VIP'],
        createdAt: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000),
        lastContactedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        totalRequests: 4,
        totalPaid: 5600,
        pendingAmount: 0,
        status: 'active'
    },
    {
        id: '6',
        name: 'Amy Turner',
        email: 'amy@design.co',
        initials: 'AT',
        tags: ['Lead'],
        createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
        totalRequests: 0,
        totalPaid: 0,
        pendingAmount: 0,
        status: 'lead'
    },
    {
        id: '7',
        name: 'Tom Wilson',
        email: 'tom@home.com',
        phone: '+1 555 567 8901',
        initials: 'TW',
        tags: ['Repeat'],
        createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
        lastContactedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        totalRequests: 6,
        totalPaid: 1200,
        pendingAmount: 200,
        status: 'active'
    },
    {
        id: '8',
        name: 'Lisa Chen',
        email: 'lisa@garden.com',
        initials: 'LC',
        tags: [],
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        lastContactedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
        totalRequests: 2,
        totalPaid: 700,
        pendingAmount: 0,
        status: 'inactive'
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

type FilterType = 'all' | 'active' | 'leads';

function ClientList() {
    const navigate = useNavigate();
    const [filter, setFilter] = useState<FilterType>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [showAddClient, setShowAddClient] = useState(false);

    // Filter and group clients
    const filteredClients = useMemo(() => {
        let clients = mockClients;

        // Apply filter
        if (filter === 'active') {
            clients = clients.filter(c => c.status === 'active');
        } else if (filter === 'leads') {
            clients = clients.filter(c => c.status === 'lead' || c.totalPaid === 0);
        }

        // Apply search
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            clients = clients.filter(c =>
                c.name.toLowerCase().includes(query) ||
                c.email.toLowerCase().includes(query)
            );
        }

        return clients;
    }, [filter, searchQuery]);

    // Get recent clients (contacted in last 7 days)
    const recentClients = useMemo(() => {
        const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
        return filteredClients
            .filter(c => c.lastContactedAt && c.lastContactedAt.getTime() > sevenDaysAgo)
            .sort((a, b) => (b.lastContactedAt?.getTime() || 0) - (a.lastContactedAt?.getTime() || 0))
            .slice(0, 3);
    }, [filteredClients]);

    // Group remaining clients alphabetically
    const groupedClients = useMemo(() => {
        const recentIds = new Set(recentClients.map(c => c.id));
        const remaining = filteredClients.filter(c => !recentIds.has(c.id));

        const groups: Record<string, Client[]> = {};
        remaining
            .sort((a, b) => a.name.localeCompare(b.name))
            .forEach(client => {
                const letter = client.name[0].toUpperCase();
                if (!groups[letter]) groups[letter] = [];
                groups[letter].push(client);
            });

        return groups;
    }, [filteredClients, recentClients]);

    const handleClientTap = (client: Client) => {
        haptic.light();
        navigate(`/client/${client.id}`, { state: { client } });
    };

    const handleAddClient = () => {
        haptic.medium();
        setShowAddClient(true);
    };

    const handleClientAdded = (newClient: { name: string; email: string; phone: string; tags: ClientTag[]; notes: string }) => {
        // In a real app, this would save to database
        console.log('New client added:', newClient);
        // For now, just close the sheet - data would be saved to backend
    };

    const getCounts = () => ({
        all: mockClients.length,
        active: mockClients.filter(c => c.status === 'active').length,
        leads: mockClients.filter(c => c.status === 'lead' || c.totalPaid === 0).length
    });

    const counts = getCounts();

    return (
        <div className="absolute inset-0 flex flex-col bg-neutral-50 overflow-hidden">
            {/* Header */}
            <div className="flex-none bg-white border-b border-neutral-100 px-5" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
                <div className="flex items-center justify-between py-4">
                    <span className="text-[24px] font-semibold text-neutral-900">Clients</span>
                    <button
                        onClick={handleAddClient}
                        className="w-10 h-10 rounded-xl bg-brand-primary flex items-center justify-center"
                    >
                        <Plus size={22} weight="bold" className="text-white" />
                    </button>
                </div>

                {/* Search Bar */}
                <div className="relative mb-4">
                    <MagnifyingGlass size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
                    <input
                        type="text"
                        placeholder="Search clients..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 rounded-xl bg-neutral-100 text-[16px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                    />
                </div>

                {/* Segment Tabs */}
                <div className="flex bg-neutral-100 rounded-xl p-1 mb-4">
                    {(['all', 'active', 'leads'] as FilterType[]).map((f) => (
                        <button
                            key={f}
                            onClick={() => { haptic.light(); setFilter(f); }}
                            className={`flex-1 py-2.5 rounded-lg text-[14px] font-medium transition-colors ${
                                filter === f
                                    ? 'bg-white text-neutral-900 shadow-sm'
                                    : 'text-neutral-500'
                            }`}
                        >
                            {f === 'all' ? 'All' : f === 'active' ? 'Active' : 'Leads'}
                            <span className="ml-1 text-[12px] opacity-60">
                                ({counts[f]})
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-5 py-4 pb-24">
                {/* Recent Section */}
                {recentClients.length > 0 && !searchQuery && (
                    <div className="mb-6">
                        <div className="flex items-center gap-2 mb-3">
                            <Clock size={16} className="text-neutral-400" />
                            <span className="text-[14px] font-semibold text-neutral-600">Recent</span>
                        </div>
                        <div className="space-y-2">
                            {recentClients.map((client) => (
                                <ClientCard
                                    key={client.id}
                                    client={client}
                                    onTap={handleClientTap}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* Alphabetical Groups */}
                {Object.entries(groupedClients).map(([letter, clients]) => (
                    <div key={letter} className="mb-4">
                        <div className="sticky top-0 bg-neutral-50 py-2 z-10">
                            <span className="text-[14px] font-bold text-neutral-400">{letter}</span>
                        </div>
                        <div className="space-y-2">
                            {clients.map((client) => (
                                <ClientCard
                                    key={client.id}
                                    client={client}
                                    onTap={handleClientTap}
                                />
                            ))}
                        </div>
                    </div>
                ))}

                {/* Empty State */}
                {filteredClients.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20">
                        <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center mb-4">
                            <UserCirclePlus size={28} className="text-neutral-400" />
                        </div>
                        <span className="text-[17px] font-medium text-neutral-700 mb-1">
                            {searchQuery ? 'No clients found' : 'No clients yet'}
                        </span>
                        <span className="text-[14px] text-neutral-400 text-center">
                            {searchQuery
                                ? 'Try a different search term'
                                : 'Add your first client to get started'}
                        </span>
                    </div>
                )}
            </div>

            {/* Bottom Nav */}
            <BottomNav />

            {/* Add Client Sheet */}
            <AddClientSheet
                isOpen={showAddClient}
                onClose={() => setShowAddClient(false)}
                onAdd={handleClientAdded}
            />
        </div>
    );
}

// Client Card Component
function ClientCard({
    client,
    onTap
}: {
    client: Client;
    onTap: (client: Client) => void;
}) {
    const formatTimeAgo = (date?: Date) => {
        if (!date) return '';
        const days = Math.floor((Date.now() - date.getTime()) / (24 * 60 * 60 * 1000));
        if (days === 0) return 'Today';
        if (days === 1) return 'Yesterday';
        if (days < 7) return `${days} days ago`;
        if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
        return `${Math.floor(days / 30)} months ago`;
    };

    return (
        <motion.button
            onClick={() => onTap(client)}
            className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white shadow-sm text-left"
            whileTap={{ scale: 0.98 }}
        >
            {/* Avatar */}
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-neutral-700 to-neutral-900 flex items-center justify-center flex-shrink-0">
                <span className="text-[16px] font-semibold text-white">{client.initials}</span>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <span className="text-[16px] font-medium text-neutral-900 truncate">
                        {client.name}
                    </span>
                    {/* Tags */}
                    {client.tags.slice(0, 2).map((tag) => (
                        <span
                            key={tag}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${tagConfig[tag].color} ${tagConfig[tag].bgColor}`}
                        >
                            {tag}
                        </span>
                    ))}
                </div>
                <span className="text-[14px] text-neutral-500 truncate block">
                    {client.email}
                </span>
                <div className="flex items-center gap-3 mt-1">
                    {client.totalPaid > 0 && (
                        <span className="text-[13px] text-neutral-600">
                            ${client.totalPaid.toLocaleString()} earned
                        </span>
                    )}
                    {client.pendingAmount > 0 && (
                        <span className="text-[13px] text-orange-500">
                            ${client.pendingAmount.toLocaleString()} pending
                        </span>
                    )}
                    {client.totalRequests > 0 && (
                        <span className="text-[13px] text-neutral-400">
                            {client.totalRequests} {client.totalRequests === 1 ? 'job' : 'jobs'}
                        </span>
                    )}
                </div>
            </div>

            {/* Arrow */}
            <CaretRight size={20} className="text-neutral-300 flex-shrink-0" />
        </motion.button>
    );
}

export default ClientList;
