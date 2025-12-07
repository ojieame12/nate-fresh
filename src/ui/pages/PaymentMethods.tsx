"use client";

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
    ArrowLeft,
    Plus,
    Bank,
    CreditCard,
    Check,
    CaretRight,
    Lightning,
    Calendar,
    Warning,
    Trash
} from "@phosphor-icons/react";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
    medium: () => Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}),
};

type AccountStatus = 'verified' | 'pending' | 'needs_attention';
type PayoutSchedule = 'instant' | 'daily' | 'weekly';

interface PaymentAccount {
    id: string;
    type: 'stripe' | 'bank' | 'paypal';
    name: string;
    details: string;
    status: AccountStatus;
    isDefault: boolean;
    icon: string;
}

// Mock data
const mockAccounts: PaymentAccount[] = [
    {
        id: '1',
        type: 'stripe',
        name: 'Stripe Express',
        details: 'Connected',
        status: 'verified',
        isDefault: true,
        icon: 'https://res.cloudinary.com/subframe/image/upload/v1764740658/uploads/13740/iougcsuea1b5f91sjhal.png'
    },
    {
        id: '2',
        type: 'bank',
        name: 'Chase Bank',
        details: '••••4523',
        status: 'verified',
        isDefault: false,
        icon: ''
    }
];

const statusConfig: Record<AccountStatus, { label: string; color: string; bgColor: string }> = {
    verified: { label: 'Verified', color: 'text-success-600', bgColor: 'bg-success-50' },
    pending: { label: 'Pending', color: 'text-amber-600', bgColor: 'bg-amber-50' },
    needs_attention: { label: 'Needs Attention', color: 'text-red-600', bgColor: 'bg-red-50' }
};

function PaymentMethods() {
    const navigate = useNavigate();
    const [payoutSchedule, setPayoutSchedule] = useState<PayoutSchedule>('daily');
    const [accounts] = useState(mockAccounts);

    const scheduleOptions: { value: PayoutSchedule; label: string; desc: string }[] = [
        { value: 'instant', label: 'Instant', desc: '1.5% fee' },
        { value: 'daily', label: 'Daily', desc: 'No fee' },
        { value: 'weekly', label: 'Weekly', desc: 'No fee' }
    ];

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
                    <span className="text-[24px] font-semibold text-neutral-900">Payment Methods</span>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-5 py-5" style={{ paddingBottom: 'env(safe-area-inset-bottom, 20px)' }}>
                {/* Connected Accounts */}
                <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-[14px] font-medium text-neutral-500">Connected Accounts</span>
                        <button
                            onClick={() => { haptic.medium(); }}
                            className="flex items-center gap-1 text-brand-primary"
                        >
                            <Plus size={16} weight="bold" />
                            <span className="text-[14px] font-medium">Add</span>
                        </button>
                    </div>
                    <div className="space-y-2">
                        {accounts.map((account) => {
                            const status = statusConfig[account.status];
                            return (
                                <motion.button
                                    key={account.id}
                                    className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white shadow-sm text-left"
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => haptic.light()}
                                >
                                    {/* Icon */}
                                    {account.icon ? (
                                        <img src={account.icon} alt="" className="w-10 h-10 rounded-xl object-cover" />
                                    ) : (
                                        <div className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center">
                                            <Bank size={20} className="text-neutral-600" />
                                        </div>
                                    )}

                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[16px] font-medium text-neutral-900">
                                                {account.name}
                                            </span>
                                            {account.isDefault && (
                                                <span className="px-2 py-0.5 rounded-full bg-brand-50 text-[10px] font-medium text-brand-primary">
                                                    Default
                                                </span>
                                            )}
                                        </div>
                                        <span className="text-[14px] text-neutral-500">{account.details}</span>
                                    </div>

                                    {/* Status */}
                                    <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${status.bgColor}`}>
                                        {account.status === 'verified' && <Check size={12} weight="bold" className={status.color} />}
                                        {account.status === 'needs_attention' && <Warning size={12} className={status.color} />}
                                        <span className={`text-[11px] font-medium ${status.color}`}>
                                            {status.label}
                                        </span>
                                    </div>
                                </motion.button>
                            );
                        })}
                    </div>
                </div>

                {/* Payout Schedule */}
                <div className="mb-6">
                    <span className="text-[14px] font-medium text-neutral-500 block mb-3">Payout Schedule</span>
                    <div className="bg-white rounded-2xl shadow-sm p-1 flex">
                        {scheduleOptions.map((option) => (
                            <button
                                key={option.value}
                                onClick={() => { haptic.light(); setPayoutSchedule(option.value); }}
                                className={`flex-1 py-3 px-2 rounded-xl text-center transition-all ${
                                    payoutSchedule === option.value
                                        ? 'bg-brand-primary text-white'
                                        : 'text-neutral-600'
                                }`}
                            >
                                <div className="flex items-center justify-center gap-1 mb-0.5">
                                    {option.value === 'instant' && <Lightning size={14} weight="fill" />}
                                    {option.value === 'daily' && <Calendar size={14} />}
                                    {option.value === 'weekly' && <Calendar size={14} />}
                                    <span className="text-[14px] font-medium">{option.label}</span>
                                </div>
                                <span className={`text-[11px] ${payoutSchedule === option.value ? 'text-white/70' : 'text-neutral-400'}`}>
                                    {option.desc}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Payout Summary */}
                <div className="mb-6">
                    <span className="text-[14px] font-medium text-neutral-500 block mb-3">This Month</span>
                    <div className="bg-white rounded-2xl shadow-sm p-5">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-[14px] text-neutral-500">Total Received</span>
                            <span className="text-[24px] font-semibold text-neutral-900">$4,280</span>
                        </div>
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-[14px] text-neutral-500">Pending Payout</span>
                            <span className="text-[18px] font-medium text-amber-600">$1,200</span>
                        </div>
                        <div className="flex items-center justify-between pt-4 border-t border-neutral-100">
                            <span className="text-[14px] text-neutral-500">Next Payout</span>
                            <span className="text-[14px] font-medium text-neutral-900">Tomorrow, 9:00 AM</span>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div>
                    <span className="text-[14px] font-medium text-neutral-500 block mb-3">Quick Actions</span>
                    <div className="space-y-2">
                        <button
                            onClick={() => haptic.light()}
                            className="w-full flex items-center justify-between p-4 rounded-2xl bg-white shadow-sm"
                        >
                            <div className="flex items-center gap-3">
                                <CreditCard size={20} className="text-neutral-700" />
                                <span className="text-[15px] font-medium text-neutral-900">Add Bank Account</span>
                            </div>
                            <CaretRight size={18} className="text-neutral-400" />
                        </button>
                        <button
                            onClick={() => haptic.light()}
                            className="w-full flex items-center justify-between p-4 rounded-2xl bg-white shadow-sm"
                        >
                            <div className="flex items-center gap-3">
                                <Lightning size={20} className="text-neutral-700" />
                                <span className="text-[15px] font-medium text-neutral-900">Request Instant Payout</span>
                            </div>
                            <CaretRight size={18} className="text-neutral-400" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default PaymentMethods;
