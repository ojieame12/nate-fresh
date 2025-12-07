import React, { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useOnboardingStore } from "./store";
import { staggerContainer, fadeUpItem, scaleIn } from "./OnboardingLayout";
import getStroke from "perfect-freehand";
import { PencilLine, Keyboard, ArrowClockwise, CheckCircle, Spinner } from "@phosphor-icons/react";
import { getApiUrl } from "../../lib/api";

// --- Signature Font Options ---
const SIGNATURE_FONTS = [
    { name: "Elegant", family: "'Dancing Script', cursive", url: "https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&display=swap" },
    { name: "Classic", family: "'Great Vibes', cursive", url: "https://fonts.googleapis.com/css2?family=Great+Vibes&display=swap" },
    { name: "Natural", family: "'Caveat', cursive", url: "https://fonts.googleapis.com/css2?family=Caveat:wght@600&display=swap" },
    { name: "Flowing", family: "'Sacramento', cursive", url: "https://fonts.googleapis.com/css2?family=Sacramento&display=swap" },
];

// --- Helper: Convert stroke points to SVG path ---
function getSvgPathFromStroke(stroke: number[][]) {
    if (!stroke.length) return "";
    const d = stroke.reduce(
        (acc, [x0, y0], i, arr) => {
            const [x1, y1] = arr[(i + 1) % arr.length];
            acc.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
            return acc;
        },
        ["M", ...stroke[0], "Q"]
    );
    d.push("Z");
    return d.join(" ");
}

// --- Stroke Options for perfect-freehand ---
const strokeOptions = {
    size: 4,
    thinning: 0.5,
    smoothing: 0.5,
    streamline: 0.5,
    easing: (t: number) => t,
    start: { taper: 0, cap: true },
    end: { taper: 0, cap: true },
};

function SignatureStep() {
    const { profile, nextStep, prevStep, currentStep, updateProfile } = useOnboardingStore();

    // Mode: "draw" or "type"
    const [mode, setMode] = useState<"draw" | "type">("draw");

    // Drawing state
    const [strokes, setStrokes] = useState<number[][][]>([]);
    const [currentStroke, setCurrentStroke] = useState<number[][]>([]);
    const [isDrawing, setIsDrawing] = useState(false);

    // Type signature state
    const [typedName, setTypedName] = useState(profile.identity.name || "");
    const [selectedFont, setSelectedFont] = useState(0);

    // Consent state
    const [consentGiven, setConsentGiven] = useState(false);

    // Upload state
    const [isUploading, setIsUploading] = useState(false);

    // Canvas ref
    const canvasRef = useRef<SVGSVGElement>(null);

    // Load Google Fonts
    useEffect(() => {
        SIGNATURE_FONTS.forEach(font => {
            const existing = document.querySelector(`link[href="${font.url}"]`);
            if (!existing) {
                const link = document.createElement("link");
                link.href = font.url;
                link.rel = "stylesheet";
                document.head.appendChild(link);
            }
        });
    }, []);

    // --- Drawing handlers ---
    const handlePointerDown = useCallback((e: React.PointerEvent) => {
        if (mode !== "draw") return;
        e.preventDefault();
        setIsDrawing(true);
        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect) return;
        const point = [e.clientX - rect.left, e.clientY - rect.top, e.pressure];
        setCurrentStroke([point]);
    }, [mode]);

    const handlePointerMove = useCallback((e: React.PointerEvent) => {
        if (!isDrawing || mode !== "draw") return;
        e.preventDefault();
        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect) return;
        const point = [e.clientX - rect.left, e.clientY - rect.top, e.pressure];
        setCurrentStroke(prev => [...prev, point]);
    }, [isDrawing, mode]);

    const handlePointerUp = useCallback(() => {
        if (!isDrawing) return;
        setIsDrawing(false);
        if (currentStroke.length > 0) {
            setStrokes(prev => [...prev, currentStroke]);
        }
        setCurrentStroke([]);
    }, [isDrawing, currentStroke]);

    // --- Clear signature ---
    const handleClear = () => {
        setStrokes([]);
        setCurrentStroke([]);
        setTypedName(profile.identity.name || "");
        setConsentGiven(false);
    };

    // --- Check if signature exists ---
    const hasSignature = mode === "draw"
        ? strokes.length > 0
        : typedName.trim().length > 0;

    // --- Can continue? ---
    const canContinue = hasSignature && consentGiven && !isUploading;

    // --- Export signature as base64 PNG ---
    const exportSignature = async (): Promise<string> => {
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d')!;
            canvas.width = 800;
            canvas.height = 300;

            // White background
            ctx.fillStyle = 'white';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            if (mode === 'draw' && canvasRef.current) {
                // Convert SVG to canvas using encodeURIComponent for Unicode safety
                const svgData = new XMLSerializer().serializeToString(canvasRef.current);
                const img = new Image();
                img.onload = () => {
                    ctx.drawImage(img, 0, 0, 800, 300);
                    resolve(canvas.toDataURL('image/png').split(',')[1]);
                };
                img.onerror = (err) => {
                    console.error('SVG to Image conversion failed:', err);
                    // Fallback: return empty white canvas
                    resolve(canvas.toDataURL('image/png').split(',')[1]);
                };
                // Use encodeURIComponent instead of btoa to handle Unicode characters
                img.src = 'data:image/svg+xml,' + encodeURIComponent(svgData);
            } else {
                // Type mode - render text
                ctx.fillStyle = '#171717';
                ctx.font = `48px ${SIGNATURE_FONTS[selectedFont].family}`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(typedName, 400, 150);
                resolve(canvas.toDataURL('image/png').split(',')[1]);
            }
        });
    };

    // --- Handle continue ---
    const handleContinue = async () => {
        // Skip validation for frontend testing
        nextStep();
    };

    // --- Render all strokes as SVG paths ---
    const allStrokes = [...strokes];
    if (currentStroke.length > 0) {
        allStrokes.push(currentStroke);
    }

    return (
        // SAME CONTAINER STRUCTURE AS VoicePromptStep
        <div className="container max-w-none flex h-full w-full flex-col items-center gap-4 rounded-custom-corner-6 bg-neutral-100 py-12 mobile:h-full mobile:w-full mobile:rounded-none mobile:border-none mobile:p-0">
            <div className="flex w-144 grow shrink-0 basis-0 flex-col items-center gap-2 rounded-custom-corner-3 bg-white mobile:w-full mobile:h-full mobile:rounded-none">
                <motion.div
                    className="flex w-full h-full grow flex-col items-start justify-between px-10 pt-10 pb-11 mobile:px-6 mobile:pt-6 mobile:pb-6 overflow-y-auto mobile:rounded-none"
                    variants={staggerContainer}
                    initial="hidden"
                    animate="show"
                >

                    {/* Top Section: Header Badge (Same as VoicePromptStep) */}
                    <motion.div variants={fadeUpItem} className="flex w-full flex-col items-start gap-6">
                        <div className="flex items-start gap-2 rounded-custom-corner-3 bg-neutral-50 px-3 py-2 mobile:items-center mobile:justify-start">
                            <img
                                className="flex-none mobile:h-6 mobile:w-6 mobile:flex-none"
                                src="https://res.cloudinary.com/subframe/image/upload/v1764772935/uploads/13740/nrdftve9fgjoufik7iiv.svg"
                            />
                            <span className="font-['SF_Compact_Rounded'] text-[16px] font-[300] leading-[24px] text-[#424144ff]">
                                Step 5 of 6
                            </span>
                        </div>
                    </motion.div>

                    {/* Main Content (Anchored Top like VoicePromptStep) */}
                    <div className="flex w-full grow flex-col items-start justify-start pt-8 gap-8">

                        {/* Prompt Text (Same styling as VoicePromptStep) */}
                        <motion.div variants={fadeUpItem} className="flex flex-col items-start gap-4 pr-12 mobile:pr-0">
                            <span className="whitespace-pre-wrap font-['SF_Compact_Rounded'] text-[33px] font-[500] leading-[36px] tracking-tight text-[#171717ff] mobile:text-[32px]">
                                Create your signature.
                            </span>
                            <span className="font-['SF_Compact_Rounded'] text-[18px] font-[300] leading-[26px] text-[#8a898bff]">
                                This will appear on every quote and contract you send.
                            </span>
                        </motion.div>

                        {/* Mode Toggle */}
                        <motion.div variants={fadeUpItem} className="flex p-1 bg-neutral-100 rounded-xl w-full max-w-xs">
                            <motion.button
                                onClick={() => setMode("draw")}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${mode === "draw"
                                    ? "bg-white text-brand-primary shadow-sm"
                                    : "text-neutral-500 hover:text-neutral-700"
                                    }`}
                            >
                                <PencilLine size={18} weight="fill" />
                                Draw
                            </motion.button>
                            <motion.button
                                onClick={() => setMode("type")}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${mode === "type"
                                    ? "bg-white text-brand-primary shadow-sm"
                                    : "text-neutral-500 hover:text-neutral-700"
                                    }`}
                            >
                                <Keyboard size={18} weight="fill" />
                                Type
                            </motion.button>
                        </motion.div>

                        {/* Signature Area */}
                        <AnimatePresence mode="wait">
                            {mode === "draw" ? (
                                <motion.div
                                    key="draw"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="w-full"
                                >
                                    {/* Canvas Container */}
                                    <div className="relative w-full bg-white rounded-2xl border-2 border-dashed border-neutral-200 overflow-hidden touch-none">
                                        <svg
                                            ref={canvasRef}
                                            viewBox="0 0 400 150"
                                            className="w-full h-[150px] cursor-crosshair"
                                            onPointerDown={handlePointerDown}
                                            onPointerMove={handlePointerMove}
                                            onPointerUp={handlePointerUp}
                                            onPointerLeave={handlePointerUp}
                                            style={{ touchAction: "none" }}
                                        >
                                            {/* Signature line */}
                                            <line x1="30" y1="120" x2="370" y2="120" stroke="#E5E5E5" strokeWidth="1" />

                                            {/* Hint text (only when empty) */}
                                            {strokes.length === 0 && currentStroke.length === 0 && (
                                                <text x="200" y="80" textAnchor="middle" fill="#A3A3A3" fontSize="14" fontFamily="system-ui">
                                                    Sign with your finger
                                                </text>
                                            )}

                                            {/* Render strokes */}
                                            {allStrokes.map((stroke, i) => {
                                                const pathData = getSvgPathFromStroke(getStroke(stroke, strokeOptions));
                                                return <path key={i} d={pathData} fill="#171717" />;
                                            })}
                                        </svg>
                                    </div>

                                    {/* Clear button */}
                                    {strokes.length > 0 && (
                                        <motion.button
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            onClick={handleClear}
                                            className="flex items-center justify-center gap-2 mx-auto mt-4 px-4 py-2 text-neutral-500 hover:text-neutral-700 transition-colors text-sm font-medium"
                                        >
                                            <ArrowClockwise size={16} />
                                            Clear
                                        </motion.button>
                                    )}
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="type"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="w-full flex flex-col gap-4"
                                >
                                    {/* Name Input */}
                                    <input
                                        type="text"
                                        value={typedName}
                                        onChange={(e) => setTypedName(e.target.value)}
                                        placeholder="Your name"
                                        className="w-full px-4 py-3 rounded-xl border border-neutral-200 text-center text-lg focus:outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-100 transition-all"
                                    />

                                    {/* Signature Preview */}
                                    <div className="w-full bg-white rounded-2xl border-2 border-dashed border-neutral-200 p-6 min-h-[100px] flex items-center justify-center">
                                        {typedName.trim() ? (
                                            <span style={{ fontFamily: SIGNATURE_FONTS[selectedFont].family }} className="text-[36px] text-[#171717]">
                                                {typedName}
                                            </span>
                                        ) : (
                                            <span className="text-neutral-400 text-sm">Preview</span>
                                        )}
                                    </div>

                                    {/* Font Selector */}
                                    <div className="flex flex-col gap-2">
                                        <span className="text-xs text-neutral-400 font-medium uppercase tracking-wide">Style</span>
                                        <div className="grid grid-cols-4 gap-2">
                                            {SIGNATURE_FONTS.map((font, i) => (
                                                <button
                                                    key={font.name}
                                                    onClick={() => setSelectedFont(i)}
                                                    className={`py-3 rounded-lg text-sm transition-all ${selectedFont === i
                                                        ? "bg-brand-50 border-2 border-brand-primary text-brand-primary"
                                                        : "bg-neutral-50 border border-neutral-200 text-neutral-600 hover:bg-neutral-100"
                                                        }`}
                                                >
                                                    <span style={{ fontFamily: font.family }} className="text-lg">Aa</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Bottom Section: Consent + Actions */}
                    <div className="flex flex-col items-center gap-4 w-full pt-4 mt-auto flex-shrink-0">

                        {/* Consent Checkbox */}
                        <AnimatePresence>
                            {hasSignature && (
                                <motion.label
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="flex items-start gap-3 p-4 bg-neutral-50 rounded-xl w-full cursor-pointer hover:bg-neutral-100 transition-colors"
                                >
                                    <div className="relative mt-0.5">
                                        <input
                                            type="checkbox"
                                            checked={consentGiven}
                                            onChange={(e) => setConsentGiven(e.target.checked)}
                                            className="sr-only peer"
                                        />
                                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${consentGiven
                                            ? "bg-brand-primary border-brand-primary"
                                            : "border-neutral-300 bg-white"
                                            }`}>
                                            {consentGiven && <CheckCircle size={14} weight="fill" className="text-white" />}
                                        </div>
                                    </div>
                                    <span className="text-sm text-neutral-600 leading-relaxed">
                                        Use this signature on quotes and contracts I send
                                    </span>
                                </motion.label>
                            )}
                        </AnimatePresence>

                        {/* Action Buttons (Same styling as VoicePromptStep) */}
                        <div className="flex flex-col w-full gap-3 mt-auto">
                            <div className="flex w-full gap-3">
                                <button
                                    onClick={prevStep}
                                    className="flex-1 py-4 rounded-2xl font-semibold text-[17px] bg-neutral-100 text-neutral-600 hover:bg-neutral-200 transition-all"
                                >
                                    Back
                                </button>
                                <button
                                    onClick={handleContinue}
                                    disabled={false}
                                    className={`flex-1 py-4 rounded-2xl font-semibold text-[17px] transition-all ${canContinue
                                        ? "bg-brand-primary text-white hover:bg-brand-600 shadow-lg shadow-brand-primary/25"
                                        : "bg-neutral-100 text-neutral-400 cursor-not-allowed"
                                        }`}
                                >
                                    Continue
                                </button>
                            </div>
                            {/* Skip option */}
                            <button
                                onClick={nextStep}
                                className="w-full py-2 text-center text-neutral-400 hover:text-neutral-600 font-['SF_Compact_Rounded'] text-[15px] transition-colors"
                            >
                                Skip for now
                            </button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}

export default SignatureStep;
