"use client";

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft,
    ArrowRight,
    Check,
    Link as LinkIcon,
    Heart,
    Users,
    House,
    UserCircle,
    Briefcase,
    DotsThree
} from "@phosphor-icons/react";
import { MediaPicker } from "../components/SetupComponents";

type CasualFormData = {
    relationship: string;
    recipientName: string;
    recipientPhone: string;
    itemName: string;
    itemDescription: string;
    itemLink: string;
    amount: string;
    urgency: string;
    // Pitch fields (voice or video)
    pitchVoice: Blob | null;
    pitchVoiceDuration: number;
    pitchMediaUrl: string;
    pitchMediaType: 'video' | 'photo' | null;
};

const TOTAL_STEPS = 5;

function CasualSetup() {
    const navigate = useNavigate();
    const [step, setStep] = useState(0);
    const [formData, setFormData] = useState<CasualFormData>({
        relationship: '',
        recipientName: '',
        recipientPhone: '',
        itemName: '',
        itemDescription: '',
        itemLink: '',
        amount: '',
        urgency: '',
        pitchVoice: null,
        pitchVoiceDuration: 0,
        pitchMediaUrl: '',
        pitchMediaType: null
    });

    const updateForm = (field: keyof CasualFormData, value: string | Blob | number | null | 'video' | 'photo') => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleBack = () => {
        if (step === 0) {
            navigate('/new-request');
        } else {
            setStep(s => s - 1);
        }
    };

    const handleNext = () => {
        if (step < TOTAL_STEPS - 1) {
            setStep(s => s + 1);
        } else {
            console.log('Form data:', formData);
            navigate('/casual-preview', { state: { formData } });
        }
    };

    const canProceed = () => {
        switch (step) {
            case 0: return formData.relationship !== '';
            case 1: return formData.recipientName !== '';
            case 2: return formData.itemName !== '';
            case 3: return formData.amount !== '';
            case 4: return true;
            default: return false;
        }
    };

    return (
        <div className="absolute inset-0 flex flex-col bg-white">
            {/* Header */}
            <div className="flex-none px-5" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
                <div className="flex items-center justify-between py-4">
                    <button
                        onClick={handleBack}
                        className="w-10 h-10 rounded-xl bg-neutral-50 flex items-center justify-center"
                    >
                        <ArrowLeft size={20} className="text-neutral-700" />
                    </button>
                    <div className="flex items-center gap-1.5">
                        {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
                            <div
                                key={i}
                                className={`h-1.5 rounded-full transition-all duration-300 ${
                                    i <= step ? 'bg-brand-primary w-6' : 'bg-neutral-200 w-4'
                                }`}
                            />
                        ))}
                    </div>
                    <div className="w-10" />
                </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-5">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={step}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2 }}
                    >
                        {step === 0 && (
                            <Step0Relationship
                                value={formData.relationship}
                                onChange={(v) => updateForm('relationship', v)}
                            />
                        )}
                        {step === 1 && (
                            <Step1Recipient
                                name={formData.recipientName}
                                phone={formData.recipientPhone}
                                onNameChange={(v) => updateForm('recipientName', v)}
                                onPhoneChange={(v) => updateForm('recipientPhone', v)}
                            />
                        )}
                        {step === 2 && (
                            <Step2Item
                                itemName={formData.itemName}
                                itemDescription={formData.itemDescription}
                                itemLink={formData.itemLink}
                                onNameChange={(v) => updateForm('itemName', v)}
                                onDescriptionChange={(v) => updateForm('itemDescription', v)}
                                onLinkChange={(v) => updateForm('itemLink', v)}
                            />
                        )}
                        {step === 3 && (
                            <Step3Amount
                                amount={formData.amount}
                                urgency={formData.urgency}
                                onAmountChange={(v) => updateForm('amount', v)}
                                onUrgencyChange={(v) => updateForm('urgency', v)}
                            />
                        )}
                        {step === 4 && (
                            <Step4Pitch
                                voiceRecording={formData.pitchVoice}
                                voiceDuration={formData.pitchVoiceDuration}
                                mediaUrl={formData.pitchMediaUrl}
                                mediaType={formData.pitchMediaType}
                                onVoiceRecording={(blob, duration) => {
                                    updateForm('pitchVoice', blob);
                                    updateForm('pitchVoiceDuration', duration);
                                }}
                                onMediaSelect={(url, type) => {
                                    updateForm('pitchMediaUrl', url);
                                    updateForm('pitchMediaType', type);
                                }}
                            />
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Fixed Bottom Button */}
            <div className="flex-none px-5 pt-4 bg-white border-t border-neutral-100" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 16px)' }}>
                <button
                    onClick={handleNext}
                    disabled={!canProceed()}
                    className={`w-full flex items-center justify-center gap-2 py-4 rounded-2xl text-[17px] font-medium transition-colors ${
                        canProceed()
                            ? step === TOTAL_STEPS - 1
                                ? 'bg-brand-primary text-white'
                                : 'bg-neutral-900 text-white'
                            : 'bg-neutral-100 text-neutral-400'
                    }`}
                >
                    {step === TOTAL_STEPS - 1 ? 'Generate Request' : 'Continue'}
                    {step === TOTAL_STEPS - 1 ? <Check size={20} weight="bold" /> : <ArrowRight size={20} />}
                </button>
            </div>
        </div>
    );
}

// Step 0: Relationship Selection
function Step0Relationship({
    value,
    onChange
}: {
    value: string;
    onChange: (value: string) => void;
}) {
    const relationships = [
        { value: 'partner', label: 'Partner', subtitle: 'Boyfriend, girlfriend, spouse', icon: Heart },
        { value: 'friend', label: 'Friend', subtitle: 'Close friend or bestie', icon: Users },
        { value: 'family', label: 'Family', subtitle: 'Parent, sibling, relative', icon: House },
        { value: 'roommate', label: 'Roommate', subtitle: 'Someone you live with', icon: UserCircle },
        { value: 'colleague', label: 'Colleague', subtitle: 'Coworker or classmate', icon: Briefcase },
        { value: 'other', label: 'Other', subtitle: 'Someone else', icon: DotsThree }
    ];

    return (
        <>
            <h1 className="text-[28px] font-medium tracking-tight text-neutral-900 mb-2">
                Who is this for?
            </h1>
            <p className="text-[16px] font-light text-neutral-400 mb-6">
                Select your relationship with them
            </p>

            <div className="flex flex-col gap-3">
                {relationships.map((rel) => {
                    const Icon = rel.icon;
                    const isSelected = value === rel.value;
                    return (
                        <button
                            key={rel.value}
                            onClick={() => onChange(rel.value)}
                            className={`flex items-center gap-4 w-full rounded-2xl px-4 py-4 transition-all ${
                                isSelected
                                    ? 'bg-brand-50 border-2 border-brand-primary'
                                    : 'bg-white border-2 border-transparent shadow-lg'
                            }`}
                        >
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                                isSelected ? 'bg-brand-primary' : 'bg-neutral-100'
                            }`}>
                                <Icon size={24} weight="regular" className={isSelected ? 'text-white' : 'text-neutral-600'} />
                            </div>
                            <div className="flex flex-col items-start">
                                <span className="text-[17px] font-medium text-neutral-900">{rel.label}</span>
                                <span className="text-[14px] text-neutral-400">{rel.subtitle}</span>
                            </div>
                            {isSelected && (
                                <div className="ml-auto w-6 h-6 rounded-full bg-brand-primary flex items-center justify-center">
                                    <Check size={14} weight="bold" className="text-white" />
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>
        </>
    );
}

// Step 1: Recipient Details
function Step1Recipient({
    name,
    phone,
    onNameChange,
    onPhoneChange
}: {
    name: string;
    phone: string;
    onNameChange: (value: string) => void;
    onPhoneChange: (value: string) => void;
}) {
    return (
        <>
            <h1 className="text-[28px] font-medium tracking-tight text-neutral-900 mb-2">
                Their details
            </h1>
            <p className="text-[16px] font-light text-neutral-400 mb-6">
                Who are you sending this request to?
            </p>

            <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                    <label className="text-[14px] font-medium text-neutral-600">Their name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => onNameChange(e.target.value)}
                        placeholder="e.g. John"
                        className="w-full rounded-2xl bg-neutral-100 px-4 py-4 text-[17px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                    />
                </div>
                <div className="flex flex-col gap-2">
                    <label className="text-[14px] font-medium text-neutral-600">Phone number</label>
                    <input
                        type="tel"
                        value={phone}
                        onChange={(e) => onPhoneChange(e.target.value)}
                        placeholder="+1 234 567 8900"
                        className="w-full rounded-2xl bg-neutral-100 px-4 py-4 text-[17px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                    />
                </div>
            </div>
        </>
    );
}

// Step 2: Item Details
function Step2Item({
    itemName,
    itemDescription,
    itemLink,
    onNameChange,
    onDescriptionChange,
    onLinkChange
}: {
    itemName: string;
    itemDescription: string;
    itemLink: string;
    onNameChange: (value: string) => void;
    onDescriptionChange: (value: string) => void;
    onLinkChange: (value: string) => void;
}) {
    return (
        <>
            <h1 className="text-[28px] font-medium tracking-tight text-neutral-900 mb-2">
                What do you want?
            </h1>
            <p className="text-[16px] font-light text-neutral-400 mb-6">
                Describe what you're asking for
            </p>

            <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                    <label className="text-[14px] font-medium text-neutral-600">What is it?</label>
                    <input
                        type="text"
                        value={itemName}
                        onChange={(e) => onNameChange(e.target.value)}
                        placeholder="e.g. Brazilian Lace Wig"
                        className="w-full rounded-2xl bg-neutral-100 px-4 py-4 text-[17px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                    />
                </div>
                <div className="flex flex-col gap-2">
                    <label className="text-[14px] font-medium text-neutral-600">Why do you need it?</label>
                    <textarea
                        value={itemDescription}
                        onChange={(e) => onDescriptionChange(e.target.value)}
                        placeholder="Tell them why this matters to you..."
                        rows={3}
                        className="w-full rounded-2xl bg-neutral-100 px-4 py-4 text-[17px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 resize-none"
                    />
                </div>
                <div className="flex flex-col gap-2">
                    <label className="text-[14px] font-medium text-neutral-600">Link to item (optional)</label>
                    <div className="relative">
                        <LinkIcon size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
                        <input
                            type="url"
                            value={itemLink}
                            onChange={(e) => onLinkChange(e.target.value)}
                            placeholder="https://..."
                            className="w-full rounded-2xl bg-neutral-100 pl-12 pr-4 py-4 text-[17px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                        />
                    </div>
                </div>
            </div>
        </>
    );
}

// Step 3: Amount & Urgency
function Step3Amount({
    amount,
    urgency,
    onAmountChange,
    onUrgencyChange
}: {
    amount: string;
    urgency: string;
    onAmountChange: (value: string) => void;
    onUrgencyChange: (value: string) => void;
}) {
    const urgencyOptions = [
        { value: 'asap', label: 'ASAP', subtitle: 'Need it urgently' },
        { value: 'this_week', label: 'This week', subtitle: 'Within the next few days' },
        { value: 'no_rush', label: 'No rush', subtitle: 'Whenever you can' }
    ];

    return (
        <>
            <h1 className="text-[28px] font-medium tracking-tight text-neutral-900 mb-2">
                How much?
            </h1>
            <p className="text-[16px] font-light text-neutral-400 mb-6">
                Set the amount you're requesting
            </p>

            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                    <label className="text-[14px] font-medium text-neutral-600">Amount</label>
                    <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[24px] font-semibold text-neutral-400">$</span>
                        <input
                            type="number"
                            value={amount}
                            onChange={(e) => onAmountChange(e.target.value)}
                            placeholder="0.00"
                            className="w-full rounded-2xl bg-neutral-100 pl-12 pr-4 py-5 text-[28px] font-semibold text-neutral-900 placeholder:text-neutral-300 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-2">
                    <label className="text-[14px] font-medium text-neutral-600">When do you need it?</label>
                    <div className="flex flex-col gap-2">
                        {urgencyOptions.map((opt) => {
                            const isSelected = urgency === opt.value;
                            return (
                                <button
                                    key={opt.value}
                                    onClick={() => onUrgencyChange(opt.value)}
                                    className={`flex items-center justify-between w-full rounded-xl px-4 py-3 transition-all ${
                                        isSelected
                                            ? 'bg-brand-50 border-2 border-brand-primary'
                                            : 'bg-neutral-100 border-2 border-transparent'
                                    }`}
                                >
                                    <div className="flex flex-col items-start">
                                        <span className="text-[16px] font-medium text-neutral-900">{opt.label}</span>
                                        <span className="text-[13px] text-neutral-400">{opt.subtitle}</span>
                                    </div>
                                    {isSelected && (
                                        <div className="w-5 h-5 rounded-full bg-brand-primary flex items-center justify-center">
                                            <Check size={12} weight="bold" className="text-white" />
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>
        </>
    );
}

// Step 4: Personal Pitch (Voice or Video)
function Step4Pitch({
    voiceRecording,
    voiceDuration,
    mediaUrl,
    mediaType,
    onVoiceRecording,
    onMediaSelect
}: {
    voiceRecording: Blob | null;
    voiceDuration: number;
    mediaUrl: string;
    mediaType: 'video' | 'photo' | null;
    onVoiceRecording: (blob: Blob | null, duration: number) => void;
    onMediaSelect: (url: string, type: 'video' | 'photo') => void;
}) {
    return (
        <>
            <h1 className="text-[28px] font-medium tracking-tight text-neutral-900 mb-2">
                Add your pitch
            </h1>
            <p className="text-[16px] font-light text-neutral-400 mb-6">
                Record a voice or video message to make it personal (optional)
            </p>

            <div className="flex flex-col gap-6 mt-4">
                <MediaPicker
                    onVoiceRecording={onVoiceRecording}
                    onMediaSelect={onMediaSelect}
                    voiceRecording={voiceRecording}
                    voiceDuration={voiceDuration}
                    mediaUrl={mediaUrl}
                    mediaType={mediaType || undefined}
                    label="Make your request personal"
                />
                <p className="text-[13px] text-neutral-400 text-center">
                    A personal pitch can help your request stand out and increase your chances of getting what you need.
                </p>
            </div>
        </>
    );
}

export default CasualSetup;
