"use client";

import React, { useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft,
    Broom,
    Clock,
    Check,
    MapPin,
    Play,
    Pause,
    Microphone,
    CalendarBlank,
    User,
    Phone,
    DotsThree,
    Trash,
    Bell,
    X,
    Copy,
    Repeat
} from "@phosphor-icons/react";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
    medium: () => Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}),
};

// Mock service data
const mockService = {
    id: 'act-3',
    serviceType: 'cleaning',
    client: {
        name: 'Mrs. Johnson',
        phone: '+1 555 234 5678',
        address: '123 Oak Street, Apt 4B'
    },
    work: {
        description: 'Deep cleaned the entire house including kitchen, bathrooms, bedrooms and living areas. Organized closets and cleaned windows.',
        location: '123 Oak Street, Apt 4B'
    },
    pricing: {
        hoursWorked: 4,
        hourlyRate: 35,
        total: 140
    },
    frequency: 'weekly',
    status: 'pending' as 'pending' | 'complete',
    createdAt: 'Dec 6, 2024',
    hasVoicePitch: true,
    timeline: [
        { id: 1, event: 'Invoice Sent', date: 'Dec 6, 2024', time: '2:30 PM' },
        { id: 2, event: 'Service Completed', date: 'Dec 6, 2024', time: '2:00 PM' },
    ]
};

function InformalActivityDetail() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [showOptions, setShowOptions] = useState(false);
    const [isPlayingVoice, setIsPlayingVoice] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const getStatusBadge = () => {
        switch (mockService.status) {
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
            default:
                return null;
        }
    };

    const getServiceIcon = () => {
        switch (mockService.serviceType) {
            case 'cleaning':
                return <Broom size={20} weight="fill" className="text-amber-500" />;
            default:
                return <Broom size={20} weight="fill" className="text-amber-500" />;
        }
    };

    const getFrequencyLabel = (freq: string) => {
        const labels: Record<string, string> = {
            'one_time': 'One-time',
            'weekly': 'Weekly',
            'biweekly': 'Bi-weekly',
            'monthly': 'Monthly',
            'as_needed': 'As needed'
        };
        return labels[freq] || freq;
    };

    const playVoicePitch = () => {
        // Mock play audio
        setIsPlayingVoice(true);
        setTimeout(() => setIsPlayingVoice(false), 3000);
    };

    const stopVoicePitch = () => {
        setIsPlayingVoice(false);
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
                        {getServiceIcon()}
                        <span className="text-[17px] font-medium text-neutral-900">Service Invoice</span>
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
                        <div className="bg-gradient-to-br from-amber-500 to-orange-600 px-5 py-5">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2 bg-white/20 rounded-full px-3 py-1">
                                    <Broom size={14} className="text-white" />
                                    <span className="text-[13px] text-white font-medium capitalize">
                                        {mockService.serviceType}
                                    </span>
                                </div>
                                {getStatusBadge()}
                            </div>
                            <p className="text-[14px] text-white/70 mb-2">
                                For {mockService.client.name}
                            </p>
                            <div className="flex items-end justify-between">
                                <div>
                                    <span className="text-[13px] text-white/50 block">Total Amount</span>
                                    <span className="text-[36px] font-light text-white">
                                        ${mockService.pricing.total}
                                    </span>
                                </div>
                                <div className="flex items-center gap-1.5 bg-white/20 rounded-full px-3 py-1.5">
                                    <Repeat size={14} className="text-white" />
                                    <span className="text-[12px] text-white">{getFrequencyLabel(mockService.frequency)}</span>
                                </div>
                            </div>
                        </div>

                        {/* Quick Info */}
                        <div className="grid grid-cols-2 divide-x divide-neutral-100 border-b border-neutral-100">
                            <div className="p-4">
                                <span className="text-[12px] text-neutral-500 block mb-1">Hours Worked</span>
                                <span className="text-[14px] font-medium text-neutral-900">{mockService.pricing.hoursWorked} hrs</span>
                            </div>
                            <div className="p-4">
                                <span className="text-[12px] text-neutral-500 block mb-1">Rate</span>
                                <span className="text-[14px] font-medium text-neutral-900">${mockService.pricing.hourlyRate}/hr</span>
                            </div>
                        </div>

                        {/* Details */}
                        <div className="p-4 space-y-5">
                            {/* Voice Pitch */}
                            {mockService.hasVoicePitch && (
                                <div>
                                    <h3 className="text-[12px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                                        Your Pitch
                                    </h3>
                                    <div className="flex items-center gap-4 p-4 rounded-2xl bg-amber-50">
                                        <button
                                            onClick={isPlayingVoice ? stopVoicePitch : playVoicePitch}
                                            className="w-12 h-12 rounded-full bg-amber-500 flex items-center justify-center"
                                        >
                                            {isPlayingVoice ? (
                                                <Pause size={24} weight="fill" className="text-white" />
                                            ) : (
                                                <Play size={24} weight="fill" className="text-white ml-0.5" />
                                            )}
                                        </button>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <Microphone size={16} className="text-amber-500" />
                                                <span className="text-[15px] font-medium text-neutral-900">Voice Intro</span>
                                            </div>
                                            <span className="text-[13px] text-neutral-500">0:15</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Client Info */}
                            <div>
                                <h3 className="text-[12px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                                    Client
                                </h3>
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                        <User size={18} className="text-neutral-400" />
                                        <span className="text-[15px] text-neutral-800">{mockService.client.name}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Phone size={18} className="text-neutral-400" />
                                        <span className="text-[15px] text-neutral-800">{mockService.client.phone}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <MapPin size={18} className="text-neutral-400" />
                                        <span className="text-[15px] text-neutral-800">{mockService.client.address}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Work Description */}
                            <div>
                                <h3 className="text-[12px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                                    Work Completed
                                </h3>
                                <p className="text-[15px] text-neutral-700 leading-relaxed">
                                    {mockService.work.description}
                                </p>
                            </div>

                            {/* Timeline */}
                            <div>
                                <h3 className="text-[12px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                                    Timeline
                                </h3>
                                <div className="space-y-3">
                                    {mockService.timeline.map((event, index) => (
                                        <div key={event.id} className="flex gap-4">
                                            <div className="flex flex-col items-center">
                                                <div className={`w-2.5 h-2.5 rounded-full ${
                                                    index === 0 ? 'bg-amber-500' : 'bg-neutral-300'
                                                }`} />
                                                {index < mockService.timeline.length - 1 && (
                                                    <div className="w-0.5 h-6 bg-neutral-200 mt-1" />
                                                )}
                                            </div>
                                            <div>
                                                <span className="text-[14px] font-medium text-neutral-900 block">{event.event}</span>
                                                <span className="text-[12px] text-neutral-500">
                                                    {event.date} at {event.time}
                                                </span>
                                            </div>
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
                        onClick={() => haptic.light()}
                        className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-neutral-100 text-neutral-700"
                    >
                        <Copy size={20} weight="bold" />
                        <span className="text-[15px] font-medium">Rebill</span>
                    </button>
                    <button
                        onClick={() => haptic.medium()}
                        className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-amber-500 text-white"
                    >
                        <Bell size={20} weight="bold" />
                        <span className="text-[15px] font-medium">Send Reminder</span>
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
                                        <CalendarBlank size={22} className="text-neutral-700" />
                                        <span className="text-[16px] text-neutral-900">Schedule Next Service</span>
                                    </button>
                                    <button className="flex items-center gap-4 w-full py-3 text-left">
                                        <Trash size={22} className="text-red-500" />
                                        <span className="text-[16px] text-red-500">Cancel Invoice</span>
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

export default InformalActivityDetail;
