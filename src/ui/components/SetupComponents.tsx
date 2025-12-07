"use client";

import React, { useState, useRef } from "react";
import { motion } from "framer-motion";
import {
    Microphone,
    Stop,
    Play,
    Pause,
    Trash,
    ArrowLeft,
    ArrowRight,
    Check,
    Link as LinkIcon,
    User,
    CaretDown,
    VideoCamera,
    UploadSimple,
    Image as ImageIcon,
    X
} from "@phosphor-icons/react";
import { Camera, CameraResultType, CameraSource } from "@capacitor/camera";

// iOS-style Toggle Switch
export function Toggle({
    checked,
    onChange,
    disabled = false
}: {
    checked: boolean;
    onChange: (checked: boolean) => void;
    disabled?: boolean;
}) {
    return (
        <button
            type="button"
            onClick={() => !disabled && onChange(!checked)}
            className={`relative w-[51px] h-[31px] rounded-full transition-colors duration-200 ${
                checked ? 'bg-brand-primary' : 'bg-neutral-300'
            } ${disabled ? 'opacity-50' : ''}`}
        >
            <motion.div
                className="absolute top-[2px] w-[27px] h-[27px] bg-white rounded-full shadow-md"
                animate={{ left: checked ? '22px' : '2px' }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
            />
        </button>
    );
}

// Step Progress Indicator
export function StepIndicator({
    currentStep,
    totalSteps
}: {
    currentStep: number;
    totalSteps: number;
}) {
    return (
        <div className="flex items-center gap-2">
            {Array.from({ length: totalSteps }).map((_, i) => (
                <div
                    key={i}
                    className={`h-1 rounded-full transition-all duration-300 ${
                        i < currentStep
                            ? 'bg-brand-primary w-6'
                            : i === currentStep
                            ? 'bg-brand-primary w-8'
                            : 'bg-neutral-200 w-6'
                    }`}
                />
            ))}
        </div>
    );
}

// Voice Recorder Component
export function VoiceRecorder({
    onRecordingComplete,
    label = "Record your message"
}: {
    onRecordingComplete: (audioBlob: Blob, duration: number) => void;
    label?: string;
}) {
    const [isRecording, setIsRecording] = useState(false);
    const [recordedAudio, setRecordedAudio] = useState<Blob | null>(null);
    const [duration, setDuration] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            audioChunksRef.current = [];

            mediaRecorderRef.current.ondataavailable = (e) => {
                audioChunksRef.current.push(e.data);
            };

            mediaRecorderRef.current.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                setRecordedAudio(audioBlob);
                onRecordingComplete(audioBlob, duration);
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);
            setDuration(0);

            timerRef.current = setInterval(() => {
                setDuration(d => d + 1);
            }, 1000);
        } catch (err) {
            console.error('Error accessing microphone:', err);
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            if (timerRef.current) clearInterval(timerRef.current);
        }
    };

    const playAudio = () => {
        if (recordedAudio) {
            const url = URL.createObjectURL(recordedAudio);
            audioRef.current = new Audio(url);
            audioRef.current.onended = () => setIsPlaying(false);
            audioRef.current.play();
            setIsPlaying(true);
        }
    };

    const stopAudio = () => {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
            setIsPlaying(false);
        }
    };

    const deleteRecording = () => {
        setRecordedAudio(null);
        setDuration(0);
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="flex flex-col gap-3">
            <span className="text-[14px] font-medium text-neutral-600">{label}</span>

            {!recordedAudio ? (
                <button
                    onClick={isRecording ? stopRecording : startRecording}
                    className={`flex items-center justify-center gap-3 w-full py-4 rounded-2xl transition-colors ${
                        isRecording
                            ? 'bg-red-500 text-white'
                            : 'bg-neutral-100 text-neutral-700'
                    }`}
                >
                    {isRecording ? (
                        <>
                            <Stop size={24} weight="fill" />
                            <span className="text-[16px] font-medium">Stop Recording</span>
                            <span className="text-[14px] opacity-80">{formatTime(duration)}</span>
                        </>
                    ) : (
                        <>
                            <Microphone size={24} weight="fill" />
                            <span className="text-[16px] font-medium">Tap to Record</span>
                        </>
                    )}
                </button>
            ) : (
                <div className="flex items-center gap-3 w-full p-3 rounded-2xl bg-neutral-100">
                    <button
                        onClick={isPlaying ? stopAudio : playAudio}
                        className="w-10 h-10 rounded-full bg-brand-primary flex items-center justify-center"
                    >
                        {isPlaying ? (
                            <Pause size={20} weight="fill" className="text-white" />
                        ) : (
                            <Play size={20} weight="fill" className="text-white" />
                        )}
                    </button>
                    <div className="flex-1">
                        <div className="h-1 bg-neutral-300 rounded-full">
                            <div className="h-1 bg-brand-primary rounded-full w-full" />
                        </div>
                        <span className="text-[12px] text-neutral-500 mt-1">{formatTime(duration)}</span>
                    </div>
                    <button
                        onClick={deleteRecording}
                        className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center"
                    >
                        <Trash size={20} weight="regular" className="text-red-500" />
                    </button>
                </div>
            )}
        </div>
    );
}

// Text Input with Label
export function TextInput({
    label,
    placeholder,
    value,
    onChange,
    multiline = false,
    icon
}: {
    label: string;
    placeholder: string;
    value: string;
    onChange: (value: string) => void;
    multiline?: boolean;
    icon?: React.ReactNode;
}) {
    return (
        <div className="flex flex-col gap-2">
            <span className="text-[14px] font-medium text-neutral-600">{label}</span>
            <div className="relative">
                {icon && (
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400">
                        {icon}
                    </div>
                )}
                {multiline ? (
                    <textarea
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder={placeholder}
                        rows={4}
                        className={`w-full rounded-2xl bg-neutral-100 px-4 py-3 text-[16px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 resize-none ${
                            icon ? 'pl-12' : ''
                        }`}
                    />
                ) : (
                    <input
                        type="text"
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder={placeholder}
                        className={`w-full rounded-2xl bg-neutral-100 px-4 py-3 text-[16px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 ${
                            icon ? 'pl-12' : ''
                        }`}
                    />
                )}
            </div>
        </div>
    );
}

// Select Dropdown
export function SelectInput({
    label,
    options,
    value,
    onChange,
    placeholder = "Select an option"
}: {
    label: string;
    options: { value: string; label: string }[];
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}) {
    return (
        <div className="flex flex-col gap-2">
            <span className="text-[14px] font-medium text-neutral-600">{label}</span>
            <div className="relative">
                <select
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="w-full appearance-none rounded-2xl bg-neutral-100 px-4 py-3 pr-10 text-[16px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                >
                    <option value="" disabled>{placeholder}</option>
                    {options.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                </select>
                <CaretDown size={20} className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none" />
            </div>
        </div>
    );
}

// Chip/Pill Selector
export function ChipSelector({
    label,
    options,
    value,
    onChange
}: {
    label: string;
    options: { value: string; label: string }[];
    value: string;
    onChange: (value: string) => void;
}) {
    return (
        <div className="flex flex-col gap-3">
            <span className="text-[14px] font-medium text-neutral-600">{label}</span>
            <div className="flex flex-wrap gap-2">
                {options.map(opt => (
                    <button
                        key={opt.value}
                        onClick={() => onChange(opt.value)}
                        className={`px-4 py-2 rounded-full text-[14px] font-medium transition-colors ${
                            value === opt.value
                                ? 'bg-brand-primary text-white'
                                : 'bg-neutral-100 text-neutral-700'
                        }`}
                    >
                        {opt.label}
                    </button>
                ))}
            </div>
        </div>
    );
}

// Navigation Buttons
export function SetupNavigation({
    onBack,
    onNext,
    nextLabel = "Continue",
    nextDisabled = false,
    showBack = true,
    isLastStep = false
}: {
    onBack?: () => void;
    onNext: () => void;
    nextLabel?: string;
    nextDisabled?: boolean;
    showBack?: boolean;
    isLastStep?: boolean;
}) {
    return (
        <div className="flex items-center gap-3 mt-auto pt-6">
            {showBack && onBack && (
                <button
                    onClick={onBack}
                    className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center"
                >
                    <ArrowLeft size={20} className="text-neutral-700" />
                </button>
            )}
            <button
                onClick={onNext}
                disabled={nextDisabled}
                className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-full text-[16px] font-medium transition-colors ${
                    nextDisabled
                        ? 'bg-neutral-200 text-neutral-400'
                        : isLastStep
                        ? 'bg-brand-primary text-white'
                        : 'bg-neutral-900 text-white'
                }`}
            >
                {nextLabel}
                {!isLastStep && <ArrowRight size={20} />}
                {isLastStep && <Check size={20} />}
            </button>
        </div>
    );
}

// Setup Page Layout
export function SetupLayout({
    children,
    title,
    subtitle,
    currentStep,
    totalSteps,
    onBack
}: {
    children: React.ReactNode;
    title: string;
    subtitle?: string;
    currentStep: number;
    totalSteps: number;
    onBack: () => void;
}) {
    return (
        <div className="fixed inset-0 flex flex-col bg-white">
            {/* Header */}
            <div className="flex-none px-5" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
                <div className="flex items-center justify-between py-4">
                    <button
                        onClick={onBack}
                        className="w-10 h-10 rounded-xl bg-neutral-50 flex items-center justify-center"
                    >
                        <ArrowLeft size={20} className="text-neutral-700" />
                    </button>
                    <StepIndicator currentStep={currentStep} totalSteps={totalSteps} />
                    <div className="w-10" /> {/* Spacer for centering */}
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col overflow-y-auto px-5" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
                <h1 className="text-[28px] font-medium tracking-tight text-neutral-900 mb-2">
                    {title}
                </h1>
                {subtitle && (
                    <p className="text-[16px] font-light text-neutral-400 mb-6">
                        {subtitle}
                    </p>
                )}
                {children}
            </div>
        </div>
    );
}

// Video/Photo Uploader Component
export function VideoUploader({
    onMediaSelect,
    label = "Add a video or photo",
    mediaUrl,
    mediaType
}: {
    onMediaSelect: (url: string, type: 'video' | 'photo') => void;
    label?: string;
    mediaUrl?: string;
    mediaType?: 'video' | 'photo';
}) {
    const [isLoading, setIsLoading] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleCameraCapture = async (type: 'video' | 'photo') => {
        try {
            setIsLoading(true);
            if (type === 'photo') {
                const image = await Camera.getPhoto({
                    quality: 80,
                    allowEditing: false,
                    resultType: CameraResultType.Uri,
                    source: CameraSource.Camera
                });
                if (image.webPath) {
                    onMediaSelect(image.webPath, 'photo');
                }
            } else {
                // For video, use file input since Capacitor Camera doesn't support video
                if (fileInputRef.current) {
                    fileInputRef.current.accept = 'video/*';
                    fileInputRef.current.capture = 'environment';
                    fileInputRef.current.click();
                }
            }
        } catch (err) {
            console.error('Error capturing media:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleGalleryPick = async () => {
        try {
            setIsLoading(true);
            const image = await Camera.getPhoto({
                quality: 80,
                allowEditing: false,
                resultType: CameraResultType.Uri,
                source: CameraSource.Photos
            });
            if (image.webPath) {
                onMediaSelect(image.webPath, 'photo');
            }
        } catch (err) {
            // User may have cancelled or selected video - try file input
            if (fileInputRef.current) {
                fileInputRef.current.accept = 'image/*,video/*';
                fileInputRef.current.click();
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const url = URL.createObjectURL(file);
            const type = file.type.startsWith('video') ? 'video' : 'photo';
            onMediaSelect(url, type);
        }
    };

    const clearMedia = () => {
        onMediaSelect('', 'photo');
    };

    return (
        <div className="flex flex-col gap-3">
            <span className="text-[14px] font-medium text-neutral-600">{label}</span>

            <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                onChange={handleFileInput}
                className="hidden"
            />

            {!mediaUrl ? (
                <div className="flex flex-col gap-3">
                    {/* Record/Capture Options */}
                    <div className="flex gap-3">
                        <button
                            onClick={() => handleCameraCapture('video')}
                            disabled={isLoading}
                            className="flex-1 flex flex-col items-center gap-2 py-6 rounded-2xl bg-neutral-100 transition-colors"
                        >
                            <VideoCamera size={32} className="text-neutral-700" />
                            <span className="text-[14px] font-medium text-neutral-700">Record Video</span>
                        </button>
                        <button
                            onClick={() => handleCameraCapture('photo')}
                            disabled={isLoading}
                            className="flex-1 flex flex-col items-center gap-2 py-6 rounded-2xl bg-neutral-100 transition-colors"
                        >
                            <ImageIcon size={32} className="text-neutral-700" />
                            <span className="text-[14px] font-medium text-neutral-700">Take Photo</span>
                        </button>
                    </div>

                    {/* Upload from gallery */}
                    <button
                        onClick={handleGalleryPick}
                        disabled={isLoading}
                        className="flex items-center justify-center gap-2 py-4 rounded-2xl border-2 border-dashed border-neutral-200 text-neutral-500"
                    >
                        <UploadSimple size={20} />
                        <span className="text-[14px] font-medium">Upload from Gallery</span>
                    </button>
                </div>
            ) : (
                <div className="relative rounded-2xl overflow-hidden bg-neutral-100">
                    {mediaType === 'video' ? (
                        <video
                            ref={videoRef}
                            src={mediaUrl}
                            controls
                            className="w-full aspect-video object-cover"
                        />
                    ) : (
                        <img
                            src={mediaUrl}
                            alt="Preview"
                            className="w-full aspect-video object-cover"
                        />
                    )}
                    <button
                        onClick={clearMedia}
                        className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center"
                    >
                        <X size={18} className="text-white" />
                    </button>
                </div>
            )}
        </div>
    );
}

// Enhanced Voice Recorder with Waveform
export function EnhancedVoiceRecorder({
    onRecordingComplete,
    label = "Record your pitch",
    maxDuration = 60,
    existingRecording,
    existingDuration
}: {
    onRecordingComplete: (audioBlob: Blob | null, duration: number) => void;
    label?: string;
    maxDuration?: number;
    existingRecording?: Blob | null;
    existingDuration?: number;
}) {
    const [isRecording, setIsRecording] = useState(false);
    const [recordedAudio, setRecordedAudio] = useState<Blob | null>(existingRecording || null);
    const [duration, setDuration] = useState(existingDuration || 0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [playbackProgress, setPlaybackProgress] = useState(0);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            audioChunksRef.current = [];

            mediaRecorderRef.current.ondataavailable = (e) => {
                audioChunksRef.current.push(e.data);
            };

            mediaRecorderRef.current.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                setRecordedAudio(audioBlob);
                onRecordingComplete(audioBlob, duration);
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);
            setDuration(0);

            timerRef.current = setInterval(() => {
                setDuration(d => {
                    if (d >= maxDuration - 1) {
                        stopRecording();
                        return maxDuration;
                    }
                    return d + 1;
                });
            }, 1000);
        } catch (err) {
            console.error('Error accessing microphone:', err);
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            if (timerRef.current) clearInterval(timerRef.current);
        }
    };

    const playAudio = () => {
        if (recordedAudio) {
            const url = URL.createObjectURL(recordedAudio);
            audioRef.current = new Audio(url);
            audioRef.current.onended = () => {
                setIsPlaying(false);
                setPlaybackProgress(0);
            };
            audioRef.current.ontimeupdate = () => {
                if (audioRef.current) {
                    setPlaybackProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
                }
            };
            audioRef.current.play();
            setIsPlaying(true);
        }
    };

    const stopAudio = () => {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
            setIsPlaying(false);
            setPlaybackProgress(0);
        }
    };

    const deleteRecording = () => {
        setRecordedAudio(null);
        setDuration(0);
        setPlaybackProgress(0);
        onRecordingComplete(null, 0);
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    // Generate fake waveform bars
    const waveformBars = Array.from({ length: 40 }, () => Math.random() * 100);

    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
                <span className="text-[14px] font-medium text-neutral-600">{label}</span>
                <span className="text-[12px] text-neutral-400">Max {maxDuration}s</span>
            </div>

            {!recordedAudio ? (
                <div className="flex flex-col items-center gap-6 py-8">
                    {/* Big Record Button */}
                    <motion.button
                        onClick={isRecording ? stopRecording : startRecording}
                        className={`w-28 h-28 rounded-full flex items-center justify-center transition-colors ${
                            isRecording ? 'bg-red-500' : 'bg-brand-primary'
                        }`}
                        animate={isRecording ? { scale: [1, 1.05, 1] } : {}}
                        transition={{ repeat: Infinity, duration: 1 }}
                    >
                        {isRecording ? (
                            <Stop size={44} weight="fill" className="text-white" />
                        ) : (
                            <Microphone size={44} weight="fill" className="text-white" />
                        )}
                    </motion.button>

                    {isRecording ? (
                        <div className="flex flex-col items-center gap-2">
                            {/* Waveform animation */}
                            <div className="flex items-center justify-center gap-0.5 h-12">
                                {Array.from({ length: 20 }).map((_, i) => (
                                    <motion.div
                                        key={i}
                                        className="w-1 bg-red-500 rounded-full"
                                        animate={{ height: [8, 20 + Math.random() * 20, 8] }}
                                        transition={{ repeat: Infinity, duration: 0.5 + Math.random() * 0.3, delay: i * 0.05 }}
                                    />
                                ))}
                            </div>
                            <span className="text-[28px] font-semibold text-neutral-900">{formatTime(duration)}</span>
                            <span className="text-[14px] text-red-500">Recording... Tap to stop</span>
                        </div>
                    ) : (
                        <span className="text-[15px] text-neutral-500">Tap to start recording</span>
                    )}
                </div>
            ) : (
                <div className="flex flex-col gap-4 p-4 rounded-2xl bg-neutral-100">
                    {/* Waveform display */}
                    <div className="flex items-center justify-center gap-0.5 h-12">
                        {waveformBars.map((height, i) => (
                            <div
                                key={i}
                                className={`w-1 rounded-full transition-colors ${
                                    (i / waveformBars.length) * 100 <= playbackProgress
                                        ? 'bg-brand-primary'
                                        : 'bg-neutral-300'
                                }`}
                                style={{ height: `${Math.max(8, height * 0.4)}px` }}
                            />
                        ))}
                    </div>

                    {/* Playback controls */}
                    <div className="flex items-center gap-4">
                        <button
                            onClick={isPlaying ? stopAudio : playAudio}
                            className="w-12 h-12 rounded-full bg-brand-primary flex items-center justify-center"
                        >
                            {isPlaying ? (
                                <Pause size={24} weight="fill" className="text-white" />
                            ) : (
                                <Play size={24} weight="fill" className="text-white ml-0.5" />
                            )}
                        </button>
                        <div className="flex-1">
                            <span className="text-[16px] font-medium text-neutral-900">Voice Recording</span>
                            <span className="text-[13px] text-neutral-500 block">{formatTime(duration)}</span>
                        </div>
                        <button
                            onClick={deleteRecording}
                            className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center"
                        >
                            <Trash size={20} className="text-red-500" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

// Media Picker (Voice OR Video)
export function MediaPicker({
    onVoiceRecording,
    onMediaSelect,
    voiceRecording,
    voiceDuration,
    mediaUrl,
    mediaType,
    label = "Add your pitch"
}: {
    onVoiceRecording: (blob: Blob | null, duration: number) => void;
    onMediaSelect: (url: string, type: 'video' | 'photo') => void;
    voiceRecording?: Blob | null;
    voiceDuration?: number;
    mediaUrl?: string;
    mediaType?: 'video' | 'photo';
    label?: string;
}) {
    const [activeTab, setActiveTab] = useState<'voice' | 'video'>('voice');

    const hasVoice = voiceRecording !== null && voiceRecording !== undefined;
    const hasMedia = mediaUrl !== undefined && mediaUrl !== '';

    return (
        <div className="flex flex-col gap-4">
            <span className="text-[14px] font-medium text-neutral-600">{label}</span>

            {/* Tab Selector */}
            <div className="flex bg-neutral-100 rounded-xl p-1">
                <button
                    onClick={() => setActiveTab('voice')}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-[14px] font-medium transition-colors ${
                        activeTab === 'voice'
                            ? 'bg-white text-neutral-900 shadow-sm'
                            : 'text-neutral-500'
                    }`}
                >
                    <Microphone size={18} weight={activeTab === 'voice' ? 'fill' : 'regular'} />
                    Voice
                    {hasVoice && <Check size={14} weight="bold" className="text-success-600" />}
                </button>
                <button
                    onClick={() => setActiveTab('video')}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-[14px] font-medium transition-colors ${
                        activeTab === 'video'
                            ? 'bg-white text-neutral-900 shadow-sm'
                            : 'text-neutral-500'
                    }`}
                >
                    <VideoCamera size={18} weight={activeTab === 'video' ? 'fill' : 'regular'} />
                    Video
                    {hasMedia && <Check size={14} weight="bold" className="text-success-600" />}
                </button>
            </div>

            {/* Content */}
            {activeTab === 'voice' ? (
                <EnhancedVoiceRecorder
                    onRecordingComplete={onVoiceRecording}
                    label=""
                    existingRecording={voiceRecording}
                    existingDuration={voiceDuration}
                />
            ) : (
                <VideoUploader
                    onMediaSelect={onMediaSelect}
                    label=""
                    mediaUrl={mediaUrl}
                    mediaType={mediaType}
                />
            )}
        </div>
    );
}
