"use client";

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    TextInput,
    SelectInput,
    ChipSelector,
    VoiceRecorder
} from "../components/SetupComponents";
import {
    ArrowLeft,
    ArrowRight,
    Check
} from "@phosphor-icons/react";

type FreelancerFormData = {
    serviceCategory: string;
    clientName: string;
    clientEmail: string;
    clientPhone: string;
    clientStage: string;
    jobDescription: string;
    jobVoiceNote: Blob | null;
    jobVoiceDuration: number;
    timeline: string;
    specialRequirements: string;
};

const TOTAL_STEPS = 5;

function FreelancerSetup() {
    const navigate = useNavigate();
    const [step, setStep] = useState(0);
    const [formData, setFormData] = useState<FreelancerFormData>({
        serviceCategory: '',
        clientName: '',
        clientEmail: '',
        clientPhone: '',
        clientStage: '',
        jobDescription: '',
        jobVoiceNote: null,
        jobVoiceDuration: 0,
        timeline: '',
        specialRequirements: ''
    });

    const updateForm = (field: keyof FreelancerFormData, value: string | Blob | number | null) => {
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
            // Navigate to preview with form data for AI generation
            navigate('/freelancer-preview', { state: { formData } });
        }
    };

    const canProceed = () => {
        switch (step) {
            case 0: return formData.serviceCategory !== '';
            case 1: return formData.clientName !== '';
            case 2: return formData.jobDescription !== '' || formData.jobVoiceNote !== null;
            case 3: return formData.clientStage !== '';
            case 4: return formData.timeline !== '';
            default: return false;
        }
    };

    const renderStep = () => {
        switch (step) {
            case 0:
                return (
                    <Step0Service
                        value={formData.serviceCategory}
                        onChange={(v) => updateForm('serviceCategory', v)}
                    />
                );
            case 1:
                return (
                    <Step1Client
                        name={formData.clientName}
                        email={formData.clientEmail}
                        phone={formData.clientPhone}
                        onNameChange={(v) => updateForm('clientName', v)}
                        onEmailChange={(v) => updateForm('clientEmail', v)}
                        onPhoneChange={(v) => updateForm('clientPhone', v)}
                    />
                );
            case 2:
                return (
                    <Step2Job
                        description={formData.jobDescription}
                        onDescriptionChange={(v) => updateForm('jobDescription', v)}
                        onVoiceRecording={(blob, duration) => {
                            updateForm('jobVoiceNote', blob);
                            updateForm('jobVoiceDuration', duration);
                        }}
                    />
                );
            case 3:
                return (
                    <Step3Stage
                        stage={formData.clientStage}
                        onStageChange={(v) => updateForm('clientStage', v)}
                    />
                );
            case 4:
                return (
                    <Step4Timeline
                        timeline={formData.timeline}
                        requirements={formData.specialRequirements}
                        onTimelineChange={(v) => updateForm('timeline', v)}
                        onRequirementsChange={(v) => updateForm('specialRequirements', v)}
                    />
                );
            default:
                return null;
        }
    };

    const getStepTitle = () => {
        switch (step) {
            case 0: return "What service?";
            case 1: return "Client details";
            case 2: return "Describe the job";
            case 3: return "Client stage";
            case 4: return "Timeline & requirements";
            default: return "";
        }
    };

    const getStepSubtitle = () => {
        switch (step) {
            case 0: return "Select your service category";
            case 1: return "Who is this quote for?";
            case 2: return "Tell us about the work needed";
            case 3: return "How did this client come to you?";
            case 4: return "When do they need it done?";
            default: return "";
        }
    };

    return (
        <div className="fixed inset-0 flex flex-col bg-white">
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
                    {step === TOTAL_STEPS - 1 ? 'Generate Quote' : 'Continue'}
                    {step === TOTAL_STEPS - 1 ? <Check size={20} weight="bold" /> : <ArrowRight size={20} />}
                </button>
            </div>
        </div>
    );
}

// Step 0: Service Category
function Step0Service({
    value,
    onChange
}: {
    value: string;
    onChange: (value: string) => void;
}) {
    const services = [
        { value: 'plumbing', label: 'Plumbing' },
        { value: 'electrical', label: 'Electrical' },
        { value: 'design', label: 'Design' },
        { value: 'development', label: 'Development' },
        { value: 'photography', label: 'Photography' },
        { value: 'consulting', label: 'Consulting' },
        { value: 'marketing', label: 'Marketing' },
        { value: 'writing', label: 'Writing' },
        { value: 'other', label: 'Other' }
    ];

    return (
        <div className="flex flex-col gap-4 mt-4">
            <SelectInput
                label="Service category"
                options={services}
                value={value}
                onChange={onChange}
                placeholder="Select your service"
            />
        </div>
    );
}

// Step 1: Client Details
function Step1Client({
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
                label="Client name"
                placeholder="e.g. John Smith or Acme Corp"
                value={name}
                onChange={onNameChange}
            />
            <TextInput
                label="Email"
                placeholder="client@email.com"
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

// Step 2: Job Description
function Step2Job({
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
                label="Describe the job (voice)"
                onRecordingComplete={onVoiceRecording}
            />
            <div className="flex items-center gap-4">
                <div className="flex-1 h-px bg-neutral-200" />
                <span className="text-[12px] text-neutral-400 uppercase">or type it</span>
                <div className="flex-1 h-px bg-neutral-200" />
            </div>
            <TextInput
                label="Job description"
                placeholder="Describe what the client needs done..."
                value={description}
                onChange={onDescriptionChange}
                multiline
            />
        </div>
    );
}

// Step 3: Client Stage
function Step3Stage({
    stage,
    onStageChange
}: {
    stage: string;
    onStageChange: (value: string) => void;
}) {
    const stages = [
        { value: 'new_lead', label: 'New Lead' },
        { value: 'referral', label: 'Referral' },
        { value: 'returning', label: 'Returning Client' },
        { value: 'ongoing', label: 'Ongoing Project' }
    ];

    return (
        <div className="flex flex-col gap-4 mt-4">
            <ChipSelector
                label="How did they find you?"
                options={stages}
                value={stage}
                onChange={onStageChange}
            />
            <p className="text-[13px] text-neutral-400">
                This helps us tailor the quote appropriately.
                Returning clients might get loyalty pricing.
            </p>
        </div>
    );
}

// Step 4: Timeline & Requirements
function Step4Timeline({
    timeline,
    requirements,
    onTimelineChange,
    onRequirementsChange
}: {
    timeline: string;
    requirements: string;
    onTimelineChange: (value: string) => void;
    onRequirementsChange: (value: string) => void;
}) {
    const timelineOptions = [
        { value: 'urgent', label: 'Urgent (1-2 days)' },
        { value: 'this_week', label: 'This week' },
        { value: 'next_week', label: 'Next week' },
        { value: 'flexible', label: 'Flexible' }
    ];

    return (
        <div className="flex flex-col gap-4 mt-4">
            <ChipSelector
                label="When do they need it?"
                options={timelineOptions}
                value={timeline}
                onChange={onTimelineChange}
            />
            <TextInput
                label="Special requirements (optional)"
                placeholder="Any specific materials, constraints, or notes..."
                value={requirements}
                onChange={onRequirementsChange}
                multiline
            />
        </div>
    );
}

export default FreelancerSetup;
