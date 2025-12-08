"use client";

import React from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft,
    DotsThree,
    X,
    Check
} from "@phosphor-icons/react";
import type { ReactNode, ComponentType } from "react";

// Status badge component
export type ActivityStatus = 'pending' | 'complete' | 'overdue' | 'active' | 'cancelled' | 'paused';

export function StatusBadge({ status }: { status: ActivityStatus }) {
    switch (status) {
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
        case 'active':
            return (
                <div className="flex items-center gap-1 rounded-full bg-green-100 px-3 py-1">
                    <Check size={14} weight="bold" className="text-green-600" />
                    <span className="text-[13px] font-medium text-green-700">Active</span>
                </div>
            );
        case 'cancelled':
            return (
                <div className="rounded-full bg-neutral-200 px-3 py-1">
                    <span className="text-[13px] font-medium text-neutral-600">Cancelled</span>
                </div>
            );
        case 'paused':
            return (
                <div className="rounded-full bg-amber-100 px-3 py-1">
                    <span className="text-[13px] font-medium text-amber-700">Paused</span>
                </div>
            );
        default:
            return null;
    }
}

// Options menu component
export interface OptionMenuItem {
    icon: ComponentType<{ size: number; className?: string; weight?: string }>;
    label: string;
    onClick: () => void;
    danger?: boolean;
}

export function OptionsMenu({
    isOpen,
    onClose,
    options
}: {
    isOpen: boolean;
    onClose: () => void;
    options: OptionMenuItem[];
}) {
    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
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
                                <button onClick={onClose}>
                                    <X size={24} className="text-neutral-500" />
                                </button>
                            </div>
                            <div className="space-y-2">
                                {options.map((option, index) => {
                                    const Icon = option.icon;
                                    return (
                                        <button
                                            key={index}
                                            onClick={() => {
                                                option.onClick();
                                                onClose();
                                            }}
                                            className="flex items-center gap-4 w-full py-3 text-left"
                                        >
                                            <Icon
                                                size={22}
                                                className={option.danger ? 'text-red-500' : 'text-neutral-700'}
                                            />
                                            <span className={`text-[16px] ${option.danger ? 'text-red-500' : 'text-neutral-900'}`}>
                                                {option.label}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}

// Header component
export function ActivityDetailHeader({
    icon,
    title,
    onOptionsClick
}: {
    icon: ReactNode;
    title: string;
    onOptionsClick: () => void;
}) {
    const navigate = useNavigate();

    return (
        <div className="flex-none bg-white border-b border-neutral-100 px-5" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
            <div className="flex items-center justify-between py-4">
                <button
                    onClick={() => navigate(-1)}
                    className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center"
                >
                    <ArrowLeft size={20} className="text-neutral-700" />
                </button>
                <div className="flex items-center gap-2">
                    {icon}
                    <span className="text-[17px] font-medium text-neutral-900">{title}</span>
                </div>
                <button
                    onClick={onOptionsClick}
                    className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center"
                >
                    <DotsThree size={20} weight="bold" className="text-neutral-700" />
                </button>
            </div>
        </div>
    );
}

// Bottom action bar component
export function BottomActionBar({
    children
}: {
    children: ReactNode;
}) {
    return (
        <div
            className="flex-none bg-white border-t border-neutral-100 px-5 pt-4"
            style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 16px)' }}
        >
            <div className="flex gap-3">
                {children}
            </div>
        </div>
    );
}

// Action button component
export function ActionButton({
    onClick,
    icon,
    label,
    variant = 'secondary',
    className = ''
}: {
    onClick: () => void;
    icon: ReactNode;
    label: string;
    variant?: 'primary' | 'secondary' | 'brand' | 'amber' | 'emerald' | 'pink';
    className?: string;
}) {
    const variants = {
        primary: 'bg-brand-primary text-white',
        secondary: 'bg-neutral-100 text-neutral-700',
        brand: 'bg-brand-primary text-white',
        amber: 'bg-amber-500 text-white',
        emerald: 'bg-emerald-500 text-white',
        pink: 'bg-pink-500 text-white'
    };

    return (
        <button
            onClick={onClick}
            className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl ${variants[variant]} ${className}`}
        >
            {icon}
            <span className="text-[15px] font-medium">{label}</span>
        </button>
    );
}

// Timeline component
export interface TimelineEvent {
    id: string | number;
    event: string;
    date: string;
    time: string;
    amount?: string;
}

export function Timeline({
    events,
    accentColor = 'green'
}: {
    events: TimelineEvent[];
    accentColor?: 'green' | 'amber' | 'emerald' | 'pink' | 'brand';
}) {
    const colorMap = {
        green: 'bg-green-500',
        amber: 'bg-amber-500',
        emerald: 'bg-emerald-500',
        pink: 'bg-pink-500',
        brand: 'bg-brand-primary'
    };

    return (
        <div className="space-y-4">
            {events.map((event, index) => (
                <div key={event.id} className="flex gap-4">
                    <div className="flex flex-col items-center">
                        <div className={`w-3 h-3 rounded-full ${
                            index === 0 ? colorMap[accentColor] : 'bg-neutral-300'
                        }`} />
                        {index < events.length - 1 && (
                            <div className="w-0.5 h-full bg-neutral-200 mt-1" />
                        )}
                    </div>
                    <div className="flex-1 pb-4">
                        <div className="flex items-center justify-between">
                            <span className="text-[14px] font-medium text-neutral-900">{event.event}</span>
                            {event.amount && (
                                <span className={`text-[14px] font-semibold text-${accentColor}-600`}>{event.amount}</span>
                            )}
                        </div>
                        <span className="text-[12px] text-neutral-500">
                            {event.date} at {event.time}
                        </span>
                    </div>
                </div>
            ))}
        </div>
    );
}

// Section header component
export function SectionHeader({ children }: { children: string }) {
    return (
        <h3 className="text-[12px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
            {children}
        </h3>
    );
}

// Info row component
export function InfoRow({
    icon,
    children
}: {
    icon: ReactNode;
    children: ReactNode;
}) {
    return (
        <div className="flex items-center gap-3">
            {icon}
            <span className="text-[15px] text-neutral-800">{children}</span>
        </div>
    );
}
