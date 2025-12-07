"use client";

import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft,
    PencilSimple,
    PaperPlaneTilt,
    Check,
    User,
    Play,
    Pause,
    Microphone,
    VideoCamera,
    Phone,
    Gift,
    Clock,
    Link as LinkIcon,
    Heart,
    Users,
    House,
    UserCircle,
    Briefcase,
    DotsThree,
    ChatCircle,
    Sparkle,
    Eye
} from "@phosphor-icons/react";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
    medium: () => Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}),
};

// Mock request data
const mockRequestData = {
    relationship: "partner",
    recipient: {
        name: "John",
        phone: "+1 555 234 5678"
    },
    item: {
        name: "Brazilian Lace Wig",
        description: "I've been wanting this for so long and it would make me so happy. It's the one I showed you last week!",
        link: "https://example.com/wig"
    },
    amount: 250,
    urgency: "this_week"
};

function CasualPreview() {
    const navigate = useNavigate();
    const location = useLocation();
    const [isLoading, setIsLoading] = useState(true);
    const [loadingStep, setLoadingStep] = useState(0);
    const [showSavedToast, setShowSavedToast] = useState(false);
    const [isPlayingVoice, setIsPlayingVoice] = useState(false);
    const [showMessagePreview, setShowMessagePreview] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    // Get form data from navigation state
    const formData = location.state?.formData;
    const requestData = location.state?.requestData || mockRequestData;

    // Check if coming back from edit with saved changes
    useEffect(() => {
        if (location.state?.saved) {
            setShowSavedToast(true);
            setTimeout(() => setShowSavedToast(false), 2500);
        }
    }, [location.state?.saved]);

    // Simulate AI generation with steps
    useEffect(() => {
        const steps = [
            { delay: 600, step: 1 },
            { delay: 1200, step: 2 },
            { delay: 1800, step: 3 },
        ];

        steps.forEach(({ delay, step }) => {
            setTimeout(() => setLoadingStep(step), delay);
        });

        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 2200);
        return () => clearTimeout(timer);
    }, []);

    const handleEdit = () => {
        haptic.light();
        navigate('/casual-edit', { state: { formData, requestData } });
    };

    const handleSend = () => {
        haptic.medium();
        navigate('/request-casual');
    };

    const handlePreviewAsRecipient = () => {
        haptic.light();
        navigate('/request-view/casual', {
            state: { formData, requestData, generatedMessage }
        });
    };

    const playVoicePitch = () => {
        if (formData?.pitchVoice) {
            const url = URL.createObjectURL(formData.pitchVoice);
            audioRef.current = new Audio(url);
            audioRef.current.onended = () => setIsPlayingVoice(false);
            audioRef.current.play();
            setIsPlayingVoice(true);
        }
    };

    const stopVoicePitch = () => {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
            setIsPlayingVoice(false);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const getRelationshipLabel = (rel: string) => {
        const labels: Record<string, string> = {
            'partner': 'Partner',
            'friend': 'Friend',
            'family': 'Family',
            'roommate': 'Roommate',
            'colleague': 'Colleague',
            'other': 'Someone'
        };
        return labels[rel] || rel;
    };

    const getRelationshipIcon = (rel: string) => {
        const icons: Record<string, React.ComponentType<{ size?: number; className?: string; weight?: "fill" | "regular" }>> = {
            'partner': Heart,
            'friend': Users,
            'family': House,
            'roommate': UserCircle,
            'colleague': Briefcase,
            'other': DotsThree
        };
        return icons[rel] || DotsThree;
    };

    const getUrgencyLabel = (urgency: string) => {
        const labels: Record<string, string> = {
            'asap': 'ASAP',
            'this_week': 'This week',
            'no_rush': 'No rush'
        };
        return labels[urgency] || urgency;
    };

    const getRelationshipEmoji = (rel: string) => {
        const emojis: Record<string, string> = {
            'partner': '💕',
            'friend': '✨',
            'family': '💛',
            'roommate': '🏠',
            'colleague': '👋',
            'other': '😊'
        };
        return emojis[rel] || '😊';
    };

    // Generate the AI message based on inputs
    const recipientName = formData?.recipientName || requestData.recipient.name;
    const relationship = formData?.relationship || requestData.relationship;
    const itemName = formData?.itemName || requestData.item.name;
    const itemDescription = formData?.itemDescription || requestData.item.description;
    const amount = parseFloat(formData?.amount || requestData.amount);
    const urgency = formData?.urgency || requestData.urgency;
    const emoji = getRelationshipEmoji(relationship);

    const generatedMessage = {
        greeting: relationship === 'partner'
            ? `Hey babe! ${emoji}`
            : relationship === 'family'
            ? `Hey! ${emoji}`
            : `Hey ${recipientName}! ${emoji}`,
        body: `I found this ${itemName} and it would seriously make my day. ${itemDescription}`,
        ask: urgency === 'asap'
            ? `It's $${amount.toLocaleString()} and I'd really appreciate it if you could help me out soon!`
            : urgency === 'this_week'
            ? `It's $${amount.toLocaleString()} - no rush, but this week would be amazing if you can swing it.`
            : `It's $${amount.toLocaleString()} - whenever you can, no pressure at all!`,
        signoff: relationship === 'partner' ? 'Love you! 💕' : 'Thank you so much! 🙏'
    };

    if (isLoading) {
        return (
            <div className="fixed inset-0 flex flex-col items-center justify-center bg-white">
                <motion.div
                    className="w-16 h-16 rounded-full border-4 border-pink-200 border-t-pink-500"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
                <motion.div className="mt-8 flex flex-col items-center gap-3">
                    <motion.div
                        className="flex items-center gap-2"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: loadingStep >= 1 ? 1 : 0.3 }}
                    >
                        {loadingStep >= 1 ? (
                            <Check size={16} weight="bold" className="text-pink-500" />
                        ) : (
                            <div className="w-4 h-4 rounded-full border-2 border-neutral-300" />
                        )}
                        <span className={`text-[14px] ${loadingStep >= 1 ? 'text-neutral-900' : 'text-neutral-400'}`}>
                            Understanding your relationship
                        </span>
                    </motion.div>
                    <motion.div
                        className="flex items-center gap-2"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: loadingStep >= 2 ? 1 : 0.3 }}
                    >
                        {loadingStep >= 2 ? (
                            <Check size={16} weight="bold" className="text-pink-500" />
                        ) : (
                            <div className="w-4 h-4 rounded-full border-2 border-neutral-300" />
                        )}
                        <span className={`text-[14px] ${loadingStep >= 2 ? 'text-neutral-900' : 'text-neutral-400'}`}>
                            Crafting the perfect ask
                        </span>
                    </motion.div>
                    <motion.div
                        className="flex items-center gap-2"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: loadingStep >= 3 ? 1 : 0.3 }}
                    >
                        {loadingStep >= 3 ? (
                            <Check size={16} weight="bold" className="text-pink-500" />
                        ) : (
                            <div className="w-4 h-4 rounded-full border-2 border-neutral-300" />
                        )}
                        <span className={`text-[14px] ${loadingStep >= 3 ? 'text-neutral-900' : 'text-neutral-400'}`}>
                            Adding personal touch
                        </span>
                    </motion.div>
                </motion.div>
            </div>
        );
    }

    const hasPitch = formData?.pitchVoice || formData?.pitchMediaUrl;
    const RelIcon = getRelationshipIcon(formData?.relationship || requestData.relationship);

    return (
        <div className="absolute inset-0 flex flex-col bg-neutral-50">
            {/* Saved Toast */}
            <AnimatePresence>
                {showSavedToast && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="absolute top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-full shadow-lg"
                    >
                        <Check size={18} weight="bold" />
                        <span className="text-[14px] font-medium">Changes saved</span>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Header */}
            <div className="flex-none bg-white border-b border-neutral-100 px-5" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
                <div className="flex items-center justify-between py-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center"
                    >
                        <ArrowLeft size={20} className="text-neutral-700" />
                    </button>
                    <span className="text-[17px] font-medium text-neutral-900">Request Preview</span>
                    <button
                        onClick={handlePreviewAsRecipient}
                        className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center"
                    >
                        <Eye size={20} className="text-neutral-700" />
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-5 py-6">
                {/* AI Generated Badge */}
                <div className="flex items-center justify-center gap-2 mb-4">
                    <Sparkle size={14} weight="fill" className="text-pink-500" />
                    <span className="text-[13px] text-neutral-500">AI crafted your message</span>
                </div>

                {/* Generated Message Preview */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-5 mb-4"
                >
                    <div className="flex items-center gap-2 mb-3">
                        <ChatCircle size={18} weight="fill" className="text-pink-500" />
                        <span className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider">
                            Message to {recipientName}
                        </span>
                    </div>

                    <div className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-xl p-4 space-y-3">
                        <p className="text-[16px] text-neutral-900 font-medium">
                            {generatedMessage.greeting}
                        </p>
                        <p className="text-[15px] text-neutral-700 leading-relaxed">
                            {generatedMessage.body}
                        </p>
                        <p className="text-[15px] text-neutral-700">
                            {generatedMessage.ask}
                        </p>
                        <p className="text-[15px] text-neutral-900 font-medium">
                            {generatedMessage.signoff}
                        </p>
                    </div>

                    {hasPitch && (
                        <div className="mt-3 pt-3 border-t border-neutral-100 flex items-center gap-2 text-[13px] text-neutral-500">
                            <Microphone size={14} />
                            <span>+ Your voice message attached</span>
                        </div>
                    )}
                </motion.div>

                {/* Request Card */}
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
                    {/* Card Header */}
                    <div className="bg-gradient-to-br from-pink-500 to-rose-600 px-6 py-6">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <RelIcon size={16} weight="fill" className="text-white/80" />
                                <span className="text-[13px] text-white/80">
                                    {getRelationshipLabel(relationship)}
                                </span>
                            </div>
                            <div className="px-3 py-1 rounded-full bg-white/20 text-[12px] text-white">
                                Ready to send
                            </div>
                        </div>

                        {/* Amount */}
                        <div className="flex items-end justify-between">
                            <div>
                                <span className="text-[13px] text-white/50 block mb-1">Request</span>
                                <span className="text-[36px] font-light text-white">
                                    ${amount.toLocaleString()}
                                </span>
                            </div>
                            <div className="flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5">
                                <Clock size={14} className="text-white" />
                                <span className="text-[12px] text-white">{getUrgencyLabel(urgency)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Card Body */}
                    <div className="px-6 py-5 space-y-5">
                        {/* Your Pitch */}
                        {hasPitch && (
                            <div>
                                <h3 className="text-[12px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                                    Your Pitch
                                </h3>
                                {formData?.pitchVoice && (
                                    <div className="flex items-center gap-4 p-4 rounded-2xl bg-pink-50">
                                        <button
                                            onClick={isPlayingVoice ? stopVoicePitch : playVoicePitch}
                                            className="w-12 h-12 rounded-full bg-pink-500 flex items-center justify-center"
                                        >
                                            {isPlayingVoice ? (
                                                <Pause size={24} weight="fill" className="text-white" />
                                            ) : (
                                                <Play size={24} weight="fill" className="text-white ml-0.5" />
                                            )}
                                        </button>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <Microphone size={16} className="text-pink-500" />
                                                <span className="text-[15px] font-medium text-neutral-900">Voice Message</span>
                                            </div>
                                            <span className="text-[13px] text-neutral-500">
                                                {formatTime(formData.pitchVoiceDuration || 0)}
                                            </span>
                                        </div>
                                    </div>
                                )}
                                {formData?.pitchMediaUrl && (
                                    <div className="rounded-2xl overflow-hidden bg-neutral-100 mt-3">
                                        {formData.pitchMediaType === 'video' ? (
                                            <video
                                                src={formData.pitchMediaUrl}
                                                controls
                                                className="w-full aspect-video object-cover"
                                            />
                                        ) : (
                                            <img
                                                src={formData.pitchMediaUrl}
                                                alt="Pitch"
                                                className="w-full aspect-video object-cover"
                                            />
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* What you want */}
                        <div>
                            <h3 className="text-[12px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                                Item
                            </h3>
                            <div className="bg-neutral-50 rounded-2xl p-4">
                                <h4 className="text-[16px] font-medium text-neutral-900 mb-1">
                                    {itemName}
                                </h4>
                                {(formData?.itemLink || requestData.item.link) && (
                                    <div className="flex items-center gap-2 mt-2">
                                        <LinkIcon size={14} className="text-pink-500" />
                                        <a
                                            href={formData?.itemLink || requestData.item.link}
                                            className="text-[13px] text-pink-500 underline truncate"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            View item link
                                        </a>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Recipient */}
                        <div>
                            <h3 className="text-[12px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                                Sending to
                            </h3>
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center">
                                    <User size={20} className="text-pink-600" />
                                </div>
                                <div>
                                    <span className="text-[15px] font-medium text-neutral-900 block">
                                        {recipientName}
                                    </span>
                                    {(formData?.recipientPhone || requestData.recipient.phone) && (
                                        <span className="text-[13px] text-neutral-500">
                                            {formData?.recipientPhone || requestData.recipient.phone}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Spacer for bottom buttons */}
                <div className="h-24" />
            </div>

            {/* Fixed Bottom Buttons */}
            <div
                className="flex-none bg-white border-t border-neutral-100 px-5 pt-4"
                style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 16px)' }}
            >
                <div className="flex gap-3">
                    <button
                        onClick={handleEdit}
                        className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-neutral-100 text-neutral-700"
                    >
                        <PencilSimple size={20} weight="bold" />
                        <span className="text-[17px] font-medium">Edit</span>
                    </button>
                    <button
                        onClick={handleSend}
                        className="flex-[2] flex items-center justify-center gap-2 py-4 rounded-2xl bg-pink-500 text-white"
                    >
                        <PaperPlaneTilt size={20} weight="bold" />
                        <span className="text-[17px] font-medium">Send Request</span>
                    </button>
                </div>
            </div>
        </div>
    );
}

export default CasualPreview;
