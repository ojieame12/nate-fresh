"use client";

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    TextInput,
    ChipSelector,
    VoiceRecorder
} from "../components/SetupComponents";
import {
    ArrowLeft,
    ArrowRight,
    Check
} from "@phosphor-icons/react";

type SubscriptionFormData = {
    subscriberName: string;
    subscriberEmail: string;
    subscriberPhone: string;
    serviceName: string;
    serviceDescription: string;
    serviceVoiceNote: Blob | null;
    serviceVoiceDuration: number;
    frequency: string;
    commitment: string;
    perks: string;
};

const TOTAL_STEPS = 5;

function SubscriptionSetup() {
    const navigate = useNavigate();
    const [step, setStep] = useState(0);
    const [formData, setFormData] = useState<SubscriptionFormData>({
        subscriberName: '',
        subscriberEmail: '',
        subscriberPhone: '',
        serviceName: '',
        serviceDescription: '',
        serviceVoiceNote: null,
        serviceVoiceDuration: 0,
        frequency: '',
        commitment: '',
        perks: ''
    });

    const updateForm = (field: keyof SubscriptionFormData, value: string | Blob | number | null) => {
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
            // TODO: Send to AI for generation
            navigate('/request-subscription');
        }
    };

    const canProceed = () => {
        switch (step) {
            case 0: return formData.subscriberName !== '';
            case 1: return formData.serviceName !== '';
            case 2: return formData.serviceDescription !== '' || formData.serviceVoiceNote !== null;
            case 3: return formData.frequency !== '';
            case 4: return formData.commitment !== '';
            default: return false;
        }
    };

    const renderStep = () => {
        switch (step) {
            case 0:
                return (
                    <Step0Subscriber
                        name={formData.subscriberName}
                        email={formData.subscriberEmail}
                        phone={formData.subscriberPhone}
                        onNameChange={(v) => updateForm('subscriberName', v)}
                        onEmailChange={(v) => updateForm('subscriberEmail', v)}
                        onPhoneChange={(v) => updateForm('subscriberPhone', v)}
                    />
                );
            case 1:
                return (
                    <Step1Service
                        name={formData.serviceName}
                        onNameChange={(v) => updateForm('serviceName', v)}
                    />
                );
            case 2:
                return (
                    <Step2Description
                        description={formData.serviceDescription}
                        onDescriptionChange={(v) => updateForm('serviceDescription', v)}
                        onVoiceRecording={(blob, duration) => {
                            updateForm('serviceVoiceNote', blob);
                            updateForm('serviceVoiceDuration', duration);
                        }}
                    />
                );
            case 3:
                return (
                    <Step3Frequency
                        frequency={formData.frequency}
                        onFrequencyChange={(v) => updateForm('frequency', v)}
                    />
                );
            case 4:
                return (
                    <Step4Commitment
                        commitment={formData.commitment}
                        perks={formData.perks}
                        onCommitmentChange={(v) => updateForm('commitment', v)}
                        onPerksChange={(v) => updateForm('perks', v)}
                    />
                );
            default:
                return null;
        }
    };

    const getStepTitle = () => {
        switch (step) {
            case 0: return "Who is subscribing?";
            case 1: return "What are they paying for?";
            case 2: return "Describe the value";
            case 3: return "Billing frequency";
            case 4: return "Terms & perks";
            default: return "";
        }
    };

    const getStepSubtitle = () => {
        switch (step) {
            case 0: return "Enter subscriber details";
            case 1: return "Name the subscription service";
            case 2: return "What will they get?";
            case 3: return "How often will they be billed?";
            case 4: return "Commitment period and any bonuses";
            default: return "";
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
                <h1 className="text-[28px] font-medium tracking-tight text-neutral-900 mb-2">
                    {getStepTitle()}
                </h1>
                <p className="text-[16px] font-light text-neutral-400 mb-6">
                    {getStepSubtitle()}
                </p>
                <AnimatePresence mode="wait">
                    <motion.div
                        key={step}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2 }}
                    >
                        {renderStep()}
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
                    {step === TOTAL_STEPS - 1 ? 'Generate Subscription' : 'Continue'}
                    {step === TOTAL_STEPS - 1 ? <Check size={20} weight="bold" /> : <ArrowRight size={20} />}
                </button>
            </div>
        </div>
    );
}

// Step 0: Subscriber Details
function Step0Subscriber({
    name,
    email,
    phone,
    onNameChange,
    onEmailChange,
    onPhoneChange
}: {
    name: string;
    email: string;
    phone: string;
    onNameChange: (value: string) => void;
    onEmailChange: (value: string) => void;
    onPhoneChange: (value: string) => void;
}) {
    return (
        <div className="flex flex-col gap-4 mt-4">
            <TextInput
                label="Subscriber name"
                placeholder="e.g. John Smith or Acme Corp"
                value={name}
                onChange={onNameChange}
            />
            <TextInput
                label="Email"
                placeholder="subscriber@email.com"
                value={email}
                onChange={onEmailChange}
            />
            <TextInput
                label="Phone (optional)"
                placeholder="+1 234 567 8900"
                value={phone}
                onChange={onPhoneChange}
            />
        </div>
    );
}

// Step 1: Service Name
function Step1Service({
    name,
    onNameChange
}: {
    name: string;
    onNameChange: (value: string) => void;
}) {
    const suggestions = [
        'Monthly Retainer',
        'Premium Membership',
        'Maintenance Plan',
        'Consulting Package',
        'Support Plan'
    ];

    return (
        <div className="flex flex-col gap-4 mt-4">
            <TextInput
                label="Subscription name"
                placeholder="e.g. Monthly Social Media Management"
                value={name}
                onChange={onNameChange}
            />
            <div className="flex flex-col gap-2">
                <span className="text-[12px] text-neutral-400">Suggestions</span>
                <div className="flex flex-wrap gap-2">
                    {suggestions.map(s => (
                        <button
                            key={s}
                            onClick={() => onNameChange(s)}
                            className="px-3 py-1.5 rounded-full bg-neutral-100 text-[13px] text-neutral-600"
                        >
                            {s}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}

// Step 2: Service Description
function Step2Description({
    description,
    onDescriptionChange,
    onVoiceRecording
}: {
    description: string;
    onDescriptionChange: (value: string) => void;
    onVoiceRecording: (blob: Blob, duration: number) => void;
}) {
    return (
        <div className="flex flex-col gap-6 mt-4">
            <VoiceRecorder
                label="Describe what they'll get (voice)"
                onRecordingComplete={onVoiceRecording}
            />
            <div className="flex items-center gap-4">
                <div className="flex-1 h-px bg-neutral-200" />
                <span className="text-[12px] text-neutral-400 uppercase">or type it</span>
                <div className="flex-1 h-px bg-neutral-200" />
            </div>
            <TextInput
                label="Value description"
                placeholder="Describe what the subscriber will receive..."
                value={description}
                onChange={onDescriptionChange}
                multiline
            />
        </div>
    );
}

// Step 3: Frequency
function Step3Frequency({
    frequency,
    onFrequencyChange
}: {
    frequency: string;
    onFrequencyChange: (value: string) => void;
}) {
    const frequencyOptions = [
        { value: 'weekly', label: 'Weekly' },
        { value: 'biweekly', label: 'Bi-weekly' },
        { value: 'monthly', label: 'Monthly' },
        { value: 'quarterly', label: 'Quarterly' },
        { value: 'yearly', label: 'Yearly' }
    ];

    return (
        <div className="flex flex-col gap-4 mt-4">
            <ChipSelector
                label="Billing frequency"
                options={frequencyOptions}
                value={frequency}
                onChange={onFrequencyChange}
            />
            <p className="text-[13px] text-neutral-400">
                AI will calculate appropriate pricing based on the service and market rates.
            </p>
        </div>
    );
}

// Step 4: Commitment & Perks
function Step4Commitment({
    commitment,
    perks,
    onCommitmentChange,
    onPerksChange
}: {
    commitment: string;
    perks: string;
    onCommitmentChange: (value: string) => void;
    onPerksChange: (value: string) => void;
}) {
    const commitmentOptions = [
        { value: 'none', label: 'No minimum' },
        { value: '3_months', label: '3 months' },
        { value: '6_months', label: '6 months' },
        { value: '1_year', label: '1 year' }
    ];

    return (
        <div className="flex flex-col gap-4 mt-4">
            <ChipSelector
                label="Minimum commitment"
                options={commitmentOptions}
                value={commitment}
                onChange={onCommitmentChange}
            />
            <TextInput
                label="Subscriber perks (optional)"
                placeholder="e.g. Priority support, 10% discount on extras..."
                value={perks}
                onChange={onPerksChange}
                multiline
            />
        </div>
    );
}

export default SubscriptionSetup;
