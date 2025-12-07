"use client";

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    TextInput,
    SelectInput,
    ChipSelector,
    VoiceRecorder,
    Toggle,
    MediaPicker
} from "../components/SetupComponents";
import {
    ArrowLeft,
    ArrowRight,
    Check
} from "@phosphor-icons/react";

type InformalFormData = {
    serviceType: string;
    clientName: string;
    clientPhone: string;
    jobDescription: string;
    jobVoiceNote: Blob | null;
    jobVoiceDuration: number;
    rateType: 'hourly' | 'flat';
    hoursWorked: string;
    location: string;
    frequency: string;
    // New pitch fields
    pitchVoice: Blob | null;
    pitchVoiceDuration: number;
    pitchMediaUrl: string;
    pitchMediaType: 'video' | 'photo' | null;
};

const TOTAL_STEPS = 6;

function InformalSetup() {
    const navigate = useNavigate();
    const [step, setStep] = useState(0);
    const [formData, setFormData] = useState<InformalFormData>({
        serviceType: '',
        clientName: '',
        clientPhone: '',
        jobDescription: '',
        jobVoiceNote: null,
        jobVoiceDuration: 0,
        rateType: 'hourly',
        hoursWorked: '',
        location: '',
        frequency: '',
        pitchVoice: null,
        pitchVoiceDuration: 0,
        pitchMediaUrl: '',
        pitchMediaType: null
    });

    const updateForm = (field: keyof InformalFormData, value: string | Blob | number | null | 'hourly' | 'flat' | 'video' | 'photo') => {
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
            // Navigate to preview page
            navigate('/informal-preview', { state: { formData } });
        }
    };

    const canProceed = () => {
        switch (step) {
            case 0: return formData.serviceType !== '';
            case 1: return formData.clientName !== '';
            case 2: return formData.jobDescription !== '' || formData.jobVoiceNote !== null;
            case 3: return formData.rateType === 'flat' || formData.hoursWorked !== '';
            case 4: return formData.frequency !== '';
            case 5: return true; // Pitch is optional
            default: return false;
        }
    };

    const renderStep = () => {
        switch (step) {
            case 0:
                return (
                    <Step0Service
                        value={formData.serviceType}
                        onChange={(v) => updateForm('serviceType', v)}
                    />
                );
            case 1:
                return (
                    <Step1Client
                        name={formData.clientName}
                        phone={formData.clientPhone}
                        onNameChange={(v) => updateForm('clientName', v)}
                        onPhoneChange={(v) => updateForm('clientPhone', v)}
                    />
                );
            case 2:
                return (
                    <Step2Job
                        description={formData.jobDescription}
                        location={formData.location}
                        onDescriptionChange={(v) => updateForm('jobDescription', v)}
                        onLocationChange={(v) => updateForm('location', v)}
                        onVoiceRecording={(blob, duration) => {
                            updateForm('jobVoiceNote', blob);
                            updateForm('jobVoiceDuration', duration);
                        }}
                    />
                );
            case 3:
                return (
                    <Step3Pricing
                        rateType={formData.rateType}
                        hoursWorked={formData.hoursWorked}
                        onRateTypeChange={(v) => updateForm('rateType', v)}
                        onHoursChange={(v) => updateForm('hoursWorked', v)}
                    />
                );
            case 4:
                return (
                    <Step4Frequency
                        frequency={formData.frequency}
                        onFrequencyChange={(v) => updateForm('frequency', v)}
                    />
                );
            case 5:
                return (
                    <Step5Pitch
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
                );
            default:
                return null;
        }
    };

    const getStepTitle = () => {
        switch (step) {
            case 0: return "What service?";
            case 1: return "Who is this for?";
            case 2: return "Describe the work";
            case 3: return "Pricing";
            case 4: return "How often?";
            case 5: return "Add your pitch";
            default: return "";
        }
    };

    const getStepSubtitle = () => {
        switch (step) {
            case 0: return "Select the type of work you did";
            case 1: return "Client details for the invoice";
            case 2: return "Tell us what work was done";
            case 3: return "How do you charge?";
            case 4: return "Is this a one-time or recurring job?";
            case 5: return "Record a voice or video intro (optional)";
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
                    {step === TOTAL_STEPS - 1 ? 'Generate Invoice' : 'Continue'}
                    {step === TOTAL_STEPS - 1 ? <Check size={20} weight="bold" /> : <ArrowRight size={20} />}
                </button>
            </div>
        </div>
    );
}

// Step 0: Service Type
function Step0Service({
    value,
    onChange
}: {
    value: string;
    onChange: (value: string) => void;
}) {
    const services = [
        { value: 'cleaning', label: 'Cleaning' },
        { value: 'repairs', label: 'Repairs / Handyman' },
        { value: 'driving', label: 'Driving / Delivery' },
        { value: 'childcare', label: 'Childcare / Nanny' },
        { value: 'gardening', label: 'Gardening / Lawn' },
        { value: 'cooking', label: 'Cooking / Catering' },
        { value: 'moving', label: 'Moving / Hauling' },
        { value: 'other', label: 'Other' }
    ];

    return (
        <div className="flex flex-col gap-4 mt-4">
            <SelectInput
                label="Service type"
                options={services}
                value={value}
                onChange={onChange}
                placeholder="What did you do?"
            />
        </div>
    );
}

// Step 1: Client Details
function Step1Client({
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
        <div className="flex flex-col gap-4 mt-4">
            <TextInput
                label="Client name"
                placeholder="e.g. Mrs. Johnson"
                value={name}
                onChange={onNameChange}
            />
            <TextInput
                label="Phone number"
                placeholder="+1 234 567 8900"
                value={phone}
                onChange={onPhoneChange}
            />
        </div>
    );
}

// Step 2: Job Description
function Step2Job({
    description,
    location,
    onDescriptionChange,
    onLocationChange,
    onVoiceRecording
}: {
    description: string;
    location: string;
    onDescriptionChange: (value: string) => void;
    onLocationChange: (value: string) => void;
    onVoiceRecording: (blob: Blob, duration: number) => void;
}) {
    return (
        <div className="flex flex-col gap-6 mt-4">
            <VoiceRecorder
                label="Describe what you did (voice)"
                onRecordingComplete={onVoiceRecording}
            />
            <div className="flex items-center gap-4">
                <div className="flex-1 h-px bg-neutral-200" />
                <span className="text-[12px] text-neutral-400 uppercase">or type it</span>
                <div className="flex-1 h-px bg-neutral-200" />
            </div>
            <TextInput
                label="Work description"
                placeholder="Describe the work you completed..."
                value={description}
                onChange={onDescriptionChange}
                multiline
            />
            <TextInput
                label="Location (optional)"
                placeholder="e.g. 123 Main St, Apt 4B"
                value={location}
                onChange={onLocationChange}
            />
        </div>
    );
}

// Step 3: Pricing
function Step3Pricing({
    rateType,
    hoursWorked,
    onRateTypeChange,
    onHoursChange
}: {
    rateType: 'hourly' | 'flat';
    hoursWorked: string;
    onRateTypeChange: (value: 'hourly' | 'flat') => void;
    onHoursChange: (value: string) => void;
}) {
    return (
        <div className="flex flex-col gap-6 mt-4">
            <div className="flex flex-col gap-3">
                <span className="text-[14px] font-medium text-neutral-600">Rate type</span>
                <div className="flex gap-3">
                    <button
                        onClick={() => onRateTypeChange('hourly')}
                        className={`flex-1 py-4 rounded-2xl text-[16px] font-medium transition-colors ${
                            rateType === 'hourly'
                                ? 'bg-brand-primary text-white'
                                : 'bg-neutral-100 text-neutral-700'
                        }`}
                    >
                        Hourly
                    </button>
                    <button
                        onClick={() => onRateTypeChange('flat')}
                        className={`flex-1 py-4 rounded-2xl text-[16px] font-medium transition-colors ${
                            rateType === 'flat'
                                ? 'bg-brand-primary text-white'
                                : 'bg-neutral-100 text-neutral-700'
                        }`}
                    >
                        Flat Rate
                    </button>
                </div>
            </div>

            {rateType === 'hourly' && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                >
                    <TextInput
                        label="Hours worked"
                        placeholder="e.g. 3.5"
                        value={hoursWorked}
                        onChange={onHoursChange}
                    />
                </motion.div>
            )}

            <p className="text-[13px] text-neutral-400">
                AI will research market rates in your area and suggest fair pricing based on the work done.
            </p>
        </div>
    );
}

// Step 4: Frequency
function Step4Frequency({
    frequency,
    onFrequencyChange
}: {
    frequency: string;
    onFrequencyChange: (value: string) => void;
}) {
    const frequencyOptions = [
        { value: 'one_time', label: 'One-time' },
        { value: 'weekly', label: 'Weekly' },
        { value: 'biweekly', label: 'Bi-weekly' },
        { value: 'monthly', label: 'Monthly' },
        { value: 'as_needed', label: 'As needed' }
    ];

    return (
        <div className="flex flex-col gap-4 mt-4">
            <ChipSelector
                label="How often do you work for this client?"
                options={frequencyOptions}
                value={frequency}
                onChange={onFrequencyChange}
            />
            <p className="text-[13px] text-neutral-400">
                For recurring work, we can set up automatic invoicing.
            </p>
        </div>
    );
}

// Step 5: Personal Pitch (Voice or Video)
function Step5Pitch({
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
        <div className="flex flex-col gap-6 mt-4">
            <MediaPicker
                onVoiceRecording={onVoiceRecording}
                onMediaSelect={onMediaSelect}
                voiceRecording={voiceRecording}
                voiceDuration={voiceDuration}
                mediaUrl={mediaUrl}
                mediaType={mediaType || undefined}
                label="Introduce yourself to your client"
            />
            <p className="text-[13px] text-neutral-400 text-center">
                A personal pitch helps build trust and can increase your chances of getting hired.
            </p>
        </div>
    );
}

export default InformalSetup;
