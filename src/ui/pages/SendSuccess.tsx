"use client";

import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
    CheckCircle,
    Copy,
    ShareNetwork,
    House,
    Eye,
    PaperPlaneTilt
} from "@phosphor-icons/react";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";

const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
    medium: () => Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}),
    success: () => Haptics.notification({ type: NotificationType.Success }).catch(() => {}),
};

function SendSuccess() {
    const navigate = useNavigate();
    const location = useLocation();
    const quoteData = location.state?.quoteData;
    const [copied, setCopied] = useState(false);

    // Play success haptic on mount
    useEffect(() => {
        haptic.success();
    }, []);

    // Generate a mock shareable link
    const shareableLink = `https://natepay.co/q/${Math.random().toString(36).substring(2, 10)}`;

    const handleCopyLink = () => {
        haptic.light();
        navigator.clipboard.writeText(shareableLink);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleShare = async () => {
        haptic.light();
        if (navigator.share) {
            try {
                await navigator.share({
                    title: `Quote for ${quoteData?.client?.name || 'Client'}`,
                    text: `View your quote for $${quoteData?.total?.toLocaleString() || '0'}`,
                    url: shareableLink,
                });
            } catch (err) {
                // User cancelled or share failed
            }
        } else {
            handleCopyLink();
        }
    };

    const handleGoHome = () => {
        haptic.light();
        navigate('/home');
    };

    const handleViewRequests = () => {
        haptic.light();
        navigate('/view-requests');
    };

    return (
        <div className="fixed inset-0 flex flex-col bg-white">
            {/* Main Content */}
            <div className="flex-1 flex flex-col items-center justify-center px-6">
                {/* Success Animation */}
                <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{
                        type: "spring",
                        stiffness: 200,
                        damping: 15,
                        delay: 0.1
                    }}
                    className="relative mb-8"
                >
                    {/* Outer glow ring */}
                    <motion.div
                        className="absolute inset-0 rounded-full bg-success-500/20"
                        initial={{ scale: 1 }}
                        animate={{ scale: [1, 1.5, 1.5], opacity: [0.5, 0, 0] }}
                        transition={{
                            duration: 1.5,
                            delay: 0.3,
                            repeat: Infinity,
                            repeatDelay: 2
                        }}
                        style={{ width: 120, height: 120, marginLeft: -10, marginTop: -10 }}
                    />

                    {/* Check icon */}
                    <div className="w-24 h-24 rounded-full bg-success-500 flex items-center justify-center">
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{
                                type: "spring",
                                stiffness: 300,
                                damping: 15,
                                delay: 0.3
                            }}
                        >
                            <CheckCircle size={56} weight="fill" className="text-white" />
                        </motion.div>
                    </div>
                </motion.div>

                {/* Success Text */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="text-center mb-8"
                >
                    <h1 className="text-[28px] font-medium text-neutral-900 mb-2">
                        Quote Sent!
                    </h1>
                    <p className="text-[16px] text-neutral-500">
                        Your quote has been sent to {quoteData?.client?.name || 'your client'}
                    </p>
                </motion.div>

                {/* Quote Summary Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="w-full max-w-sm bg-neutral-50 rounded-2xl p-5 mb-6"
                >
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <span className="text-[13px] text-neutral-500 block">Total Amount</span>
                            <span className="text-[28px] font-medium text-neutral-900">
                                ${quoteData?.total?.toLocaleString() || '0'}
                            </span>
                        </div>
                        <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-success-100">
                            <PaperPlaneTilt size={14} className="text-success-600" />
                            <span className="text-[12px] font-medium text-success-700">Sent</span>
                        </div>
                    </div>

                    <div className="border-t border-neutral-200 pt-4">
                        <span className="text-[13px] text-neutral-500 block mb-1">Project</span>
                        <span className="text-[15px] text-neutral-800">
                            {quoteData?.project?.title || 'Project Quote'}
                        </span>
                    </div>
                </motion.div>

                {/* Share Link Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="w-full max-w-sm"
                >
                    <span className="text-[13px] text-neutral-500 block mb-2 text-center">
                        Share the quote link
                    </span>
                    <div className="flex gap-2">
                        <div className="flex-1 bg-neutral-100 rounded-xl px-4 py-3 flex items-center">
                            <span className="text-[14px] text-neutral-600 truncate">
                                {shareableLink}
                            </span>
                        </div>
                        <button
                            onClick={handleCopyLink}
                            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
                                copied ? 'bg-success-100' : 'bg-neutral-100'
                            }`}
                        >
                            {copied ? (
                                <CheckCircle size={20} className="text-success-600" />
                            ) : (
                                <Copy size={20} className="text-neutral-600" />
                            )}
                        </button>
                        <button
                            onClick={handleShare}
                            className="w-12 h-12 rounded-xl bg-brand-primary flex items-center justify-center"
                        >
                            <ShareNetwork size={20} className="text-white" />
                        </button>
                    </div>
                </motion.div>
            </div>

            {/* Bottom Actions */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="flex-none px-5 pt-4 bg-white border-t border-neutral-100"
                style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 80px)' }}
            >
                <div className="flex gap-3">
                    <button
                        onClick={handleViewRequests}
                        className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-neutral-100 text-neutral-700"
                    >
                        <Eye size={20} />
                        <span className="text-[17px] font-medium">View Requests</span>
                    </button>
                    <button
                        onClick={handleGoHome}
                        className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-brand-primary text-white"
                    >
                        <House size={20} weight="fill" />
                        <span className="text-[17px] font-medium">Home</span>
                    </button>
                </div>
            </motion.div>
        </div>
    );
}

export default SendSuccess;
