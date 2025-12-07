import React, { useEffect, useState, useMemo, useRef } from "react";
import { useReactMediaRecorder } from "react-media-recorder";
import { motion, AnimatePresence } from "framer-motion";
import { useOnboardingStore } from "./store";
import { staggerContainer, fadeUpItem } from "./OnboardingLayout";
import { Check, Stop, Microphone, PencilSimple } from "@phosphor-icons/react";
import { getApiUrl } from "../../lib/api";

// ============================================
// TYPEWRITER TEXT COMPONENT
// ============================================
function TypewriterText({
    text,
    onComplete,
    speed = 40
}: {
    text: string;
    onComplete?: () => void;
    speed?: number;
}) {
    const [displayedText, setDisplayedText] = useState("");
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isComplete, setIsComplete] = useState(false);

    useEffect(() => {
        setDisplayedText("");
        setCurrentIndex(0);
        setIsComplete(false);
    }, [text]);

    useEffect(() => {
        if (currentIndex < text.length) {
            const timeout = setTimeout(() => {
                setDisplayedText(prev => prev + text[currentIndex]);
                setCurrentIndex(prev => prev + 1);
            }, speed);
            return () => clearTimeout(timeout);
        } else if (currentIndex === text.length && !isComplete) {
            setIsComplete(true);
            onComplete?.();
        }
    }, [currentIndex, text, speed, onComplete, isComplete]);

    return (
        <span>
            {displayedText}
            {!isComplete && (
                <motion.span
                    animate={{ opacity: [1, 0] }}
                    transition={{ duration: 0.5, repeat: Infinity }}
                    className="inline-block w-0.5 h-8 bg-brand-primary ml-1 align-middle"
                />
            )}
        </span>
    );
}

// ============================================
// COMPACT WAVEFORM COMPONENT
// ============================================
function CompactWaveform({
    isRecording,
    isFrozen,
    barCount = 40
}: {
    isRecording: boolean;
    isFrozen?: boolean;
    barCount?: number;
}) {
    const [audioLevels, setAudioLevels] = useState<number[]>(new Array(barCount).fill(4));
    const [frozenLevels, setFrozenLevels] = useState<number[]>(() =>
        [...Array(barCount)].map(() => Math.random() * 35 + 10)
    );
    const [webAudioWorking, setWebAudioWorking] = useState(false);
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const animationRef = useRef<number | null>(null);
    const lastLevelsRef = useRef<number[]>(new Array(barCount).fill(15));

    useEffect(() => {
        if (isRecording) {
            const setupAudio = async () => {
                try {
                    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
                    audioContextRef.current = audioContext;

                    const analyser = audioContext.createAnalyser();
                    analyser.fftSize = 128;
                    analyserRef.current = analyser;

                    const source = audioContext.createMediaStreamSource(stream);
                    source.connect(analyser);

                    const dataArray = new Uint8Array(analyser.frequencyBinCount);
                    setWebAudioWorking(true);

                    const updateLevels = () => {
                        if (analyserRef.current) {
                            analyserRef.current.getByteFrequencyData(dataArray);
                            const levels = Array.from(dataArray).slice(0, barCount).map(value => {
                                const normalized = value / 255;
                                return Math.max(4, normalized * 40 + 4);
                            });
                            setAudioLevels(levels);
                            lastLevelsRef.current = levels;
                        }
                        animationRef.current = requestAnimationFrame(updateLevels);
                    };
                    updateLevels();
                } catch (err) {
                    console.error('Audio visualization error:', err);
                    setWebAudioWorking(false);
                }
            };
            setupAudio();

            return () => {
                if (animationRef.current) {
                    cancelAnimationFrame(animationRef.current);
                }
                if (audioContextRef.current) {
                    audioContextRef.current.close();
                }
            };
        }
    }, [isRecording, barCount]);

    // Determine which levels to display
    const displayLevels = isFrozen ? frozenLevels : (webAudioWorking ? audioLevels : null);

    // Generate bar config for animation
    const bars = useMemo(() => Array.from({ length: barCount }, (_, i) => ({
        id: i,
        duration: 0.4 + Math.random() * 0.4,
        maxHeight: 12 + Math.random() * 25,
    })), [barCount]);

    return (
        <div className="flex items-center justify-center gap-[2px] h-12 w-full">
            {bars.map((bar, i) => (
                <motion.div
                    key={bar.id}
                    className="w-[2px] rounded-full bg-brand-primary"
                    animate={
                        displayLevels
                            ? { height: displayLevels[i] || 4, opacity: 1 }
                            : isRecording
                                ? { height: [8, bar.maxHeight, 8], opacity: 1 }
                                : { height: 4, opacity: 0.3 }
                    }
                    transition={
                        displayLevels
                            ? { duration: 0.05, ease: "easeOut" }
                            : isRecording
                                ? {
                                    duration: bar.duration,
                                    repeat: Infinity,
                                    repeatType: "reverse",
                                    ease: "easeInOut",
                                    delay: bar.id * 0.02
                                }
                                : { duration: 0.3 }
                    }
                />
            ))}
        </div>
    );
}

// ============================================
// RECORDING CARD COMPONENT
// ============================================
function RecordingCard({
    duration,
    maxDuration = 50,
    isRecording,
    isPlaying,
    itemsDetected,
    onPlay,
    onRedo
}: {
    duration: number;
    maxDuration?: number;
    isRecording: boolean;
    isPlaying: boolean;
    itemsDetected?: number;
    onPlay: () => void;
    onRedo: () => void;
}) {
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="w-full rounded-2xl border border-solid border-neutral-border bg-[#fcfcfcff] p-4"
        >
            {/* Timer */}
            <div className="text-sm mb-3 font-['SF_Compact_Rounded']">
                <span className="text-brand-primary font-medium">{formatTime(duration)}</span>
                <span className="text-neutral-400"> / {formatTime(maxDuration)}</span>
            </div>

            {/* Waveform + Play Button Row */}
            <div className="flex items-center gap-3">
                <div className="flex-1">
                    <CompactWaveform isRecording={isRecording} isFrozen={!isRecording && duration > 0} />
                </div>

                {/* Play Button */}
                {!isRecording && duration > 0 && (
                    <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={onPlay}
                        className="w-12 h-12 rounded-full border-2 border-brand-primary flex items-center justify-center flex-shrink-0"
                    >
                        <img src="https://res.cloudinary.com/subframe/image/upload/v1764774126/uploads/13740/bdispjk1tjrggcz8bwye.svg" className="w-5 h-5 ml-0.5" alt="Play" />
                    </motion.button>
                )}
            </div>

            {/* Bottom Row: Badge + Redo */}
            {!isRecording && duration > 0 && (
                <div className="flex items-center gap-3 mt-3">
                    {/* Items Detected Badge */}
                    {itemsDetected !== undefined && (
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 400, damping: 15 }}
                            className="flex items-center gap-1.5 bg-brand-primary text-white px-2.5 py-1 rounded-full text-sm font-medium"
                        >
                            <Check size={14} weight="bold" />
                            <span>{itemsDetected}</span>
                        </motion.div>
                    )}

                    {/* Redo Link */}
                    <button onClick={onRedo} className="flex items-center gap-1.5 text-brand-primary text-sm font-medium font-['SF_Compact_Rounded']">
                        <img src="https://res.cloudinary.com/subframe/image/upload/v1764774268/uploads/13740/nl4zg4kepsgbt9avq7n7.svg" className="w-4 h-4" alt="Redo" />
                        <span>Redo Recording</span>
                    </button>
                </div>
            )}
        </motion.div>
    );
}

// ============================================
// FEEDBACK CARD COMPONENT
// ============================================
function FeedbackCard({
    missingPrompts,
    onRecordMore,
    isRecording
}: {
    missingPrompts: string[];
    onRecordMore: () => void;
    isRecording: boolean;
}) {
    if (missingPrompts.length === 0) return null;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="w-full rounded-2xl border border-solid border-neutral-border bg-white p-4 relative"
        >
            <h4 className="font-['SF_Compact_Rounded'] text-base font-semibold text-neutral-900 mb-2">
                {missingPrompts.length} Quick thing{missingPrompts.length > 1 ? 's' : ''}
            </h4>

            <ul className="space-y-1 pr-16">
                {missingPrompts.map((prompt, i) => (
                    <li key={i} className="text-sm text-neutral-600 font-['SF_Compact_Rounded']">
                        {prompt}
                    </li>
                ))}
            </ul>

            {/* Mic Button */}
            <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={onRecordMore}
                disabled={false}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-brand-primary flex items-center justify-center shadow-lg"
            >
                <img
                    src="https://res.cloudinary.com/subframe/image/upload/v1764773519/uploads/13740/kvoj57kxw66n1vgtwvxt.svg"
                    className="w-5 h-5"
                    alt="Microphone"
                />
            </motion.button>
        </motion.div>
    );
}

// ============================================
// EMPTY RECORDING CARD
// ============================================
function EmptyRecordingCard({
    isRecording,
    onStartRecording,
    onStopRecording,
    elapsedTime,
    maxDuration = 50
}: {
    isRecording: boolean;
    onStartRecording: () => void;
    onStopRecording: () => void;
    elapsedTime: number;
    maxDuration?: number;
}) {
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full rounded-2xl border border-solid border-neutral-border bg-[#fcfcfcff] p-6 relative"
        >
            {/* Timer */}
            <div className="text-center mb-4">
                <span className={`font-['SF_Compact_Rounded'] text-4xl font-light ${isRecording ? 'text-brand-primary' : 'text-neutral-300'}`}>
                    {formatTime(elapsedTime)}
                </span>
                <span className="font-['SF_Compact_Rounded'] text-4xl font-light text-neutral-300">
                    {' '}/ {formatTime(maxDuration)}
                </span>
            </div>

            {/* Waveform or Instruction */}
            <div className="h-16 flex items-center justify-center mb-4">
                {isRecording ? (
                    <CompactWaveform isRecording={true} barCount={50} />
                ) : (
                    <span className="font-['SF_Compact_Rounded'] text-lg font-light text-neutral-400">
                        Tap To Start Recording
                    </span>
                )}
            </div>

            {/* Mic Button */}
            <div className="flex justify-center -mb-12">
                <motion.button
                    whileTap={{ scale: 0.95 }}
                    whileHover={{ scale: 1.02 }}
                    onClick={isRecording ? onStopRecording : onStartRecording}
                    className="w-20 h-20 rounded-full bg-brand-primary flex items-center justify-center shadow-lg"
                >
                    {isRecording ? (
                        <Stop size={28} weight="fill" className="text-white" />
                    ) : (
                        <img
                            src="https://res.cloudinary.com/subframe/image/upload/v1764773519/uploads/13740/kvoj57kxw66n1vgtwvxt.svg"
                            alt="Microphone"
                        />
                    )}
                </motion.button>
            </div>
        </motion.div>
    );
}

// ============================================
// REQUIRED FIELDS PER PROMPT (what we're listening for)
// ============================================
const REQUIRED_FIELDS = {
    work: {
        serviceDescription: "What do you do?",
        idealClient: "Who do you typically work with?",
        experienceYears: "How long have you been doing this?",
        industries: "What industries?",
        workStyle: null,
        serviceType: null,
    },
    money: {
        pricingModel: "Do you charge hourly, per project, or day rate?",
        priceFloor: "What's your minimum?",
        priceCeiling: "What's your maximum?",
        hourlyRate: "Hourly rate if applicable?",
        pricingConfidence: null,
        currency: null,
    },
};

// ============================================
// CORE PROMPTS DATA (Consolidated to 2)
// ============================================
const CORE_PROMPTS = [
    {
        id: "work",
        title: "Describe what you do and who you typically work with.",
        subtext: "Think about your service, ideal clients, and industries.",
        duration: 90,
        tip: "Be specific — the more detail, the better quotes we can generate.",
    },
    {
        id: "money",
        title: "How do you typically price your work?",
        subtext: "Give me a rough range — minimum, typical, and maximum.",
        duration: 60,
        tip: "We use this to suggest competitive pricing for your quotes.",
    },
];

// ============================================
// TEXT FORM FIELDS CONFIG
// ============================================
const TEXT_FORM_CONFIG = {
    work: [
        { key: 'serviceDescription', label: 'What do you do?', type: 'textarea', placeholder: 'e.g., I design websites and mobile apps for startups...' },
        { key: 'idealClient', label: 'Who do you work with?', type: 'input', placeholder: 'e.g., Tech startups, small businesses, agencies...' },
        { key: 'experienceYears', label: 'Years of experience', type: 'input', placeholder: 'e.g., 5' },
        { key: 'industries', label: 'Industries you serve', type: 'input', placeholder: 'e.g., Technology, Healthcare, Finance' },
    ],
    money: [
        { key: 'pricingModel', label: 'How do you charge?', type: 'input', placeholder: 'e.g., Hourly, per project, day rate' },
        { key: 'priceFloor', label: 'Minimum price', type: 'input', placeholder: 'e.g., 500' },
        { key: 'priceCeiling', label: 'Maximum price', type: 'input', placeholder: 'e.g., 5000' },
        { key: 'hourlyRate', label: 'Hourly rate (if applicable)', type: 'input', placeholder: 'e.g., 150' },
    ],
};

// ============================================
// TEXT FORM CARD COMPONENT
// ============================================
function TextFormCard({
    promptId,
    formData,
    onChange,
    onSubmit,
    isProcessing,
}: {
    promptId: string;
    formData: Record<string, string>;
    onChange: (key: string, value: string) => void;
    onSubmit: () => void;
    isProcessing: boolean;
}) {
    const fields = TEXT_FORM_CONFIG[promptId as keyof typeof TEXT_FORM_CONFIG] || [];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full rounded-2xl border border-solid border-neutral-border bg-white p-5"
        >
            <div className="space-y-4">
                {fields.map((field) => (
                    <div key={field.key} className="flex flex-col gap-1.5">
                        <label className="font-['SF_Compact_Rounded'] text-sm font-medium text-neutral-600">
                            {field.label}
                        </label>
                        {field.type === 'textarea' ? (
                            <textarea
                                value={formData[field.key] || ''}
                                onChange={(e) => onChange(field.key, e.target.value)}
                                placeholder={field.placeholder}
                                rows={3}
                                className="w-full px-4 py-3 rounded-xl border border-neutral-200 bg-neutral-50 font-['SF_Compact_Rounded'] text-base text-neutral-900 placeholder:text-neutral-400 outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary resize-none"
                            />
                        ) : (
                            <input
                                type="text"
                                value={formData[field.key] || ''}
                                onChange={(e) => onChange(field.key, e.target.value)}
                                placeholder={field.placeholder}
                                className="w-full px-4 py-3 rounded-xl border border-neutral-200 bg-neutral-50 font-['SF_Compact_Rounded'] text-base text-neutral-900 placeholder:text-neutral-400 outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                            />
                        )}
                    </div>
                ))}
            </div>

            {/* Submit Button */}
            <motion.button
                onClick={onSubmit}
                disabled={false}
                whileTap={{ scale: 0.98 }}
                className={`w-full mt-5 py-4 rounded-xl font-['SF_Compact_Rounded'] text-base font-medium transition-colors ${isProcessing
                    ? 'bg-neutral-200 text-neutral-400'
                    : 'bg-brand-primary text-white'
                    }`}
            >
                {isProcessing ? 'Processing...' : 'Save & Continue'}
            </motion.button>
        </motion.div>
    );
}

// ============================================
// MAIN COMPONENT
// ============================================
export default function VoicePromptStep() {
    const { currentStep, nextStep, saveAnswer, updateProfile } = useOnboardingStore();
    // Safe index calculation handling exit animations (when currentStep is out of 4-5 range)
    const promptIndex = Math.min(Math.max(0, currentStep - 4), CORE_PROMPTS.length - 1);
    const prompt = CORE_PROMPTS[promptIndex];

    if (!prompt) return null;

    const { status, startRecording, stopRecording, mediaBlobUrl, clearBlobUrl } =
        useReactMediaRecorder({ audio: true });

    // State
    const [inputMode, setInputMode] = useState<'voice' | 'text'>('voice');
    const [elapsedTime, setElapsedTime] = useState(0);
    const [recordings, setRecordings] = useState<{ blob: Blob; url: string; duration: number; itemsDetected?: number }[]>([]);
    const [missingPrompts, setMissingPrompts] = useState<string[]>([]);
    const [allFieldsCovered, setAllFieldsCovered] = useState(false);
    const [isTranscribing, setIsTranscribing] = useState(false);
    const [playingIndex, setPlayingIndex] = useState<number | null>(null);
    const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null);
    const [isAddingMore, setIsAddingMore] = useState(false);
    const [showSummaryPanel, setShowSummaryPanel] = useState(false);
    const [titleComplete, setTitleComplete] = useState(false);

    // Text form fields based on prompt
    const [textFormData, setTextFormData] = useState<Record<string, string>>({});

    // Transcription result for summary panel
    const [transcriptionResult, setTranscriptionResult] = useState<{
        transcript: string;
        summary: string;
        extractedFields: { label: string; value: string }[];
        fieldsFound: number;
        fieldsTotal: number;
    } | null>(null);

    // Error state
    const [error, setError] = useState<string | null>(null);

    const isRecording = status === "recording";
    const hasRecordings = recordings.length > 0;
    const hasSummary = transcriptionResult !== null;

    // Reset title animation when prompt changes
    useEffect(() => {
        setTitleComplete(false);
    }, [promptIndex]);

    // Timer
    useEffect(() => {
        let interval: ReturnType<typeof setInterval>;
        if (isRecording) {
            interval = setInterval(() => setElapsedTime(prev => prev + 1), 1000);
        }
        return () => clearInterval(interval);
    }, [isRecording]);

    // Save recording when stopped
    useEffect(() => {
        if (status === "stopped" && mediaBlobUrl) {
            const saveRecordingAsync = async () => {
                const response = await fetch(mediaBlobUrl);
                const blob = await response.blob();

                const newRecording = {
                    blob,
                    url: mediaBlobUrl,
                    duration: elapsedTime,
                    itemsDetected: undefined as number | undefined
                };

                setRecordings(prev => [...prev, newRecording]);
                setIsAddingMore(false);

                await transcribeRecording(blob, recordings.length);

                setElapsedTime(0);
                clearBlobUrl();
            };
            saveRecordingAsync();
        }
    }, [status, mediaBlobUrl]);

    // Transcription
    const transcribeRecording = async (blob: Blob, index: number) => {
        setIsTranscribing(true);
        setError(null);
        try {
            const reader = new FileReader();
            const base64 = await new Promise<string>((resolve, reject) => {
                reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
                reader.onerror = reject;
                reader.readAsDataURL(blob);
            });

            const response = await fetch(getApiUrl('/api/ai/transcribe'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    audioBase64: base64,
                    mimeType: blob.type || 'audio/webm',
                    promptContext: prompt.id,
                }),
            });

            const data = await response.json();
            console.log('Transcription API response:', JSON.stringify(data, null, 2));

            if (!response.ok) {
                console.error('API Error:', data.error);
                throw new Error(data.error || 'Failed to transcribe');
            }

            // Count fields found vs required (only explicit fields, not null inferred ones)
            const extracted = data.extractedData || {};
            const requiredFields = REQUIRED_FIELDS[prompt.id as keyof typeof REQUIRED_FIELDS] || {};
            const explicitFields = Object.entries(requiredFields).filter(([_, promptText]) => promptText !== null);
            const fieldsTotal = explicitFields.length > 0 ? explicitFields.length : 1;

            console.log('Field matching debug:', {
                promptId: prompt.id,
                extractedKeys: Object.keys(extracted),
                requiredFieldKeys: explicitFields.map(([k]) => k),
            });

            // Count how many of the explicit fields were actually found
            const fieldsFound = explicitFields.filter(([key]) => {
                const value = extracted[key];
                const found = value !== null && value !== undefined && value !== '';
                console.log(`Field "${key}": value=${JSON.stringify(value)}, found=${found}`);
                return found;
            }).length;

            setRecordings(prev => prev.map((rec, i) =>
                i === index ? { ...rec, itemsDetected: fieldsFound } : rec
            ));

            // Build extracted fields for display (exclude rawTranscript and summary)
            let extractedFields = Object.entries(extracted)
                .filter(([key, v]) =>
                    v !== null &&
                    v !== undefined &&
                    v !== '' &&
                    key !== 'rawTranscript' &&
                    key !== 'summary'
                )
                .map(([key, value]) => ({
                    label: key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1'),
                    value: Array.isArray(value)
                        ? value.join(', ')
                        : typeof value === 'object'
                            ? JSON.stringify(value)
                            : String(value)
                }));

            // Fallback if nothing extracted but we have a transcript
            if (extractedFields.length === 0 && data.transcript) {
                extractedFields = [{ label: "Transcript", value: data.transcript }];
            }

            // Store transcription result for summary panel
            setTranscriptionResult({
                transcript: data.transcript || data.extractedData?.rawTranscript || '',
                summary: data.summary || '',
                extractedFields,
                fieldsFound,
                fieldsTotal,
            });

            // Auto-show summary panel on success so user sees what was captured
            setShowSummaryPanel(true);

            if (data.missingPrompts?.length > 0) {
                setMissingPrompts(data.missingPrompts);
                setAllFieldsCovered(false);
            } else {
                setMissingPrompts([]);
                setAllFieldsCovered(true);
            }

            // Update profile with extracted data based on prompt type
            const currentProfile = useOnboardingStore.getState().profile;

            if (prompt.id === 'work') {
                // Consolidated work prompt - captures service, clients, experience
                updateProfile({
                    service: {
                        ...currentProfile.service,
                        primaryTitle: extracted.serviceDescription || currentProfile.service.primaryTitle,
                        industries: extracted.industries || currentProfile.service.industries,
                    },
                    idealClient: {
                        ...currentProfile.idealClient,
                        typicalClient: extracted.idealClient || currentProfile.idealClient.typicalClient,
                    },
                    trust: {
                        ...currentProfile.trust,
                        experienceYears: extracted.experienceYears || currentProfile.trust.experienceYears,
                    },
                });
            }

            if (prompt.id === 'money') {
                // Pricing info
                updateProfile({
                    pricing: {
                        ...currentProfile.pricing,
                        model: extracted.pricingModel || currentProfile.pricing.model,
                        range: {
                            ...currentProfile.pricing.range,
                            floor: extracted.priceFloor || currentProfile.pricing.range.floor,
                            ceiling: extracted.priceCeiling || currentProfile.pricing.range.ceiling,
                        },
                        hourlyEquivalent: extracted.hourlyRate || currentProfile.pricing.hourlyEquivalent,
                    },
                });
            }
        } catch (err: any) {
            console.error('Transcription error:', err);
            setError(err.message || 'Failed to process audio. Please try again.');
        } finally {
            setIsTranscribing(false);
        }
    };

    // Play recording
    const playRecording = (index: number) => {
        if (currentAudio) {
            currentAudio.pause();
            setCurrentAudio(null);
        }

        if (playingIndex === index) {
            setPlayingIndex(null);
            return;
        }

        const audio = new Audio(recordings[index].url);
        audio.onended = () => setPlayingIndex(null);
        audio.play();
        setCurrentAudio(audio);
        setPlayingIndex(index);
    };

    // Redo recording - clears all and restarts
    const redoRecording = () => {
        setRecordings([]);
        setMissingPrompts([]);
        setElapsedTime(0);
    };

    // Handle text form submission
    const handleTextFormSubmit = async () => {
        setIsTranscribing(true);
        setError(null);

        try {
            const currentProfile = useOnboardingStore.getState().profile;

            // Directly update profile with form data
            if (prompt.id === 'work') {
                updateProfile({
                    service: {
                        ...currentProfile.service,
                        primaryTitle: textFormData.serviceDescription || currentProfile.service.primaryTitle,
                        industries: textFormData.industries?.split(',').map(s => s.trim()) || currentProfile.service.industries,
                    },
                    idealClient: {
                        ...currentProfile.idealClient,
                        typicalClient: textFormData.idealClient || currentProfile.idealClient.typicalClient,
                    },
                    trust: {
                        ...currentProfile.trust,
                        experienceYears: parseInt(textFormData.experienceYears) || currentProfile.trust.experienceYears,
                    },
                });
            }

            if (prompt.id === 'money') {
                // Map user input to valid PricingModel
                const modelMap: Record<string, string> = {
                    'hourly': 'hourly',
                    'project': 'project',
                    'day': 'daily',
                    'daily': 'daily',
                    'day rate': 'daily',
                    'retainer': 'retainer',
                    'per project': 'project',
                };
                const userModel = textFormData.pricingModel?.toLowerCase().trim() || '';
                const mappedModel = modelMap[userModel] || currentProfile.pricing.model;

                updateProfile({
                    pricing: {
                        ...currentProfile.pricing,
                        model: mappedModel as any,
                        range: {
                            ...currentProfile.pricing.range,
                            floor: parseInt(textFormData.priceFloor) || currentProfile.pricing.range.floor,
                            ceiling: parseInt(textFormData.priceCeiling) || currentProfile.pricing.range.ceiling,
                        },
                        hourlyEquivalent: parseInt(textFormData.hourlyRate) || currentProfile.pricing.hourlyEquivalent,
                    },
                });
            }

            // Count filled fields
            const requiredFields = REQUIRED_FIELDS[prompt.id as keyof typeof REQUIRED_FIELDS] || {};
            const explicitFields = Object.entries(requiredFields).filter(([_, promptText]) => promptText !== null);
            const fieldsFound = explicitFields.filter(([key]) => {
                const value = textFormData[key];
                return value && value.trim() !== '';
            }).length;

            // Set transcription result for summary panel
            setTranscriptionResult({
                transcript: '',
                summary: `You entered ${fieldsFound} of ${explicitFields.length} fields.`,
                extractedFields: explicitFields
                    .filter(([key]) => textFormData[key] && textFormData[key].trim() !== '')
                    .map(([key, label]) => ({
                        label: typeof label === 'string' ? label : key,
                        value: textFormData[key] || '',
                    })),
                fieldsFound,
                fieldsTotal: explicitFields.length,
            });

            setAllFieldsCovered(true);

            // On the last voice prompt (money), trigger profile enhancement
            if (promptIndex === CORE_PROMPTS.length - 1) {
                triggerProfileEnhancement();
            }

            nextStep();
        } catch (err: any) {
            console.error('Form submission error:', err);
            setError(err.message || 'Failed to save. Please try again.');
        } finally {
            setIsTranscribing(false);
        }
    };

    // Handle text form field change
    const handleTextFormChange = (key: string, value: string) => {
        setTextFormData(prev => ({ ...prev, [key]: value }));
    };

    // Fire-and-forget: Generate logo and expand profile after last voice prompt
    const triggerProfileEnhancement = () => {
        const currentProfile = useOnboardingStore.getState().profile;

        // Fire-and-forget: Generate SVG wordmark logos (light + dark versions)
        fetch(getApiUrl('/api/branding/generate-logo'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: currentProfile.identity.name,
                style: 'wordmark' // Generate full name wordmark
            }),
        })
            .then(res => res.json())
            .then(data => {
                if (data.success && data.logoUrl) {
                    console.log('Wordmark logos generated:', data.logoType, data.dimensions);
                    updateProfile({
                        visualIdentity: {
                            ...currentProfile.visualIdentity,
                            logo: {
                                ...currentProfile.visualIdentity?.logo,
                                url: data.logoUrl,              // Colored gradient (for light backgrounds)
                                urlLight: data.logoUrlLight,    // White text (for dark backgrounds)
                                text: data.name,
                                mode: 'generated' as const,
                            },
                            brandColor: data.colors?.primary,
                        },
                    });
                }
            })
            .catch(err => console.error('Logo generation error:', err));

        // Fire-and-forget: Expand profile with AI
        fetch(getApiUrl('/api/profiles/expand'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ profile: currentProfile }),
        })
            .then(res => res.json())
            .then(data => {
                if (data.success && data.expandedProfile) {
                    console.log('Profile expanded successfully:', data.expandedProfile);
                    const expanded = data.expandedProfile;

                    // Merge expanded data into profile (only fill in missing fields)
                    updateProfile({
                        service: {
                            ...currentProfile.service,
                            category: currentProfile.service?.category || expanded.service?.category,
                            specializations: currentProfile.service?.specializations?.length > 0 && currentProfile.service.specializations[0] !== ''
                                ? currentProfile.service.specializations
                                : expanded.service?.specializations || [],
                            keywords: currentProfile.service?.keywords?.length > 0 && currentProfile.service.keywords[0] !== ''
                                ? currentProfile.service.keywords
                                : expanded.service?.keywords || [],
                        },
                        idealClient: {
                            ...currentProfile.idealClient,
                            clientType: currentProfile.idealClient?.clientType || expanded.idealClient?.clientType,
                            redFlags: currentProfile.idealClient?.redFlags?.length > 0 && currentProfile.idealClient.redFlags[0] !== ''
                                ? currentProfile.idealClient.redFlags
                                : expanded.idealClient?.redFlags || [],
                        },
                        pricing: {
                            ...currentProfile.pricing,
                            priceFactors: {
                                ...currentProfile.pricing?.priceFactors,
                                scope: currentProfile.pricing?.priceFactors?.scope?.length > 0 && currentProfile.pricing.priceFactors.scope[0] !== ''
                                    ? currentProfile.pricing.priceFactors.scope
                                    : expanded.pricing?.priceFactors?.scope || [],
                            },
                        },
                        delivery: {
                            ...currentProfile.delivery,
                            process: currentProfile.delivery?.process?.length > 0 && currentProfile.delivery.process[0]?.name
                                ? currentProfile.delivery.process
                                : expanded.delivery?.process || [],
                            scope: {
                                ...currentProfile.delivery?.scope,
                                included: currentProfile.delivery?.scope?.included?.length > 0 && currentProfile.delivery.scope.included[0] !== ''
                                    ? currentProfile.delivery.scope.included
                                    : expanded.delivery?.scope?.included || [],
                                notIncluded: currentProfile.delivery?.scope?.notIncluded?.length > 0 && currentProfile.delivery.scope.notIncluded[0] !== ''
                                    ? currentProfile.delivery.scope.notIncluded
                                    : expanded.delivery?.scope?.notIncluded || [],
                            },
                        },
                        outcomes: {
                            ...currentProfile.outcomes,
                            transformation: currentProfile.outcomes?.transformation || expanded.outcomes?.transformation,
                            roiClaims: currentProfile.outcomes?.roiClaims?.length > 0 && currentProfile.outcomes.roiClaims[0] !== ''
                                ? currentProfile.outcomes.roiClaims
                                : expanded.outcomes?.roiClaims || [],
                        },
                        trust: {
                            ...currentProfile.trust,
                            projectsCompleted: currentProfile.trust?.projectsCompleted || expanded.trust?.projectsCompleted,
                        },
                    });
                }
            })
            .catch(err => console.error('Profile expansion error:', err));
    };

    // Handle next
    const handleNext = async () => {
        // Skip validation for frontend testing
        nextStep();
    };

    const handleAddMore = () => {
        setIsAddingMore(true);
        setElapsedTime(0);
        startRecording();
    };

    const canProceed = hasRecordings || allFieldsCovered;

    return (
        <div className="container max-w-none flex h-full w-full flex-col items-center gap-4 rounded-custom-corner-6 bg-neutral-100 py-12 mobile:h-full mobile:w-full mobile:rounded-none mobile:border-none mobile:p-0">
            <div className="flex w-144 grow shrink-0 basis-0 flex-col items-center gap-2 rounded-custom-corner-3 bg-white mobile:w-full mobile:h-full mobile:rounded-none">
                <motion.div
                    className="flex w-full h-full flex-col items-start justify-between rounded-custom-corner-3 bg-white px-6 pt-12 pb-8 overflow-y-auto mobile:rounded-none"
                    variants={staggerContainer}
                    initial="hidden"
                    animate="show"
                >
                    {/* Top Section: Step Indicator + Title */}
                    <div className="w-full">
                        {/* Step Indicator with Input Mode Toggle */}
                        <motion.div
                            variants={fadeUpItem}
                            className="flex items-center justify-between mb-8"
                        >
                            <div className="flex items-center gap-2 rounded-custom-corner-3 bg-neutral-50 px-3 py-2">
                                <img
                                    className="flex-none h-6 w-6"
                                    src="https://res.cloudinary.com/subframe/image/upload/v1764772935/uploads/13740/nrdftve9fgjoufik7iiv.svg"
                                    alt="Profile"
                                />
                                <span className="font-['SF_Compact_Rounded'] text-[16px] font-[300] leading-[24px] text-[#424144ff]">
                                    Setup your profile {promptIndex + 1} of 2
                                </span>
                            </div>

                            {/* Voice/Text Toggle */}
                            <div className="flex items-center bg-neutral-100 rounded-full p-1">
                                <motion.button
                                    onClick={() => setInputMode('voice')}
                                    className={`p-2 rounded-full transition-colors ${inputMode === 'voice' ? 'bg-brand-primary text-white' : 'text-neutral-400'}`}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <Microphone size={18} weight={inputMode === 'voice' ? 'fill' : 'regular'} />
                                </motion.button>
                                <motion.button
                                    onClick={() => setInputMode('text')}
                                    className={`p-2 rounded-full transition-colors ${inputMode === 'text' ? 'bg-brand-primary text-white' : 'text-neutral-400'}`}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <PencilSimple size={18} weight={inputMode === 'text' ? 'fill' : 'regular'} />
                                </motion.button>
                            </div>
                        </motion.div>

                        {/* Title & Subtitle with Typewriter Effect */}
                        <motion.div variants={fadeUpItem} className="flex flex-col items-start gap-4 pr-8">
                            <span className="whitespace-pre-wrap font-['SF_Compact_Rounded'] text-[32px] font-[500] leading-[36px] tracking-tight text-[#171717ff]">
                                <TypewriterText
                                    key={prompt.id}
                                    text={prompt.title}
                                    onComplete={() => setTitleComplete(true)}
                                    speed={35}
                                />
                            </span>
                            <AnimatePresence>
                                {titleComplete && (
                                    <motion.span
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.4, ease: "easeOut" }}
                                        className="font-['SF_Compact_Rounded'] text-[18px] font-[300] leading-[20px] text-[#8a898bff]"
                                    >
                                        {prompt.subtext}
                                    </motion.span>
                                )}
                            </AnimatePresence>

                            {/* Error Message */}
                            {error && (
                                <div className="mt-2 p-3 bg-red-50 rounded-lg border border-red-100 w-full">
                                    <p className="text-red-600 text-sm font-['SF_Compact_Rounded'] font-medium flex items-center gap-2">
                                        ⚠️ {error}
                                    </p>
                                </div>
                            )}
                        </motion.div>
                    </div>

                    {/* Middle Section: Recording Cards or Text Form */}
                    <div className="flex flex-col gap-4 w-full py-6">
                        <AnimatePresence mode="popLayout">
                            {inputMode === 'text' ? (
                                /* Text Form Mode */
                                <TextFormCard
                                    key="text-form"
                                    promptId={prompt.id}
                                    formData={textFormData}
                                    onChange={handleTextFormChange}
                                    onSubmit={handleTextFormSubmit}
                                    isProcessing={isTranscribing}
                                />
                            ) : (
                                <>
                                    {/* Completed recordings */}
                                    {recordings.map((recording, index) => (
                                        <RecordingCard
                                            key={`recording-${index}`}
                                            duration={recording.duration}
                                            isRecording={false}
                                            isPlaying={playingIndex === index}
                                            itemsDetected={recording.itemsDetected}
                                            onPlay={() => playRecording(index)}
                                            onRedo={redoRecording}
                                        />
                                    ))}

                                    {/* Empty or recording card */}
                                    {(!hasRecordings || isAddingMore) && (
                                        <EmptyRecordingCard
                                            key="empty-card"
                                            isRecording={isRecording}
                                            onStartRecording={startRecording}
                                            onStopRecording={stopRecording}
                                            elapsedTime={elapsedTime}
                                        />
                                    )}

                                    {/* Feedback Card */}
                                    {hasRecordings && !isRecording && !isAddingMore && missingPrompts.length > 0 && (
                                        <FeedbackCard
                                            key="feedback"
                                            missingPrompts={missingPrompts}
                                            onRecordMore={handleAddMore}
                                            isRecording={isRecording}
                                        />
                                    )}
                                </>
                            )}
                        </AnimatePresence>

                        {/* Transcribing indicator (voice mode only) */}
                        {isTranscribing && inputMode === 'voice' && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="text-center text-sm text-brand-primary font-['SF_Compact_Rounded']"
                            >
                                Analyzing...
                            </motion.div>
                        )}

                        {/* Sample Audio Button (voice mode only) */}
                        {inputMode === 'voice' && !hasRecordings && !isRecording && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="flex justify-center pt-4"
                            >
                                <button className="flex items-center justify-center gap-3 rounded-full border border-solid border-brand-primary px-4 py-1.5">
                                    <img
                                        className="flex-none"
                                        src="https://res.cloudinary.com/subframe/image/upload/v1764774126/uploads/13740/bdispjk1tjrggcz8bwye.svg"
                                        alt="Play"
                                    />
                                    <span className="font-['SF_Compact_Rounded'] text-[17px] font-[500] leading-[24px] text-brand-primary">
                                        Play Sample Audio
                                    </span>
                                </button>
                            </motion.div>
                        )}
                    </div>

                    {/* Bottom Navigation (voice mode only - text form has its own submit) */}
                    {inputMode === 'voice' && (
                        <div className="flex items-center justify-between w-full pt-4">
                            {/* Summary button - shows AI summary after recording */}
                            <button
                                onClick={() => setShowSummaryPanel(true)}
                                disabled={false}
                                className={`h-14 w-14 flex-none flex items-center justify-center rounded-full border border-solid ${hasSummary ? 'border-brand-primary bg-brand-50' : 'border-neutral-border bg-white opacity-50'}`}
                            >
                                <img
                                    src="https://res.cloudinary.com/subframe/image/upload/v1764781743/uploads/13740/nemqgvco7vlhxvztzrcu.svg"
                                    className="h-6 w-6"
                                    alt="View Summary"
                                />
                            </button>

                            {/* Next Button */}
                            <motion.button
                                whileTap={{ scale: 0.98 }}
                                onClick={handleNext}
                                disabled={false}
                                className={`h-14 w-14 flex-none rounded-full flex items-center justify-center transition-all ${canProceed
                                    ? 'bg-neutral-900'
                                    : 'bg-neutral-200'
                                    }`}
                            >
                                <img src="https://res.cloudinary.com/subframe/image/upload/v1764773643/uploads/13740/v03x1ceyinjg0mh5b9ph.svg" alt="Next" />
                            </motion.button>
                        </div>
                    )}
                </motion.div>
            </div>

            {/* Summary Panel Overlay */}
            <AnimatePresence>
                {showSummaryPanel && transcriptionResult && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-end justify-center bg-black/30"
                        onClick={() => setShowSummaryPanel(false)}
                    >
                        <motion.div
                            initial={{ y: "100%" }}
                            animate={{ y: 0 }}
                            exit={{ y: "100%" }}
                            transition={{ type: "spring", damping: 25, stiffness: 300 }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-lg bg-white rounded-t-3xl p-6 pb-10 max-h-[80vh] overflow-y-auto"
                        >
                            {/* Header */}
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="font-['SF_Compact_Rounded'] text-xl font-semibold text-neutral-900">
                                    What I Heard
                                </h3>
                                <button
                                    onClick={() => setShowSummaryPanel(false)}
                                    className="text-neutral-400 hover:text-neutral-600"
                                >
                                    ✕
                                </button>
                            </div>

                            {/* Transcript */}
                            {transcriptionResult.transcript && (
                                <div className="mb-6">
                                    <p className="font-['SF_Compact_Rounded'] text-base text-neutral-600 italic leading-relaxed">
                                        "{transcriptionResult.transcript}"
                                    </p>
                                </div>
                            )}

                            {/* Summary */}
                            {transcriptionResult.summary && (
                                <div className="mb-6 p-4 rounded-xl bg-brand-50">
                                    <p className="font-['SF_Compact_Rounded'] text-sm text-brand-primary font-medium mb-1">
                                        AI Summary
                                    </p>
                                    <p className="font-['SF_Compact_Rounded'] text-base text-neutral-900">
                                        {transcriptionResult.summary}
                                    </p>
                                </div>
                            )}

                            {/* Extracted Fields */}
                            {transcriptionResult.extractedFields.length > 0 && (
                                <div className="mb-6">
                                    <p className="font-['SF_Compact_Rounded'] text-sm text-neutral-500 mb-3">
                                        Extracted ({transcriptionResult.fieldsFound} of {transcriptionResult.fieldsTotal})
                                    </p>
                                    <div className="space-y-2">
                                        {transcriptionResult.extractedFields.map((field, i) => (
                                            <div key={i} className="flex items-start gap-2">
                                                <Check size={16} weight="bold" className="text-brand-primary mt-0.5 flex-shrink-0" />
                                                <div>
                                                    <span className="font-['SF_Compact_Rounded'] text-sm text-neutral-500">
                                                        {field.label}:
                                                    </span>
                                                    <span className="font-['SF_Compact_Rounded'] text-sm text-neutral-900 ml-1">
                                                        {field.value}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Confirm Button */}
                            <motion.button
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setShowSummaryPanel(false)}
                                className="w-full py-4 rounded-xl bg-brand-primary text-white font-['SF_Compact_Rounded'] text-base font-medium"
                            >
                                Looks Good ✓
                            </motion.button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
