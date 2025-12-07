"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
    medium: () => Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}),
    heavy: () => Haptics.impact({ style: ImpactStyle.Heavy }).catch(() => {}),
};

interface VoiceNoteProps {
    onRecordingComplete?: (audioBlob: Blob, duration: number) => void;
    maxDuration?: number; // in seconds
    className?: string;
    variant?: "light" | "dark";
    compact?: boolean;
}

export function VoiceNote({
    onRecordingComplete,
    maxDuration = 60,
    className = "",
    variant = "dark",
    compact = false,
}: VoiceNoteProps) {
    const [state, setState] = useState<'idle' | 'recording' | 'recorded' | 'playing'>('idle');
    const [duration, setDuration] = useState(0);
    const [playbackProgress, setPlaybackProgress] = useState(0);
    const [waveformData, setWaveformData] = useState<number[]>(Array(24).fill(0.2));

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const audioBlobRef = useRef<Blob | null>(null);
    const timerRef = useRef<number | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const animationFrameRef = useRef<number | null>(null);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
            if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
            if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
                mediaRecorderRef.current.stop();
            }
        };
    }, []);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            // Set up audio analysis for waveform
            const audioContext = new AudioContext();
            const source = audioContext.createMediaStreamSource(stream);
            const analyser = audioContext.createAnalyser();
            analyser.fftSize = 64;
            source.connect(analyser);
            analyserRef.current = analyser;

            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    audioChunksRef.current.push(e.data);
                }
            };

            mediaRecorder.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                audioBlobRef.current = audioBlob;
                audioRef.current = new Audio(URL.createObjectURL(audioBlob));

                audioRef.current.onended = () => {
                    setState('recorded');
                    setPlaybackProgress(0);
                };

                stream.getTracks().forEach(track => track.stop());
                audioContext.close();

                if (onRecordingComplete) {
                    onRecordingComplete(audioBlob, duration);
                }
            };

            mediaRecorder.start();
            setState('recording');
            setDuration(0);
            haptic.medium();

            // Start timer
            timerRef.current = window.setInterval(() => {
                setDuration(prev => {
                    if (prev >= maxDuration) {
                        stopRecording();
                        return prev;
                    }
                    return prev + 1;
                });
            }, 1000);

            // Start waveform animation
            const updateWaveform = () => {
                if (analyserRef.current && state === 'recording') {
                    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
                    analyserRef.current.getByteFrequencyData(dataArray);

                    const normalized = Array.from(dataArray.slice(0, 24)).map(v => Math.max(0.15, v / 255));
                    setWaveformData(normalized);
                }
                animationFrameRef.current = requestAnimationFrame(updateWaveform);
            };
            updateWaveform();

        } catch (err) {
            console.error('Error accessing microphone:', err);
            // Fallback: simulate recording for demo
            simulateRecording();
        }
    };

    // Fallback simulation when microphone isn't available
    const simulateRecording = () => {
        setState('recording');
        setDuration(0);
        haptic.medium();

        timerRef.current = window.setInterval(() => {
            setDuration(prev => {
                if (prev >= maxDuration) {
                    stopRecording();
                    return prev;
                }
                return prev + 1;
            });
            // Simulate waveform
            setWaveformData(Array(24).fill(0).map(() => Math.random() * 0.7 + 0.15));
        }, 1000);
    };

    const stopRecording = () => {
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
            animationFrameRef.current = null;
        }

        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
        }

        setState('recorded');
        haptic.light();

        // Generate static waveform for playback display
        setWaveformData(Array(24).fill(0).map(() => Math.random() * 0.5 + 0.2));
    };

    const playRecording = () => {
        if (audioRef.current) {
            audioRef.current.play();
            setState('playing');
            haptic.light();

            // Update playback progress
            const updateProgress = () => {
                if (audioRef.current && state === 'playing') {
                    const progress = audioRef.current.currentTime / audioRef.current.duration;
                    setPlaybackProgress(progress);
                    if (progress < 1) {
                        requestAnimationFrame(updateProgress);
                    }
                }
            };
            updateProgress();
        } else {
            // Demo playback
            setState('playing');
            haptic.light();
            let progress = 0;
            const playbackInterval = setInterval(() => {
                progress += 0.05;
                setPlaybackProgress(progress);
                if (progress >= 1) {
                    clearInterval(playbackInterval);
                    setState('recorded');
                    setPlaybackProgress(0);
                }
            }, duration * 50);
        }
    };

    const pausePlayback = () => {
        if (audioRef.current) {
            audioRef.current.pause();
        }
        setState('recorded');
        haptic.light();
    };

    const deleteRecording = () => {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
        }
        audioBlobRef.current = null;
        setState('idle');
        setDuration(0);
        setPlaybackProgress(0);
        setWaveformData(Array(24).fill(0.2));
        haptic.medium();
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const isDark = variant === 'dark';
    const bgClass = isDark ? 'bg-white/10' : 'bg-neutral-100';
    const textClass = isDark ? 'text-white' : 'text-neutral-900';
    const subtextClass = isDark ? 'text-white/50' : 'text-neutral-500';

    if (compact && state === 'idle') {
        return (
            <motion.button
                onClick={startRecording}
                className={`flex items-center gap-2 rounded-full ${bgClass} px-4 py-2.5 ${className}`}
                whileTap={{ scale: 0.95 }}
            >
                <motion.div
                    className="w-5 h-5 rounded-full bg-error-500 flex items-center justify-center"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                >
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="white">
                        <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
                        <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
                    </svg>
                </motion.div>
                <span className={`text-[14px] ${textClass}`}>Add Voice Note</span>
            </motion.button>
        );
    }

    return (
        <div className={`rounded-2xl ${bgClass} p-4 ${className}`}>
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-full ${state === 'recording' ? 'bg-error-500' : 'bg-brand-primary/20'} flex items-center justify-center`}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill={state === 'recording' ? 'white' : '#a855f7'}>
                            <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
                            <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
                        </svg>
                    </div>
                    <span className={`text-[15px] ${textClass}`}>
                        {state === 'idle' && 'Voice Note'}
                        {state === 'recording' && 'Recording...'}
                        {state === 'recorded' && 'Voice Note Ready'}
                        {state === 'playing' && 'Playing...'}
                    </span>
                </div>
                <span className={`text-[14px] ${subtextClass}`}>
                    {formatTime(duration)}{state === 'recording' && ` / ${formatTime(maxDuration)}`}
                </span>
            </div>

            {/* Waveform */}
            <div className="flex items-center justify-center gap-[3px] h-12 mb-4">
                {waveformData.map((height, i) => {
                    const isActive = state === 'playing' ? (i / waveformData.length) <= playbackProgress : true;
                    return (
                        <motion.div
                            key={i}
                            className={`w-1.5 rounded-full ${
                                state === 'recording'
                                    ? 'bg-error-500'
                                    : isActive
                                        ? 'bg-brand-primary'
                                        : isDark ? 'bg-white/20' : 'bg-neutral-300'
                            }`}
                            animate={{
                                height: `${height * 100}%`,
                                opacity: state === 'recording' ? [0.5, 1, 0.5] : 1
                            }}
                            transition={{
                                height: { duration: 0.1 },
                                opacity: { duration: 0.5, repeat: state === 'recording' ? Infinity : 0 }
                            }}
                        />
                    );
                })}
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-3">
                <AnimatePresence mode="wait">
                    {state === 'idle' && (
                        <motion.button
                            key="record"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0 }}
                            onClick={startRecording}
                            className="flex items-center justify-center w-14 h-14 rounded-full bg-error-500 shadow-lg"
                            whileTap={{ scale: 0.9 }}
                        >
                            <motion.div
                                className="w-5 h-5 rounded-full bg-white"
                                animate={{ scale: [1, 1.2, 1] }}
                                transition={{ duration: 1.5, repeat: Infinity }}
                            />
                        </motion.button>
                    )}

                    {state === 'recording' && (
                        <motion.button
                            key="stop"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0 }}
                            onClick={stopRecording}
                            className="flex items-center justify-center w-14 h-14 rounded-full bg-error-500 shadow-lg"
                            whileTap={{ scale: 0.9 }}
                        >
                            <div className="w-5 h-5 rounded-sm bg-white" />
                        </motion.button>
                    )}

                    {(state === 'recorded' || state === 'playing') && (
                        <motion.div
                            key="playback"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="flex items-center gap-3"
                        >
                            {/* Delete */}
                            <motion.button
                                onClick={deleteRecording}
                                className={`flex items-center justify-center w-10 h-10 rounded-full ${isDark ? 'bg-white/10' : 'bg-neutral-200'}`}
                                whileTap={{ scale: 0.9 }}
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={isDark ? '#fff' : '#666'} strokeWidth="2">
                                    <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                                </svg>
                            </motion.button>

                            {/* Play/Pause */}
                            <motion.button
                                onClick={state === 'playing' ? pausePlayback : playRecording}
                                className="flex items-center justify-center w-14 h-14 rounded-full bg-brand-primary shadow-lg"
                                whileTap={{ scale: 0.9 }}
                            >
                                {state === 'playing' ? (
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                                        <rect x="6" y="4" width="4" height="16" />
                                        <rect x="14" y="4" width="4" height="16" />
                                    </svg>
                                ) : (
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                                        <path d="M8 5v14l11-7z" />
                                    </svg>
                                )}
                            </motion.button>

                            {/* Re-record */}
                            <motion.button
                                onClick={() => { deleteRecording(); setTimeout(startRecording, 100); }}
                                className={`flex items-center justify-center w-10 h-10 rounded-full ${isDark ? 'bg-white/10' : 'bg-neutral-200'}`}
                                whileTap={{ scale: 0.9 }}
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={isDark ? '#fff' : '#666'} strokeWidth="2">
                                    <path d="M1 4v6h6M23 20v-6h-6" />
                                    <path d="M20.49 9A9 9 0 005.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 013.51 15" />
                                </svg>
                            </motion.button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Helper text */}
            <p className={`text-center text-[12px] ${subtextClass} mt-3`}>
                {state === 'idle' && 'Tap to record a personal message'}
                {state === 'recording' && 'Tap to stop recording'}
                {state === 'recorded' && 'Your voice note is ready to send'}
                {state === 'playing' && 'Tap pause to stop playback'}
            </p>
        </div>
    );
}

// Compact inline version for displaying recorded notes
export function VoiceNotePlayer({
    duration,
    className = "",
    variant = "dark",
    onPlay,
    onDelete,
}: {
    duration: number;
    className?: string;
    variant?: "light" | "dark";
    onPlay?: () => void;
    onDelete?: () => void;
}) {
    const [isPlaying, setIsPlaying] = useState(false);
    const isDark = variant === 'dark';

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className={`flex items-center gap-3 rounded-xl ${isDark ? 'bg-white/10' : 'bg-neutral-100'} px-4 py-3 ${className}`}>
            <motion.button
                onClick={() => { setIsPlaying(!isPlaying); onPlay?.(); }}
                className="w-10 h-10 rounded-full bg-brand-primary flex items-center justify-center"
                whileTap={{ scale: 0.9 }}
            >
                {isPlaying ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
                        <rect x="6" y="4" width="4" height="16" />
                        <rect x="14" y="4" width="4" height="16" />
                    </svg>
                ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
                        <path d="M8 5v14l11-7z" />
                    </svg>
                )}
            </motion.button>

            {/* Waveform bars */}
            <div className="flex-1 flex items-center gap-[2px] h-8">
                {Array(20).fill(0).map((_, i) => (
                    <div
                        key={i}
                        className={`w-1 rounded-full ${isDark ? 'bg-white/30' : 'bg-neutral-400'}`}
                        style={{ height: `${Math.random() * 60 + 20}%` }}
                    />
                ))}
            </div>

            <span className={`text-[14px] ${isDark ? 'text-white/60' : 'text-neutral-500'}`}>
                {formatTime(duration)}
            </span>

            {onDelete && (
                <motion.button
                    onClick={onDelete}
                    className={`w-8 h-8 rounded-full ${isDark ? 'bg-white/10' : 'bg-neutral-200'} flex items-center justify-center`}
                    whileTap={{ scale: 0.9 }}
                >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={isDark ? '#fff' : '#666'} strokeWidth="2">
                        <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                </motion.button>
            )}
        </div>
    );
}

export default VoiceNote;
