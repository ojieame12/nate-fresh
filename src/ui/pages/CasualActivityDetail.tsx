"use client";

import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft,
    Gift,
    Heart,
    Clock,
    Link as LinkIcon,
    PaperPlaneTilt,
    Check,
    DotsThree,
    Trash,
    Bell,
    X
} from "@phosphor-icons/react";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
    medium: () => Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}),
};

interface Message {
    id: string;
    sender: 'me' | 'them';
    text: string;
    time: string;
    read: boolean;
}

// Mock data for the request
const mockRequest = {
    id: 'act-4',
    recipient: {
        name: 'John',
        relationship: 'partner',
        phone: '+1 555 234 5678'
    },
    item: {
        name: 'Brazilian Lace Wig',
        description: "I've been wanting this for so long and it would make me so happy. It's the one I showed you last week!",
        link: 'https://example.com/wig',
        imageUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400'
    },
    amount: 250,
    urgency: 'this_week',
    status: 'pending' as 'pending' | 'complete',
    createdAt: 'Dec 6, 2024',
    messages: [
        { id: 'm1', sender: 'me' as const, text: 'Hey babe! I really need this wig for the party next week', time: '2:30 PM', read: true },
        { id: 'm2', sender: 'them' as const, text: 'Haha that looks nice! Let me think about it', time: '2:45 PM', read: true },
        { id: 'm3', sender: 'me' as const, text: 'Thank you!! You\'re the best', time: '2:46 PM', read: true },
        { id: 'm4', sender: 'them' as const, text: 'How soon do you need it?', time: '3:00 PM', read: false },
        { id: 'm5', sender: 'them' as const, text: 'I get paid Friday so maybe then?', time: '3:01 PM', read: false },
    ]
};

function CasualActivityDetail() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [messages, setMessages] = useState<Message[]>(mockRequest.messages);
    const [newMessage, setNewMessage] = useState('');
    const [showOptions, setShowOptions] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const sendMessage = () => {
        if (!newMessage.trim()) return;

        haptic.light();
        const message: Message = {
            id: `m${messages.length + 1}`,
            sender: 'me',
            text: newMessage.trim(),
            time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
            read: false
        };

        setMessages([...messages, message]);
        setNewMessage('');
    };

    const getStatusBadge = () => {
        switch (mockRequest.status) {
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

    const getUrgencyLabel = (urgency: string) => {
        const labels: Record<string, string> = {
            'asap': 'ASAP',
            'this_week': 'This week',
            'no_rush': 'No rush'
        };
        return labels[urgency] || urgency;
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
                        <Gift size={20} weight="fill" className="text-pink-500" />
                        <span className="text-[17px] font-medium text-neutral-900">Gift Request</span>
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
                {/* Request Summary Card */}
                <div className="px-5 py-4">
                    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                        {/* Header */}
                        <div className="bg-gradient-to-br from-pink-500 to-rose-600 px-5 py-4">
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <Heart size={16} weight="fill" className="text-white/80" />
                                    <span className="text-[13px] text-white/80">{mockRequest.recipient.relationship}</span>
                                </div>
                                {getStatusBadge()}
                            </div>
                            <div className="flex items-center justify-between">
                                <div>
                                    <span className="text-[14px] text-white/60 block">To {mockRequest.recipient.name}</span>
                                    <span className="text-[32px] font-light text-white">${mockRequest.amount}</span>
                                </div>
                                <div className="flex items-center gap-1.5 bg-white/20 rounded-full px-3 py-1.5">
                                    <Clock size={14} className="text-white" />
                                    <span className="text-[12px] text-white">{getUrgencyLabel(mockRequest.urgency)}</span>
                                </div>
                            </div>
                        </div>

                        {/* Item Details */}
                        <div className="p-4">
                            <div className="flex gap-4">
                                {mockRequest.item.imageUrl && (
                                    <img
                                        src={mockRequest.item.imageUrl}
                                        alt={mockRequest.item.name}
                                        className="w-20 h-20 rounded-xl object-cover flex-shrink-0"
                                    />
                                )}
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-[16px] font-medium text-neutral-900 mb-1">
                                        {mockRequest.item.name}
                                    </h3>
                                    <p className="text-[13px] text-neutral-500 line-clamp-2">
                                        {mockRequest.item.description}
                                    </p>
                                    {mockRequest.item.link && (
                                        <a
                                            href={mockRequest.item.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-1 mt-2 text-[13px] text-pink-500 font-medium"
                                        >
                                            <LinkIcon size={14} />
                                            View item
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Messages Section */}
                <div className="px-5">
                    <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                        Messages
                    </h3>
                    <div className="bg-white rounded-2xl shadow-sm p-4">
                        <div className="space-y-4">
                            {messages.map((message) => (
                                <MessageBubble key={message.id} message={message} />
                            ))}
                            <div ref={messagesEndRef} />
                        </div>
                    </div>
                </div>

                {/* Spacer for input */}
                <div className="h-24" />
            </div>

            {/* Message Input */}
            <div
                className="flex-none bg-white border-t border-neutral-100 px-5 pt-3"
                style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 12px)' }}
            >
                <div className="flex items-center gap-3">
                    <input
                        ref={inputRef}
                        type="text"
                        placeholder="Send a message..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                        className="flex-1 rounded-full bg-neutral-100 px-5 py-3 text-[15px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-pink-500/30"
                    />
                    <button
                        onClick={sendMessage}
                        disabled={!newMessage.trim()}
                        className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                            newMessage.trim()
                                ? 'bg-pink-500 text-white'
                                : 'bg-neutral-100 text-neutral-400'
                        }`}
                    >
                        <PaperPlaneTilt size={22} weight="fill" />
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
                                        <Bell size={22} className="text-neutral-700" />
                                        <span className="text-[16px] text-neutral-900">Send Reminder</span>
                                    </button>
                                    <button className="flex items-center gap-4 w-full py-3 text-left">
                                        <Trash size={22} className="text-red-500" />
                                        <span className="text-[16px] text-red-500">Cancel Request</span>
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

function MessageBubble({ message }: { message: Message }) {
    const isMe = message.sender === 'me';

    return (
        <div className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
            <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
                    isMe
                        ? 'bg-pink-500 text-white rounded-br-md'
                        : 'bg-neutral-100 text-neutral-900 rounded-bl-md'
                }`}
            >
                <p className="text-[15px]">{message.text}</p>
                <div className={`flex items-center gap-1 mt-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <span className={`text-[11px] ${isMe ? 'text-white/60' : 'text-neutral-400'}`}>
                        {message.time}
                    </span>
                    {isMe && message.read && (
                        <Check size={12} weight="bold" className="text-white/60" />
                    )}
                </div>
            </div>
        </div>
    );
}

export default CasualActivityDetail;
