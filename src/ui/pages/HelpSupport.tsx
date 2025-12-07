"use client";

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft,
    MagnifyingGlass,
    Question,
    ChatCircle,
    Envelope,
    CaretRight,
    CaretDown,
    Book,
    Headset,
    FileText,
    Shield,
    CreditCard,
    Users,
    Lightning
} from "@phosphor-icons/react";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
};

interface FAQItem {
    id: string;
    question: string;
    answer: string;
    category: string;
}

const faqData: FAQItem[] = [
    {
        id: '1',
        category: 'Payments',
        question: 'How do I receive payments from clients?',
        answer: 'Share your payment link with clients via email, SMS, or directly in the app. When they pay, funds are deposited to your connected bank account according to your payout schedule.'
    },
    {
        id: '2',
        category: 'Payments',
        question: 'What are the payment processing fees?',
        answer: 'We charge 2.9% + $0.30 per successful card payment. ACH bank transfers are 0.8% with a $5 cap. Instant payouts have an additional 1.5% fee.'
    },
    {
        id: '3',
        category: 'Contracts',
        question: 'How do I create a contract for a client?',
        answer: 'Go to your client\'s detail page and tap "New Contract". You can use our templates or create a custom contract. Clients can sign digitally.'
    },
    {
        id: '4',
        category: 'Account',
        question: 'How do I change my payout schedule?',
        answer: 'Go to Payment Methods in the menu, then select your preferred payout schedule: Instant (1.5% fee), Daily (free), or Weekly (free).'
    },
    {
        id: '5',
        category: 'Account',
        question: 'How do I add a new bank account?',
        answer: 'Navigate to Payment Methods and tap "Add Bank Account". You\'ll need to verify your account through micro-deposits or instant verification.'
    },
];

const categories = [
    { id: 'getting-started', label: 'Getting Started', icon: Book },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'clients', label: 'Clients', icon: Users },
    { id: 'contracts', label: 'Contracts', icon: FileText },
    { id: 'security', label: 'Security', icon: Shield },
];

function HelpSupport() {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);

    const filteredFAQs = searchQuery
        ? faqData.filter(faq =>
            faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
            faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
        )
        : faqData;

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
                    <span className="text-[24px] font-semibold text-neutral-900">Help & Support</span>
                </div>

                {/* Search */}
                <div className="relative mb-4">
                    <MagnifyingGlass size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
                    <input
                        type="text"
                        placeholder="Search help articles..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 rounded-xl bg-neutral-100 text-[16px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                    />
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-5 py-5" style={{ paddingBottom: 'env(safe-area-inset-bottom, 20px)' }}>
                {/* Quick Contact */}
                <div className="flex gap-3 mb-6">
                    <motion.button
                        className="flex-1 flex flex-col items-center gap-2 p-4 rounded-2xl bg-brand-primary text-white"
                        whileTap={{ scale: 0.98 }}
                        onClick={() => haptic.light()}
                    >
                        <ChatCircle size={24} weight="fill" />
                        <span className="text-[14px] font-medium">Live Chat</span>
                        <span className="text-[11px] opacity-70">Available now</span>
                    </motion.button>
                    <motion.button
                        className="flex-1 flex flex-col items-center gap-2 p-4 rounded-2xl bg-white shadow-sm"
                        whileTap={{ scale: 0.98 }}
                        onClick={() => haptic.light()}
                    >
                        <Envelope size={24} className="text-neutral-700" />
                        <span className="text-[14px] font-medium text-neutral-900">Email Us</span>
                        <span className="text-[11px] text-neutral-400">24hr response</span>
                    </motion.button>
                </div>

                {/* Help Categories */}
                {!searchQuery && (
                    <div className="mb-6">
                        <span className="text-[14px] font-medium text-neutral-500 block mb-3">Browse Topics</span>
                        <div className="grid grid-cols-2 gap-2">
                            {categories.map((cat) => (
                                <motion.button
                                    key={cat.id}
                                    className="flex items-center gap-3 p-4 rounded-2xl bg-white shadow-sm text-left"
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => haptic.light()}
                                >
                                    <cat.icon size={20} className="text-neutral-900" />
                                    <span className="text-[14px] font-medium text-neutral-900">{cat.label}</span>
                                </motion.button>
                            ))}
                        </div>
                    </div>
                )}

                {/* FAQ Section */}
                <div className="mb-6">
                    <span className="text-[14px] font-medium text-neutral-500 block mb-3">
                        {searchQuery ? 'Search Results' : 'Frequently Asked'}
                    </span>
                    <div className="space-y-2">
                        {filteredFAQs.map((faq) => (
                            <motion.div
                                key={faq.id}
                                className="bg-white rounded-2xl shadow-sm overflow-hidden"
                            >
                                <button
                                    className="w-full flex items-center justify-between p-4 text-left"
                                    onClick={() => {
                                        haptic.light();
                                        setExpandedFAQ(expandedFAQ === faq.id ? null : faq.id);
                                    }}
                                >
                                    <div className="flex-1 pr-3">
                                        <span className="text-[10px] font-medium text-brand-primary uppercase tracking-wide block mb-1">
                                            {faq.category}
                                        </span>
                                        <span className="text-[15px] font-medium text-neutral-900">
                                            {faq.question}
                                        </span>
                                    </div>
                                    <motion.div
                                        animate={{ rotate: expandedFAQ === faq.id ? 180 : 0 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <CaretDown size={18} className="text-neutral-400" />
                                    </motion.div>
                                </button>
                                <AnimatePresence>
                                    {expandedFAQ === faq.id && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.2 }}
                                        >
                                            <div className="px-4 pb-4 pt-0">
                                                <div className="pt-3 border-t border-neutral-100">
                                                    <p className="text-[14px] text-neutral-600 leading-relaxed">
                                                        {faq.answer}
                                                    </p>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        ))}
                    </div>

                    {filteredFAQs.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-10">
                            <Question size={32} className="text-neutral-300 mb-3" />
                            <span className="text-[15px] text-neutral-500">No results found</span>
                        </div>
                    )}
                </div>

                {/* Additional Resources */}
                {!searchQuery && (
                    <div>
                        <span className="text-[14px] font-medium text-neutral-500 block mb-3">More Resources</span>
                        <div className="space-y-2">
                            <button
                                onClick={() => haptic.light()}
                                className="w-full flex items-center justify-between p-4 rounded-2xl bg-white shadow-sm"
                            >
                                <div className="flex items-center gap-3">
                                    <Headset size={20} className="text-neutral-900" />
                                    <div className="text-left">
                                        <span className="text-[15px] font-medium text-neutral-900 block">Schedule a Call</span>
                                        <span className="text-[12px] text-neutral-400">Talk to our support team</span>
                                    </div>
                                </div>
                                <CaretRight size={18} className="text-neutral-400" />
                            </button>
                            <button
                                onClick={() => haptic.light()}
                                className="w-full flex items-center justify-between p-4 rounded-2xl bg-white shadow-sm"
                            >
                                <div className="flex items-center gap-3">
                                    <Lightning size={20} className="text-neutral-900" />
                                    <div className="text-left">
                                        <span className="text-[15px] font-medium text-neutral-900 block">What's New</span>
                                        <span className="text-[12px] text-neutral-400">Latest features & updates</span>
                                    </div>
                                </div>
                                <CaretRight size={18} className="text-neutral-400" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default HelpSupport;
