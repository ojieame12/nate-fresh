"use client";

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft,
    MagnifyingGlass,
    Briefcase,
    Broom,
    Gift,
    Repeat,
    Funnel,
    X
} from "@phosphor-icons/react";

type ActivityType = 'freelancer' | 'informal' | 'casual' | 'subscription';
type ActivityStatus = 'pending' | 'complete' | 'overdue' | 'rejected';

interface Activity {
    id: string;
    type: ActivityType;
    title: string;
    time: string;
    date: string;
    name: string;
    amount: string;
    status: ActivityStatus;
    unreadMessages?: number;
}

// Mock data grouped by date
const mockActivities: Activity[] = [
    // Today
    { id: 'act-1', type: 'freelancer', title: 'Invoice Paid', time: '8:34pm', date: 'Today', name: 'Thompson.M', amount: '+$5,300', status: 'complete' },
    { id: 'act-2', type: 'subscription', title: 'Re-Subscribed', time: '9:00pm', date: 'Today', name: 'Jameson.Y', amount: '+$43', status: 'complete' },
    // Yesterday
    { id: 'act-3', type: 'informal', title: 'Cleaning Service', time: '2:30pm', date: 'Yesterday', name: 'Mrs. Johnson', amount: '+$140', status: 'pending' },
    { id: 'act-4', type: 'casual', title: 'Gift Request', time: '11:00am', date: 'Yesterday', name: 'John', amount: '$250', status: 'pending', unreadMessages: 2 },
    { id: 'act-7', type: 'freelancer', title: 'Quote Rejected', time: '9:15am', date: 'Yesterday', name: 'Mike Corp', amount: '$1,200', status: 'rejected' },
    // This Week
    { id: 'act-5', type: 'freelancer', title: 'Invoice Sent', time: '3:00pm', date: 'Dec 5', name: 'Acme Corp', amount: '$2,400', status: 'overdue' },
    { id: 'act-6', type: 'subscription', title: 'New Subscriber', time: '10:00am', date: 'Dec 4', name: 'Sarah.K', amount: '+$53', status: 'complete' },
    { id: 'act-8', type: 'casual', title: 'Birthday Gift', time: '4:00pm', date: 'Dec 3', name: 'Mom', amount: '$100', status: 'complete' },
    { id: 'act-9', type: 'informal', title: 'Lawn Service', time: '11:30am', date: 'Dec 2', name: 'Mr. Davis', amount: '+$80', status: 'complete' },
    // Earlier
    { id: 'act-10', type: 'freelancer', title: 'Project Complete', time: '5:00pm', date: 'Nov 28', name: 'TechStart Inc', amount: '+$3,200', status: 'complete' },
    { id: 'act-11', type: 'subscription', title: 'Subscription Paused', time: '2:00pm', date: 'Nov 25', name: 'Alex.B', amount: '$0', status: 'pending' },
];

function AllActivity() {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | ActivityStatus>('all');
    const [typeFilter, setTypeFilter] = useState<'all' | ActivityType>('all');
    const [showFilters, setShowFilters] = useState(false);

    // Filter activities
    const filteredActivities = mockActivities.filter(activity => {
        const matchesSearch =
            activity.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            activity.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'all' || activity.status === statusFilter;
        const matchesType = typeFilter === 'all' || activity.type === typeFilter;
        return matchesSearch && matchesStatus && matchesType;
    });

    // Group by date
    const groupedActivities = filteredActivities.reduce((groups, activity) => {
        const date = activity.date;
        if (!groups[date]) {
            groups[date] = [];
        }
        groups[date].push(activity);
        return groups;
    }, {} as Record<string, Activity[]>);

    const statusOptions: { value: 'all' | ActivityStatus; label: string }[] = [
        { value: 'all', label: 'All' },
        { value: 'pending', label: 'Pending' },
        { value: 'complete', label: 'Paid' },
        { value: 'overdue', label: 'Overdue' },
        { value: 'rejected', label: 'Rejected' },
    ];

    const typeOptions: { value: 'all' | ActivityType; label: string; icon: React.ReactNode }[] = [
        { value: 'all', label: 'All Types', icon: null },
        { value: 'freelancer', label: 'Invoices', icon: <Briefcase size={16} weight="regular" /> },
        { value: 'informal', label: 'Services', icon: <Broom size={16} weight="regular" /> },
        { value: 'casual', label: 'Requests', icon: <Gift size={16} weight="regular" /> },
        { value: 'subscription', label: 'Subscriptions', icon: <Repeat size={16} weight="regular" /> },
    ];

    const handleActivityClick = (activity: Activity) => {
        navigate(`/activity/${activity.type}/${activity.id}`);
    };

    const activeFiltersCount = (statusFilter !== 'all' ? 1 : 0) + (typeFilter !== 'all' ? 1 : 0);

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
                    <span className="text-[17px] font-medium text-neutral-900">All Activity</span>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center relative"
                    >
                        <Funnel size={20} className="text-neutral-700" />
                        {activeFiltersCount > 0 && (
                            <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-brand-primary flex items-center justify-center">
                                <span className="text-[10px] font-bold text-white">{activeFiltersCount}</span>
                            </div>
                        )}
                    </button>
                </div>

                {/* Search Bar */}
                <div className="pb-4">
                    <div className="relative">
                        <MagnifyingGlass size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
                        <input
                            type="text"
                            placeholder="Search activity..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full rounded-xl bg-neutral-100 pl-12 pr-4 py-3 text-[15px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="absolute right-4 top-1/2 -translate-y-1/2"
                            >
                                <X size={18} className="text-neutral-400" />
                            </button>
                        )}
                    </div>
                </div>

                {/* Filter Panel */}
                <AnimatePresence>
                    {showFilters && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="pb-4 space-y-4">
                                {/* Status Filter */}
                                <div>
                                    <span className="text-[12px] font-medium text-neutral-500 uppercase tracking-wider mb-2 block">Status</span>
                                    <div className="flex flex-wrap gap-2">
                                        {statusOptions.map((opt) => (
                                            <button
                                                key={opt.value}
                                                onClick={() => setStatusFilter(opt.value)}
                                                className={`px-3 py-1.5 rounded-full text-[13px] font-medium transition-colors ${
                                                    statusFilter === opt.value
                                                        ? 'bg-brand-primary text-white'
                                                        : 'bg-neutral-100 text-neutral-700'
                                                }`}
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Type Filter */}
                                <div>
                                    <span className="text-[12px] font-medium text-neutral-500 uppercase tracking-wider mb-2 block">Type</span>
                                    <div className="flex flex-wrap gap-2">
                                        {typeOptions.map((opt) => (
                                            <button
                                                key={opt.value}
                                                onClick={() => setTypeFilter(opt.value)}
                                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[13px] font-medium transition-colors ${
                                                    typeFilter === opt.value
                                                        ? 'bg-brand-primary text-white'
                                                        : 'bg-neutral-100 text-neutral-700'
                                                }`}
                                            >
                                                {opt.icon}
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Clear Filters */}
                                {activeFiltersCount > 0 && (
                                    <button
                                        onClick={() => { setStatusFilter('all'); setTypeFilter('all'); }}
                                        className="text-[14px] font-medium text-brand-primary"
                                    >
                                        Clear all filters
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Activity List */}
            <div className="flex-1 overflow-y-auto">
                {Object.keys(groupedActivities).length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-neutral-400">
                        <MagnifyingGlass size={48} className="mb-4" />
                        <span className="text-[16px]">No activity found</span>
                    </div>
                ) : (
                    <div className="px-5 py-4 pb-24">
                        {Object.entries(groupedActivities).map(([date, activities]) => (
                            <div key={date} className="mb-6">
                                <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-2">
                                    {date}
                                </h3>
                                <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
                                    {activities.map((activity, index) => (
                                        <ActivityListItem
                                            key={activity.id}
                                            activity={activity}
                                            isLast={index === activities.length - 1}
                                            onClick={() => handleActivityClick(activity)}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function ActivityListItem({
    activity,
    isLast,
    onClick
}: {
    activity: Activity;
    isLast: boolean;
    onClick: () => void;
}) {
    const getTypeIcon = () => {
        switch (activity.type) {
            case 'freelancer':
                return <Briefcase size={20} weight="regular" className="text-neutral-700" />;
            case 'informal':
                return <Broom size={20} weight="regular" className="text-neutral-700" />;
            case 'casual':
                return <Gift size={20} weight="regular" className="text-neutral-700" />;
            case 'subscription':
                return <Repeat size={20} weight="regular" className="text-neutral-700" />;
        }
    };

    const getStatusLabel = () => {
        switch (activity.status) {
            case 'complete':
                return 'Paid';
            case 'pending':
                return 'Pending';
            case 'overdue':
                return 'Overdue';
            case 'rejected':
                return 'Rejected';
        }
    };

    return (
        <button
            onClick={onClick}
            className={`flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-neutral-50 transition-colors ${
                !isLast ? 'border-b border-neutral-100' : ''
            }`}
        >
            {/* Type Icon - no background */}
            <div className="flex-shrink-0">
                {getTypeIcon()}
            </div>

            {/* Content */}
            <div className="flex-1 flex items-center justify-between">
                <div className="flex flex-col items-start gap-0.5">
                    <span className="text-[17px] font-normal text-neutral-900">
                        {activity.title}
                    </span>
                    <span className="text-[14px] font-light text-neutral-500">
                        {activity.time} · {activity.name}
                    </span>
                </div>
                <div className="flex flex-col items-end gap-0.5">
                    <span className="text-[17px] font-semibold text-neutral-900">
                        {activity.amount}
                    </span>
                    <span className="text-[14px] font-light text-neutral-500">
                        {getStatusLabel()}
                    </span>
                </div>
            </div>
        </button>
    );
}

export default AllActivity;
