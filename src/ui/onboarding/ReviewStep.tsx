import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useOnboardingStore } from "./store";
import { staggerContainer, fadeUpItem } from "./OnboardingLayout";
import {
    getPaymentProvider,
    getProviderInfo,
    getAvailableProviders,
    type PaymentProvider
} from "../../lib/paymentProviders";
import {
    MapPin,
    CheckCircle,
    CaretDown,
    PencilSimple,
    Briefcase,
    CurrencyDollar,
    Users,
    Clock,
    SpinnerGap
} from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";
import { getApiUrl } from "../../lib/api";
import { Camera, CameraResultType, CameraSource } from "@capacitor/camera";
import { Browser } from "@capacitor/browser";
import { App as CapacitorApp } from "@capacitor/app";
import { CapacitorHttp } from "@capacitor/core";

// Check if running in Capacitor
const isCapacitor = !!(window as any).Capacitor;

// --- Custom Icons ---
const SmilingIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 61 61" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
        <path opacity="0.4" fillRule="evenodd" clipRule="evenodd" d="M31.7708 6.35425C18.4576 6.35425 7.625 17.1868 7.625 30.5001C7.625 43.8133 18.4576 54.6459 31.7708 54.6459C45.0866 54.6459 55.9167 43.8133 55.9167 30.5001C55.9167 17.1868 45.0866 6.35425 31.7708 6.35425Z" fill="#EEE4F0" />
        <path fillRule="evenodd" clipRule="evenodd" d="M39.9679 25.4187C38.6031 25.4187 37.4898 24.3079 37.4898 22.9405C37.4847 22.2924 37.7414 21.6646 38.2091 21.1944C38.6768 20.7217 39.2995 20.4624 39.9654 20.4624C41.3328 20.4624 42.4486 21.5731 42.4486 22.9405C42.4486 24.3079 41.3354 25.4187 39.9679 25.4187Z" fill="black" />
        <path fillRule="evenodd" clipRule="evenodd" d="M40.6066 37.4742C38.4055 40.3412 35.1852 41.9857 31.7743 41.9857C28.3659 41.9857 25.1456 40.3412 22.9445 37.4742C22.304 36.638 22.4591 35.4409 23.2928 34.8004C24.134 34.1574 25.3286 34.3175 25.9666 35.1511C27.4407 37.0701 29.5579 38.1732 31.7743 38.1732C33.9906 38.1732 36.1078 37.0701 37.5845 35.1511C38.2225 34.3175 39.4171 34.1574 40.2558 34.8004C41.0895 35.4409 41.2471 36.638 40.6066 37.4742Z" fill="black" />
        <path fillRule="evenodd" clipRule="evenodd" d="M20.9688 22.9405C20.9637 22.2924 21.2204 21.6646 21.6881 21.1944C22.1558 20.7217 22.7785 20.4624 23.4444 20.4624C24.8118 20.4624 25.9275 21.5731 25.9275 22.9405C25.9275 24.3079 24.8144 25.4187 23.4469 25.4187C22.0821 25.4187 20.9688 24.3079 20.9688 22.9405Z" fill="black" />
    </svg>
);

const CameraIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 20 18" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
        <path d="M12.35 0C13.32 0.0099889 14.11 0.509434 14.57 1.40844C14.6887 1.64567 14.8544 1.99216 15.0278 2.35767L15.2372 2.79964L15.34 3.01665L15.44 3.2364C15.48 3.30633 15.55 3.35627 15.64 3.35627C18.04 3.35627 20 5.3141 20 7.71143V13.6448C20 16.0422 18.04 18 15.64 18H4.36C1.95 18 0 16.0422 0 13.6448V7.71143C0 5.3141 1.95 3.35627 4.36 3.35627C4.44 3.35627 4.52 3.31632 4.55 3.2364L4.61 3.11654C4.89 2.52719 5.23 1.80799 5.43 1.40844C5.89 0.509434 6.67 0.0099889 7.64 0H12.35ZM10 6.40289C8.95 6.40289 7.96 6.81243 7.21 7.5616C6.47 8.31077 6.06 9.28968 6.07 10.3285C6.07 11.3774 6.48 12.3563 7.22 13.1054C7.97 13.8446 8.95 14.2542 10 14.2542C11.08 14.2542 12.06 13.8147 12.77 13.1054C13.48 12.3962 13.92 11.4173 13.93 10.3285C13.93 9.28968 13.52 8.30078 12.78 7.55161C12.04 6.81243 11.05 6.40289 10 6.40289ZM10 7.90122C10.65 7.90122 11.26 8.15094 11.72 8.61043C12.18 9.06992 12.43 9.67924 12.43 10.3285C12.42 11.667 11.34 12.7558 10 12.7558C9.35 12.7558 8.74 12.5061 8.28 12.0466C7.82 11.5871 7.57 10.9778 7.57 10.3285V10.3185C7.56 9.68923 7.81 9.07991 8.27 8.62042C8.74 8.15094 9.35 7.90122 10 7.90122ZM15.61 6.16315C15.11 6.16315 14.71 6.5727 14.71 7.07214C14.71 7.57159 15.11 7.97114 15.61 7.97114C16.11 7.97114 16.52 7.57159 16.52 7.07214C16.52 6.5727 16.11 6.16315 15.61 6.16315Z" fill="black" />
    </svg>
);

// --- Data Card Component ---
const DataCard = ({
    icon: Icon,
    label,
    value,
    subValue
}: {
    icon: any;
    label: string;
    value: string;
    subValue?: string;
}) => (
    <div className="flex items-start gap-3 p-4 bg-neutral-50 rounded-xl">
        <div className="p-2 bg-white rounded-lg shadow-sm">
            <Icon size={20} weight="fill" className="text-brand-primary" />
        </div>
        <div className="flex-1 min-w-0">
            <span className="text-xs text-neutral-400 uppercase tracking-wide">{label}</span>
            <p className="text-[15px] font-medium text-neutral-900 truncate">{value || "Not set"}</p>
            {subValue && <p className="text-xs text-neutral-500 mt-0.5">{subValue}</p>}
        </div>
    </div>
);

function ReviewStep() {
    const { profile, updateProfile } = useOnboardingStore();
    const navigate = useNavigate();

    // Avatar upload state
    const [avatarUrl, setAvatarUrl] = useState<string | null>(profile.visualIdentity?.profilePictureUrl || null);
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
    const [avatarError, setAvatarError] = useState<string | null>(null);

    // Save state
    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);

    // Payment provider state
    const userCountry = profile.identity.location.countryCode || 'US';
    const recommendedProvider = useMemo(() => getPaymentProvider(userCountry), [userCountry]);
    const availableProviders = useMemo(() => getAvailableProviders(userCountry), [userCountry]);
    const [selectedProvider, setSelectedProvider] = useState<PaymentProvider>(recommendedProvider);
    const providerInfo = useMemo(() => getProviderInfo(selectedProvider), [selectedProvider]);

    // Payment state
    const [isPaymentConnected, setIsPaymentConnected] = useState(false);
    const [isPaymentLoading, setIsPaymentLoading] = useState(false);
    const [paymentError, setPaymentError] = useState<string | null>(null);
    const [showProviderDropdown, setShowProviderDropdown] = useState(false);
    const [stripeAccountId, setStripeAccountId] = useState<string | null>(null);

    // Check URL params on mount (for redirect flow return)
    React.useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('stripe_success') === 'true' ||
            urlParams.get('paystack_success') === 'true' ||
            urlParams.get('flutterwave_success') === 'true') {
            setIsPaymentConnected(true);
            window.history.replaceState({}, '', window.location.pathname);
        }
        if (urlParams.get('stripe_refresh') === 'true' ||
            urlParams.get('paystack_refresh') === 'true' ||
            urlParams.get('flutterwave_refresh') === 'true') {
            setPaymentError('Please try connecting again');
            window.history.replaceState({}, '', window.location.pathname);
        }

        // Listen for deep links in Capacitor (natepay:// scheme)
        if (isCapacitor) {
            const handleAppUrl = (event: { url: string }) => {
                const url = new URL(event.url);
                const params = new URLSearchParams(url.search);
                if (params.get('stripe_success') === 'true') {
                    setIsPaymentConnected(true);
                    setIsPaymentLoading(false);
                }
                if (params.get('stripe_refresh') === 'true') {
                    setPaymentError('Please try connecting again');
                    setIsPaymentLoading(false);
                }
            };

            CapacitorApp.addListener('appUrlOpen', handleAppUrl);

            return () => {
                CapacitorApp.removeAllListeners();
            };
        }
    }, []);

    // Avatar upload using Capacitor Camera
    const handleAvatarClick = async () => {
        setAvatarError(null);

        try {
            // Use Capacitor Camera to pick from gallery
            const image = await Camera.getPhoto({
                quality: 80,
                allowEditing: true,
                resultType: CameraResultType.Base64,
                source: CameraSource.Prompt, // Let user choose camera or gallery
            });

            if (!image.base64String) {
                throw new Error('No image data received');
            }

            // Show local preview immediately (data URL)
            const localPreview = `data:image/${image.format || 'jpeg'};base64,${image.base64String}`;
            setAvatarUrl(localPreview);

            setIsUploadingAvatar(true);

            // Upload to API - use native HTTP in Capacitor to bypass WKWebView CORS
            const apiUrl = getApiUrl('/api/storage/upload');
            console.log('Uploading avatar to:', apiUrl);
            console.log('Base64 length:', image.base64String?.length);
            console.log('Using native HTTP:', isCapacitor);

            const requestBody = {
                fileBase64: image.base64String,
                fileName: `avatar_${profile.identity.name?.replace(/\s+/g, '_') || 'user'}.${image.format || 'jpg'}`,
                fileType: `image/${image.format || 'jpeg'}`,
                bucket: 'avatars',
            };

            let result;
            try {
                if (isCapacitor) {
                    // Use native HTTP to bypass WKWebView CORS issues
                    const response = await CapacitorHttp.post({
                        url: apiUrl,
                        headers: { 'Content-Type': 'application/json' },
                        data: requestBody,
                    });
                    console.log('Native HTTP response:', response.status);
                    if (response.status >= 400) {
                        throw new Error(`Upload failed (${response.status}): ${JSON.stringify(response.data)}`);
                    }
                    result = response.data;
                } else {
                    // Use fetch for web
                    const response = await fetch(apiUrl, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(requestBody),
                    });
                    if (!response.ok) {
                        const text = await response.text();
                        throw new Error(`Upload failed (${response.status}): ${text}`);
                    }
                    result = await response.json();
                }
            } catch (fetchError: any) {
                console.error('Upload request failed:', fetchError);
                throw new Error(`Network error: ${fetchError.message || 'Unable to connect to server'}`);
            }

            const publicUrl = result.publicUrl;
            console.log('Avatar uploaded, publicUrl:', publicUrl);

            // Update to remote URL and store
            setAvatarUrl(publicUrl);
            updateProfile({
                visualIdentity: {
                    ...profile.visualIdentity,
                    profilePictureUrl: publicUrl,
                },
            });

        } catch (error: any) {
            console.error('Avatar upload error:', error);
            // Don't show error if user cancelled
            if (!error.message?.includes('cancelled') && !error.message?.includes('canceled')) {
                setAvatarError(error.message || 'Failed to upload');
                // Revert to previous avatar on error
                setAvatarUrl(profile.visualIdentity?.profilePictureUrl || null);
            }
        } finally {
            setIsUploadingAvatar(false);
        }
    };

    // Check Stripe account status
    const checkAccountStatus = async (accountId: string): Promise<boolean> => {
        try {
            const response = await fetch(getApiUrl('/api/stripe/account-status'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ accountId }),
            });
            if (!response.ok) return false;
            const data = await response.json();
            return data.detailsSubmitted === true;
        } catch {
            return false;
        }
    };

    // Payment connection - uses in-app browser for Stripe
    const handleConnectPayment = async () => {
        setPaymentError(null);
        setIsPaymentLoading(true);

        try {
            const sanitizedName = (profile.identity.name || 'user').toLowerCase().replace(/\s+/g, '.');
            const userEmail = `${sanitizedName}@natepay.app`;

            let apiEndpoint = '/api/stripe/connect';
            const requestBody = {
                userId: sanitizedName,
                email: userEmail,
                country: userCountry,
                mode: 'link', // Force redirect link mode
            };

            switch (selectedProvider) {
                case 'paystack': apiEndpoint = '/api/paystack/connect'; break;
                case 'flutterwave': apiEndpoint = '/api/flutterwave/connect'; break;
                case 'payfast': apiEndpoint = '/api/payfast/connect'; break;
            }

            const response = await fetch(getApiUrl(apiEndpoint), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestBody),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || `Failed to create ${providerInfo.name} account`);
            }

            if (!data.url) {
                throw new Error('No redirect URL received');
            }

            // Store account ID if returned
            const currentAccountId = data.accountId;
            if (currentAccountId) {
                setStripeAccountId(currentAccountId);
            }

            // Use in-app browser for Capacitor, regular redirect for web
            if (isCapacitor) {
                // Open in-app browser (SFSafariViewController on iOS)
                await Browser.open({
                    url: data.url,
                    presentationStyle: 'popover', // Stay within app
                });

                // Listen for browser close and verify account status
                const handleBrowserClosed = async () => {
                    Browser.removeAllListeners();

                    // Give Stripe a moment to finalize
                    await new Promise(resolve => setTimeout(resolve, 1000));

                    // Verify the account was actually connected
                    if (currentAccountId && selectedProvider === 'stripe') {
                        const isConnected = await checkAccountStatus(currentAccountId);
                        if (isConnected) {
                            setIsPaymentConnected(true);
                        } else {
                            setPaymentError('Setup incomplete. Tap to continue.');
                        }
                    } else {
                        // For non-Stripe, assume success if they completed the flow
                        setIsPaymentConnected(true);
                    }
                    setIsPaymentLoading(false);
                };

                Browser.addListener('browserFinished', handleBrowserClosed);
            } else {
                window.location.href = data.url;
            }

        } catch (error: any) {
            console.error(`${providerInfo.name} Connect error:`, error);
            setPaymentError(error.message || 'Failed to connect. Please try again.');
            setIsPaymentLoading(false);
        }
    };

    const handleFinishSetup = async () => {
        // Skip validation for frontend testing
        navigate('/dashboard?new=true');
    };

    const currencySymbol = profile.identity.currency === 'ZAR' ? 'R' : '$';

    return (
        <div className="fixed inset-0 flex flex-col bg-white">
            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden overscroll-contain">
                <motion.div
                    className="flex flex-col gap-5 px-5 pt-6 pb-36"
                    variants={staggerContainer}
                    initial="hidden"
                    animate="show"
                >
                        {/* Header */}
                        <motion.div variants={fadeUpItem} className="text-center pt-4">
                            <h1 className="text-2xl font-bold text-neutral-900">Review Your Info</h1>
                            <p className="text-neutral-500 mt-1">Make sure everything looks right</p>
                        </motion.div>

                        {/* Profile Card */}
                        <motion.div
                            variants={fadeUpItem}
                            className="flex items-center gap-4 p-5 bg-white rounded-2xl shadow-sm border border-neutral-100"
                        >
                            {/* Avatar with upload */}
                            <div className="relative">
                                <button
                                    onClick={handleAvatarClick}
                                    disabled={false}
                                    className="h-16 w-16 rounded-full bg-[#EEE4F0] flex items-center justify-center overflow-hidden border-2 border-transparent hover:border-brand-primary transition-colors disabled:opacity-50"
                                >
                                    {isUploadingAvatar ? (
                                        <SpinnerGap size={24} className="text-brand-primary animate-spin" />
                                    ) : avatarUrl ? (
                                        <img
                                            src={avatarUrl}
                                            alt=""
                                            className="w-full h-full object-cover"
                                            crossOrigin="anonymous"
                                            onError={(e) => {
                                                console.error('Avatar image failed to load:', avatarUrl);
                                                // Fallback to default icon on error
                                                e.currentTarget.style.display = 'none';
                                            }}
                                        />
                                    ) : (
                                        <SmilingIcon className="w-full h-full" />
                                    )}
                                </button>
                                <button
                                    onClick={handleAvatarClick}
                                    disabled={false}
                                    className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-white shadow-md hover:bg-neutral-50 transition-colors disabled:opacity-50"
                                >
                                    <CameraIcon className="w-3 h-3" />
                                </button>
                            </div>

                            <div className="flex-1 min-w-0">
                                <h2 className="text-lg font-semibold text-neutral-900 truncate">
                                    {profile.identity.name || "Your Name"}
                                </h2>
                                <p className="text-sm text-neutral-500 truncate">
                                    {profile.service.primaryTitle || "Your Service"}
                                </p>
                                <div className="flex items-center gap-1 text-xs text-neutral-400 mt-1">
                                    <MapPin size={12} weight="fill" />
                                    <span>{profile.identity.location.city || "City"}, {profile.identity.location.countryCode || "US"}</span>
                                </div>
                                {avatarError && (
                                    <p className="text-xs text-red-500 mt-1">{avatarError}</p>
                                )}
                            </div>
                            <button className="p-2 hover:bg-neutral-100 rounded-lg transition-colors">
                                <PencilSimple size={18} className="text-neutral-400" />
                            </button>
                        </motion.div>

                        {/* Generated Logo (if available) */}
                        {profile.visualIdentity?.logo?.url && (
                            <motion.div variants={fadeUpItem} className="flex flex-col gap-3">
                                <span className="text-xs text-neutral-400 uppercase tracking-wide px-1">Your Brand</span>
                                <div className="p-5 bg-white rounded-2xl shadow-sm border border-neutral-100 flex items-center justify-center">
                                    <img
                                        src={profile.visualIdentity.logo.url}
                                        alt="Generated Logo"
                                        className="h-12 max-w-full object-contain"
                                    />
                                </div>
                            </motion.div>
                        )}

                        {/* Captured Data */}
                        <motion.div variants={fadeUpItem} className="flex flex-col gap-3">
                            <span className="text-xs text-neutral-400 uppercase tracking-wide px-1">What we captured</span>

                            <DataCard
                                icon={Briefcase}
                                label="Service"
                                value={profile.service.primaryTitle || "Not set"}
                                subValue={profile.service.category || undefined}
                            />

                            <DataCard
                                icon={CurrencyDollar}
                                label="Pricing Range"
                                value={profile.pricing?.range?.typical > 0
                                    ? `${currencySymbol}${profile.pricing.range.floor?.toLocaleString()} - ${currencySymbol}${profile.pricing.range.ceiling?.toLocaleString()}`
                                    : "Not set"
                                }
                                subValue={profile.pricing?.hourlyEquivalent > 0 ? `~${currencySymbol}${profile.pricing.hourlyEquivalent}/hr` : undefined}
                            />

                            <DataCard
                                icon={Users}
                                label="Ideal Client"
                                value={profile.idealClient?.clientType || profile.idealClient?.typicalClient || "Not set"}
                            />

                            <DataCard
                                icon={Clock}
                                label="Typical Timeline"
                                value={profile.delivery?.timeline?.typical?.value
                                    ? `${profile.delivery.timeline.typical.value} ${profile.delivery.timeline.typical.unit}`
                                    : "Not set"
                                }
                            />
                        </motion.div>

                        {/* Payment Connection */}
                        <motion.div variants={fadeUpItem} className="flex flex-col gap-3">
                            <span className="text-xs text-neutral-400 uppercase tracking-wide px-1">Get Paid</span>

                            <div className="p-4 bg-white rounded-2xl shadow-sm border border-neutral-100 relative">
                                <div className="flex items-center gap-4">
                                    <div
                                        className="h-12 w-12 rounded-xl flex items-center justify-center"
                                        style={{ backgroundColor: `${providerInfo.color}15` }}
                                    >
                                        <img src={providerInfo.logo} alt="" className="h-7 w-7 object-contain" />
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="font-semibold text-neutral-900">{providerInfo.displayName}</span>
                                            {availableProviders.length > 1 && !isPaymentConnected && (
                                                <button
                                                    onClick={() => setShowProviderDropdown(!showProviderDropdown)}
                                                    className="p-1 hover:bg-neutral-100 rounded transition-colors"
                                                >
                                                    <CaretDown size={14} className={`text-neutral-400 transition-transform ${showProviderDropdown ? 'rotate-180' : ''}`} />
                                                </button>
                                            )}
                                        </div>
                                        <span className="text-sm text-neutral-500">
                                            {isPaymentConnected ? "Connected" : paymentError || providerInfo.description}
                                        </span>
                                    </div>

                                    {isPaymentConnected ? (
                                        <CheckCircle size={28} weight="fill" className="text-green-500" />
                                    ) : (
                                        <button
                                            onClick={handleConnectPayment}
                                            disabled={false}
                                            className="px-4 py-2 rounded-full text-sm font-medium text-white transition-all"
                                            style={{ backgroundColor: paymentError ? '#ef4444' : providerInfo.color }}
                                        >
                                            {isPaymentLoading ? "..." : paymentError ? "Retry" : "Connect"}
                                        </button>
                                    )}
                                </div>

                                {/* Provider Dropdown */}
                                <AnimatePresence>
                                    {showProviderDropdown && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-lg border border-neutral-200 overflow-hidden z-20"
                                        >
                                            {availableProviders.map((provider) => {
                                                const info = getProviderInfo(provider);
                                                const isSelected = provider === selectedProvider;
                                                return (
                                                    <button
                                                        key={provider}
                                                        onClick={() => {
                                                            setSelectedProvider(provider);
                                                            setShowProviderDropdown(false);
                                                            setPaymentError(null);
                                                        }}
                                                        className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-neutral-50 transition-colors ${isSelected ? 'bg-neutral-50' : ''}`}
                                                    >
                                                        <div className="w-8 h-8 rounded-md flex items-center justify-center" style={{ backgroundColor: `${info.color}15` }}>
                                                            <img src={info.logo} alt="" className="w-5 h-5 object-contain" />
                                                        </div>
                                                        <div className="flex-1 text-left">
                                                            <div className="font-medium text-sm">{info.displayName}</div>
                                                            <div className="text-xs text-neutral-500">{info.description}</div>
                                                        </div>
                                                        {isSelected && <CheckCircle size={18} weight="fill" className="text-green-500" />}
                                                    </button>
                                                );
                                            })}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </motion.div>
                    </motion.div>
                </div>

            {/* Fixed Bottom CTA - outside scroll container */}
            <div className="flex-none px-5 pb-8 pt-4 bg-white border-t border-neutral-100" style={{ paddingBottom: 'max(2rem, env(safe-area-inset-bottom))' }}>
                {saveError && (
                    <div className="text-sm text-red-500 bg-red-50 px-4 py-2 rounded-full mb-3 text-center">
                        {saveError}
                    </div>
                )}
                <button
                    onClick={handleFinishSetup}
                    disabled={false}
                    className={`w-full py-4 rounded-2xl font-semibold text-[16px] transition-all ${
                        isSaving
                            ? 'bg-neutral-200 text-neutral-400'
                            : 'bg-neutral-900 text-white active:scale-[0.98]'
                    }`}
                >
                    {isSaving ? "Finishing..." : "Finish Setup"}
                </button>
                <p className="text-xs text-neutral-400 text-center mt-2">
                    {isPaymentConnected ? "You're ready to create quotes" : "You can connect payment later"}
                </p>
            </div>
        </div>
    );
}

export default ReviewStep;
