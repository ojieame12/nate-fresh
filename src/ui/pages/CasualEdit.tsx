"use client";

import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
    ArrowLeft,
    Check,
    User,
    Phone,
    CurrencyDollar,
    Link as LinkIcon,
    Heart,
    Users,
    House,
    UserCircle,
    Briefcase,
    DotsThree
} from "@phosphor-icons/react";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { MediaPicker } from "../components/SetupComponents";

const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
    medium: () => Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}),
};

function CasualEdit() {
    const navigate = useNavigate();
    const location = useLocation();

    // Get data from navigation state
    const initialFormData = location.state?.formData || {};
    const initialRequestData = location.state?.requestData || {};

    // Editable state
    const [relationship, setRelationship] = useState(initialFormData.relationship || "partner");
    const [recipientName, setRecipientName] = useState(initialFormData.recipientName || "John");
    const [recipientPhone, setRecipientPhone] = useState(initialFormData.recipientPhone || "+1 555 234 5678");
    const [itemName, setItemName] = useState(initialFormData.itemName || "Brazilian Lace Wig");
    const [itemDescription, setItemDescription] = useState(initialFormData.itemDescription || "I've been wanting this for so long and it would make me so happy.");
    const [itemLink, setItemLink] = useState(initialFormData.itemLink || "");
    const [amount, setAmount] = useState(initialFormData.amount || "250");
    const [urgency, setUrgency] = useState(initialFormData.urgency || "this_week");

    // Media state
    const [pitchVoice, setPitchVoice] = useState<Blob | null>(initialFormData.pitchVoice || null);
    const [pitchVoiceDuration, setPitchVoiceDuration] = useState(initialFormData.pitchVoiceDuration || 0);
    const [pitchMediaUrl, setPitchMediaUrl] = useState(initialFormData.pitchMediaUrl || "");
    const [pitchMediaType, setPitchMediaType] = useState<'video' | 'photo' | undefined>(
        initialFormData.pitchMediaType || undefined
    );

    const relationships = [
        { value: 'partner', label: 'Partner', icon: Heart },
        { value: 'friend', label: 'Friend', icon: Users },
        { value: 'family', label: 'Family', icon: House },
        { value: 'roommate', label: 'Roommate', icon: UserCircle },
        { value: 'colleague', label: 'Colleague', icon: Briefcase },
        { value: 'other', label: 'Other', icon: DotsThree }
    ];

    const urgencyOptions = [
        { value: 'asap', label: 'ASAP' },
        { value: 'this_week', label: 'This week' },
        { value: 'no_rush', label: 'No rush' }
    ];

    const handleSave = () => {
        haptic.medium();

        const updatedFormData = {
            ...initialFormData,
            relationship,
            recipientName,
            recipientPhone,
            itemName,
            itemDescription,
            itemLink,
            amount,
            urgency,
            pitchVoice,
            pitchVoiceDuration,
            pitchMediaUrl,
            pitchMediaType
        };

        const updatedRequestData = {
            ...initialRequestData,
            relationship,
            recipient: { name: recipientName, phone: recipientPhone },
            item: { name: itemName, description: itemDescription, link: itemLink },
            amount: parseFloat(amount) || 0,
            urgency
        };

        navigate('/casual-preview', {
            state: {
                formData: updatedFormData,
                requestData: updatedRequestData,
                saved: true
            }
        });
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
                    <span className="text-[17px] font-medium text-neutral-900">Edit Request</span>
                    <div className="w-10" />
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-5 py-6">
                {/* Relationship Section */}
                <div className="mb-6">
                    <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                        Relationship
                    </h3>
                    <div className="bg-white rounded-2xl p-4">
                        <div className="flex flex-wrap gap-2">
                            {relationships.map((rel) => {
                                const Icon = rel.icon;
                                return (
                                    <button
                                        key={rel.value}
                                        onClick={() => { haptic.light(); setRelationship(rel.value); }}
                                        className={`flex items-center gap-2 px-4 py-2 rounded-full text-[14px] font-medium transition-colors ${
                                            relationship === rel.value
                                                ? 'bg-pink-500 text-white'
                                                : 'bg-neutral-100 text-neutral-700'
                                        }`}
                                    >
                                        <Icon size={16} weight={relationship === rel.value ? "fill" : "regular"} />
                                        {rel.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Recipient Section */}
                <div className="mb-6">
                    <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                        Recipient Details
                    </h3>
                    <div className="bg-white rounded-2xl p-4 space-y-4">
                        <div>
                            <label className="flex items-center gap-2 text-[14px] text-neutral-500 mb-2">
                                <User size={16} />
                                Their Name
                            </label>
                            <input
                                type="text"
                                value={recipientName}
                                onChange={(e) => setRecipientName(e.target.value)}
                                className="w-full rounded-xl bg-neutral-100 px-4 py-3 text-[16px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-pink-500/30"
                            />
                        </div>
                        <div>
                            <label className="flex items-center gap-2 text-[14px] text-neutral-500 mb-2">
                                <Phone size={16} />
                                Phone Number
                            </label>
                            <input
                                type="tel"
                                value={recipientPhone}
                                onChange={(e) => setRecipientPhone(e.target.value)}
                                className="w-full rounded-xl bg-neutral-100 px-4 py-3 text-[16px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-pink-500/30"
                            />
                        </div>
                    </div>
                </div>

                {/* Item Section */}
                <div className="mb-6">
                    <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                        What You Want
                    </h3>
                    <div className="bg-white rounded-2xl p-4 space-y-4">
                        <div>
                            <label className="text-[14px] text-neutral-500 mb-2 block">
                                Item Name
                            </label>
                            <input
                                type="text"
                                value={itemName}
                                onChange={(e) => setItemName(e.target.value)}
                                className="w-full rounded-xl bg-neutral-100 px-4 py-3 text-[16px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-pink-500/30"
                            />
                        </div>
                        <div>
                            <label className="text-[14px] text-neutral-500 mb-2 block">
                                Why You Need It
                            </label>
                            <textarea
                                value={itemDescription}
                                onChange={(e) => setItemDescription(e.target.value)}
                                rows={3}
                                className="w-full rounded-xl bg-neutral-100 px-4 py-3 text-[16px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-pink-500/30 resize-none"
                            />
                        </div>
                        <div>
                            <label className="flex items-center gap-2 text-[14px] text-neutral-500 mb-2">
                                <LinkIcon size={16} />
                                Link (optional)
                            </label>
                            <input
                                type="url"
                                value={itemLink}
                                onChange={(e) => setItemLink(e.target.value)}
                                placeholder="https://..."
                                className="w-full rounded-xl bg-neutral-100 px-4 py-3 text-[16px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-pink-500/30"
                            />
                        </div>
                    </div>
                </div>

                {/* Amount Section */}
                <div className="mb-6">
                    <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                        Amount
                    </h3>
                    <div className="bg-white rounded-2xl p-4">
                        <div className="relative">
                            <CurrencyDollar size={24} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
                            <input
                                type="number"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                className="w-full rounded-xl bg-neutral-100 pl-12 pr-4 py-4 text-[24px] font-semibold text-neutral-900 focus:outline-none focus:ring-2 focus:ring-pink-500/30"
                            />
                        </div>
                    </div>
                </div>

                {/* Urgency Section */}
                <div className="mb-6">
                    <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                        Timing
                    </h3>
                    <div className="bg-white rounded-2xl p-4">
                        <div className="flex flex-wrap gap-2">
                            {urgencyOptions.map((opt) => (
                                <button
                                    key={opt.value}
                                    onClick={() => { haptic.light(); setUrgency(opt.value); }}
                                    className={`px-4 py-2 rounded-full text-[14px] font-medium transition-colors ${
                                        urgency === opt.value
                                            ? 'bg-pink-500 text-white'
                                            : 'bg-neutral-100 text-neutral-700'
                                    }`}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Pitch Section */}
                <div className="mb-6">
                    <h3 className="text-[13px] font-medium text-neutral-500 uppercase tracking-wider mb-3">
                        Your Pitch
                    </h3>
                    <div className="bg-white rounded-2xl p-4">
                        <MediaPicker
                            onVoiceRecording={(blob, duration) => {
                                setPitchVoice(blob);
                                setPitchVoiceDuration(duration);
                            }}
                            onMediaSelect={(url, type) => {
                                setPitchMediaUrl(url);
                                setPitchMediaType(type);
                            }}
                            voiceRecording={pitchVoice}
                            voiceDuration={pitchVoiceDuration}
                            mediaUrl={pitchMediaUrl}
                            mediaType={pitchMediaType}
                            label="Update your voice or video pitch"
                        />
                    </div>
                </div>

                {/* Spacer */}
                <div className="h-24" />
            </div>

            {/* Fixed Bottom Button */}
            <div
                className="flex-none bg-white border-t border-neutral-100 px-5 pt-4"
                style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 16px)' }}
            >
                <button
                    onClick={handleSave}
                    className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-pink-500 text-white"
                >
                    <Check size={20} weight="bold" />
                    <span className="text-[17px] font-medium">Save Changes</span>
                </button>
            </div>
        </div>
    );
}

export default CasualEdit;
