"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, User, Envelope, Phone, Tag, Check } from "@phosphor-icons/react";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
    medium: () => Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}),
};

type ClientTag = 'VIP' | 'Repeat' | 'New' | 'Lead' | 'Pending';

interface NewClient {
    name: string;
    email: string;
    phone: string;
    tags: ClientTag[];
    notes: string;
}

interface AddClientSheetProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd: (client: NewClient) => void;
}

const availableTags: ClientTag[] = ['VIP', 'Repeat', 'New', 'Lead', 'Pending'];

const tagConfig: Record<ClientTag, { color: string; bgColor: string; selectedBg: string }> = {
    'VIP': { color: 'text-amber-600', bgColor: 'bg-amber-50', selectedBg: 'bg-amber-100 ring-2 ring-amber-400' },
    'Repeat': { color: 'text-blue-600', bgColor: 'bg-blue-50', selectedBg: 'bg-blue-100 ring-2 ring-blue-400' },
    'New': { color: 'text-green-600', bgColor: 'bg-green-50', selectedBg: 'bg-green-100 ring-2 ring-green-400' },
    'Lead': { color: 'text-neutral-500', bgColor: 'bg-neutral-100', selectedBg: 'bg-neutral-200 ring-2 ring-neutral-400' },
    'Pending': { color: 'text-orange-600', bgColor: 'bg-orange-50', selectedBg: 'bg-orange-100 ring-2 ring-orange-400' }
};

export function AddClientSheet({ isOpen, onClose, onAdd }: AddClientSheetProps) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [selectedTags, setSelectedTags] = useState<ClientTag[]>([]);
    const [notes, setNotes] = useState('');

    const handleTagToggle = (tag: ClientTag) => {
        haptic.light();
        setSelectedTags(prev =>
            prev.includes(tag)
                ? prev.filter(t => t !== tag)
                : [...prev, tag]
        );
    };

    const handleSubmit = () => {
        if (!name.trim() || !email.trim()) return;

        haptic.medium();
        onAdd({
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            tags: selectedTags,
            notes: notes.trim()
        });

        // Reset form
        setName('');
        setEmail('');
        setPhone('');
        setSelectedTags([]);
        setNotes('');
        onClose();
    };

    const handleClose = () => {
        haptic.light();
        onClose();
    };

    const isValid = name.trim() && email.trim();

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/40 z-50"
                        onClick={handleClose}
                    />

                    {/* Sheet */}
                    <motion.div
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                        className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl z-50 max-h-[90vh] overflow-hidden"
                        style={{ paddingBottom: 'env(safe-area-inset-bottom, 20px)' }}
                    >
                        {/* Handle */}
                        <div className="flex justify-center pt-3 pb-2">
                            <div className="w-10 h-1 rounded-full bg-neutral-300" />
                        </div>

                        {/* Header */}
                        <div className="flex items-center justify-between px-5 pb-4 border-b border-neutral-100">
                            <span className="text-[20px] font-semibold text-neutral-900">Add Client</span>
                            <button
                                onClick={handleClose}
                                className="w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center"
                            >
                                <X size={18} className="text-neutral-600" />
                            </button>
                        </div>

                        {/* Form */}
                        <div className="px-5 py-5 space-y-5 overflow-y-auto max-h-[60vh]">
                            {/* Name */}
                            <div>
                                <label className="block text-[13px] font-medium text-neutral-500 mb-2">
                                    Name *
                                </label>
                                <div className="relative">
                                    <User size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Client name"
                                        className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-neutral-100 text-[16px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                                    />
                                </div>
                            </div>

                            {/* Email */}
                            <div>
                                <label className="block text-[13px] font-medium text-neutral-500 mb-2">
                                    Email *
                                </label>
                                <div className="relative">
                                    <Envelope size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="client@email.com"
                                        className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-neutral-100 text-[16px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                                    />
                                </div>
                            </div>

                            {/* Phone */}
                            <div>
                                <label className="block text-[13px] font-medium text-neutral-500 mb-2">
                                    Phone (optional)
                                </label>
                                <div className="relative">
                                    <Phone size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
                                    <input
                                        type="tel"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        placeholder="+1 555 123 4567"
                                        className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-neutral-100 text-[16px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                                    />
                                </div>
                            </div>

                            {/* Tags */}
                            <div>
                                <label className="block text-[13px] font-medium text-neutral-500 mb-2">
                                    Tags
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {availableTags.map((tag) => {
                                        const isSelected = selectedTags.includes(tag);
                                        const config = tagConfig[tag];
                                        return (
                                            <button
                                                key={tag}
                                                onClick={() => handleTagToggle(tag)}
                                                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-[14px] font-medium transition-all ${
                                                    isSelected
                                                        ? config.selectedBg
                                                        : config.bgColor
                                                } ${config.color}`}
                                            >
                                                {isSelected && <Check size={14} weight="bold" />}
                                                {tag}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Notes */}
                            <div>
                                <label className="block text-[13px] font-medium text-neutral-500 mb-2">
                                    Notes (optional)
                                </label>
                                <textarea
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    placeholder="Add any notes about this client..."
                                    rows={3}
                                    className="w-full px-4 py-3.5 rounded-xl bg-neutral-100 text-[16px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 resize-none"
                                />
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className="px-5 pt-4 pb-2 border-t border-neutral-100">
                            <button
                                onClick={handleSubmit}
                                disabled={!isValid}
                                className={`w-full py-4 rounded-2xl text-[17px] font-semibold transition-all ${
                                    isValid
                                        ? 'bg-brand-primary text-white'
                                        : 'bg-neutral-200 text-neutral-400'
                                }`}
                            >
                                Add Client
                            </button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}

export default AddClientSheet;
