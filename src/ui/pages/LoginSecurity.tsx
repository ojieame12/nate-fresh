"use client";

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
    ArrowLeft,
    Envelope,
    Lock,
    ShieldCheck,
    FingerprintSimple,
    DeviceMobile,
    Desktop,
    Clock,
    CaretRight,
    SignOut,
    Check,
    Warning,
    MapPin
} from "@phosphor-icons/react";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
    medium: () => Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}),
};

interface Session {
    id: string;
    device: string;
    type: 'mobile' | 'desktop';
    location: string;
    lastActive: string;
    isCurrent: boolean;
}

interface SecurityEvent {
    id: string;
    event: string;
    device: string;
    location: string;
    timestamp: Date;
}

const mockSessions: Session[] = [
    { id: '1', device: 'iPhone 15 Pro', type: 'mobile', location: 'San Francisco, CA', lastActive: 'Now', isCurrent: true },
    { id: '2', device: 'MacBook Pro', type: 'desktop', location: 'San Francisco, CA', lastActive: '2 hours ago', isCurrent: false },
    { id: '3', device: 'iPad Air', type: 'mobile', location: 'San Francisco, CA', lastActive: '3 days ago', isCurrent: false },
];

const mockSecurityEvents: SecurityEvent[] = [
    { id: '1', event: 'Signed in', device: 'iPhone 15 Pro', location: 'San Francisco, CA', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000) },
    { id: '2', event: 'Password changed', device: 'MacBook Pro', location: 'San Francisco, CA', timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    { id: '3', event: 'Two-factor enabled', device: 'iPhone 15 Pro', location: 'San Francisco, CA', timestamp: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) },
];

function LoginSecurity() {
    const navigate = useNavigate();
    const [faceIdEnabled, setFaceIdEnabled] = useState(true);
    const [appLockEnabled, setAppLockEnabled] = useState(false);
    const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);

    const formatEventTime = (date: Date): string => {
        const now = new Date();
        const diff = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

        if (diff < 1) return 'Just now';
        if (diff < 24) return `${diff}h ago`;
        if (diff < 48) return 'Yesterday';
        return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date);
    };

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
                    <span className="text-[24px] font-semibold text-neutral-900">Login & Security</span>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-5 py-5" style={{ paddingBottom: 'env(safe-area-inset-bottom, 20px)' }}>
                {/* Account Security */}
                <div className="mb-6">
                    <span className="text-[14px] font-medium text-neutral-500 block mb-3">Account Security</span>
                    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                        <button
                            onClick={() => haptic.light()}
                            className="w-full flex items-center justify-between p-4 border-b border-neutral-50"
                        >
                            <div className="flex items-center gap-3">
                                <Envelope size={20} className="text-neutral-900" />
                                <div className="text-left">
                                    <span className="text-[14px] text-neutral-500 block">Email</span>
                                    <span className="text-[15px] font-medium text-neutral-900">j••••@gmail.com</span>
                                </div>
                            </div>
                            <span className="text-[14px] font-medium text-brand-primary">Change</span>
                        </button>
                        <button
                            onClick={() => haptic.light()}
                            className="w-full flex items-center justify-between p-4 border-b border-neutral-50"
                        >
                            <div className="flex items-center gap-3">
                                <Lock size={20} className="text-neutral-900" />
                                <div className="text-left">
                                    <span className="text-[14px] text-neutral-500 block">Password</span>
                                    <span className="text-[15px] font-medium text-neutral-900">Last changed 30 days ago</span>
                                </div>
                            </div>
                            <span className="text-[14px] font-medium text-brand-primary">Change</span>
                        </button>
                        <div className="flex items-center justify-between p-4">
                            <div className="flex items-center gap-3">
                                <ShieldCheck size={20} className="text-neutral-900" />
                                <div>
                                    <span className="text-[15px] font-medium text-neutral-900 block">Two-Factor Authentication</span>
                                    <span className="text-[13px] text-neutral-500">Extra security for your account</span>
                                </div>
                            </div>
                            <button
                                onClick={() => { haptic.medium(); setTwoFactorEnabled(!twoFactorEnabled); }}
                                className={`w-12 h-7 rounded-full transition-colors ${twoFactorEnabled ? 'bg-brand-primary' : 'bg-neutral-200'}`}
                            >
                                <motion.div
                                    className="w-6 h-6 bg-white rounded-full shadow-sm"
                                    animate={{ x: twoFactorEnabled ? 22 : 2 }}
                                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Biometrics & Quick Access */}
                <div className="mb-6">
                    <span className="text-[14px] font-medium text-neutral-500 block mb-3">Biometrics & Quick Access</span>
                    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                        <div className="flex items-center justify-between p-4 border-b border-neutral-50">
                            <div className="flex items-center gap-3">
                                <FingerprintSimple size={20} className="text-neutral-900" />
                                <div>
                                    <span className="text-[15px] font-medium text-neutral-900 block">Face ID</span>
                                    <span className="text-[13px] text-neutral-500">Sign in with Face ID</span>
                                </div>
                            </div>
                            <button
                                onClick={() => { haptic.medium(); setFaceIdEnabled(!faceIdEnabled); }}
                                className={`w-12 h-7 rounded-full transition-colors ${faceIdEnabled ? 'bg-brand-primary' : 'bg-neutral-200'}`}
                            >
                                <motion.div
                                    className="w-6 h-6 bg-white rounded-full shadow-sm"
                                    animate={{ x: faceIdEnabled ? 22 : 2 }}
                                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                />
                            </button>
                        </div>
                        <div className="flex items-center justify-between p-4 border-b border-neutral-50">
                            <div className="flex items-center gap-3">
                                <Lock size={20} className="text-neutral-900" />
                                <div>
                                    <span className="text-[15px] font-medium text-neutral-900 block">App Lock</span>
                                    <span className="text-[13px] text-neutral-500">Require Face ID on open</span>
                                </div>
                            </div>
                            <button
                                onClick={() => { haptic.medium(); setAppLockEnabled(!appLockEnabled); }}
                                className={`w-12 h-7 rounded-full transition-colors ${appLockEnabled ? 'bg-brand-primary' : 'bg-neutral-200'}`}
                            >
                                <motion.div
                                    className="w-6 h-6 bg-white rounded-full shadow-sm"
                                    animate={{ x: appLockEnabled ? 22 : 2 }}
                                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                />
                            </button>
                        </div>
                        <button
                            onClick={() => haptic.light()}
                            className="w-full flex items-center justify-between p-4"
                        >
                            <div className="flex items-center gap-3">
                                <Clock size={20} className="text-neutral-900" />
                                <div className="text-left">
                                    <span className="text-[15px] font-medium text-neutral-900 block">Auto-Lock Timer</span>
                                    <span className="text-[13px] text-neutral-500">Lock after inactivity</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-[14px] text-neutral-500">5 minutes</span>
                                <CaretRight size={16} className="text-neutral-400" />
                            </div>
                        </button>
                    </div>
                </div>

                {/* Active Sessions */}
                <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-[14px] font-medium text-neutral-500">Active Sessions</span>
                        <button
                            onClick={() => haptic.light()}
                            className="text-[13px] font-medium text-red-500"
                        >
                            Sign Out All
                        </button>
                    </div>
                    <div className="space-y-2">
                        {mockSessions.map((session) => (
                            <motion.div
                                key={session.id}
                                className="flex items-center gap-3 p-4 rounded-2xl bg-white shadow-sm"
                                whileTap={{ scale: 0.98 }}
                            >
                                {session.type === 'mobile' ? (
                                    <DeviceMobile size={24} className="text-neutral-900" />
                                ) : (
                                    <Desktop size={24} className="text-neutral-900" />
                                )}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className="text-[15px] font-medium text-neutral-900">
                                            {session.device}
                                        </span>
                                        {session.isCurrent && (
                                            <span className="px-2 py-0.5 rounded-full bg-success-50 text-[10px] font-medium text-success-600">
                                                Current
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 text-[13px] text-neutral-500">
                                        <MapPin size={12} />
                                        <span>{session.location}</span>
                                        <span>•</span>
                                        <span>{session.lastActive}</span>
                                    </div>
                                </div>
                                {!session.isCurrent && (
                                    <button
                                        onClick={(e) => { e.stopPropagation(); haptic.light(); }}
                                        className="p-2"
                                    >
                                        <SignOut size={18} className="text-neutral-400" />
                                    </button>
                                )}
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Security Log */}
                <div>
                    <span className="text-[14px] font-medium text-neutral-500 block mb-3">Recent Activity</span>
                    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                        {mockSecurityEvents.map((event, index) => (
                            <div
                                key={event.id}
                                className={`flex items-center gap-3 p-4 ${index < mockSecurityEvents.length - 1 ? 'border-b border-neutral-50' : ''}`}
                            >
                                <div className="w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center">
                                    {event.event === 'Signed in' && <Check size={14} className="text-success-600" />}
                                    {event.event === 'Password changed' && <Lock size={14} className="text-amber-600" />}
                                    {event.event === 'Two-factor enabled' && <ShieldCheck size={14} className="text-brand-primary" />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <span className="text-[15px] font-medium text-neutral-900 block">
                                        {event.event}
                                    </span>
                                    <span className="text-[12px] text-neutral-500">
                                        {event.device} • {event.location}
                                    </span>
                                </div>
                                <span className="text-[12px] text-neutral-400">
                                    {formatEventTime(event.timestamp)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default LoginSecurity;
