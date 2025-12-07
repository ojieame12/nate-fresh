/**
 * Stripe Connect Integration Service
 * 
 * This module handles Stripe Express account creation and onboarding.
 * 
 * IMPORTANT: This uses Stripe's OAuth/hosted onboarding flow which redirects
 * users to Stripe's hosted page. For production, you'll want to:
 * 1. Create a backend API (Vercel Functions, Netlify Functions, etc.)
 * 2. Use @stripe/stripe-js for frontend + stripe package for backend
 * 3. Handle webhooks for account.updated events
 */

import { loadStripe, Stripe } from '@stripe/stripe-js';

// Types
export interface StripeAccountStatus {
    accountId: string | null;
    isOnboarded: boolean;
    chargesEnabled: boolean;
    payoutsEnabled: boolean;
    detailsSubmitted: boolean;
}

// Singleton Stripe instance
let stripePromise: Promise<Stripe | null>;

export const getStripe = () => {
    if (!stripePromise) {
        const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
        if (!publishableKey) {
            console.warn('VITE_STRIPE_PUBLISHABLE_KEY not set');
            return Promise.resolve(null);
        }
        stripePromise = loadStripe(publishableKey);
    }
    return stripePromise;
};

/**
 * Get the OAuth URL to start Stripe Connect onboarding
 * 
 * This uses Stripe's Standard/Express OAuth flow which:
 * 1. Redirects user to Stripe
 * 2. User creates/connects their Stripe account
 * 3. Stripe redirects back to your return_url with an authorization code
 * 
 * For Express accounts, we use a simpler Account Links approach
 */
export const getStripeConnectUrl = async (
    userId: string,
    userEmail: string,
    returnUrl?: string
): Promise<string> => {
    const appUrl = import.meta.env.VITE_APP_URL || window.location.origin;
    const refreshUrl = `${appUrl}/onboarding?stripe_refresh=true`;
    const finalReturnUrl = returnUrl || `${appUrl}/onboarding?stripe_success=true`;

    // In a real implementation, this would call your backend:
    // const response = await fetch('/api/stripe/create-account', {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify({ userId, userEmail, returnUrl, refreshUrl })
    // });
    // const { url } = await response.json();
    // return url;

    // For now, simulate the flow - replace with real backend call
    console.log('🔄 Stripe Connect: Creating account for', userEmail);

    // This URL format is for demonstration
    // Real implementation needs server-side account creation
    throw new Error('Backend API required for Stripe Connect. See /api/stripe/create-account');
};

/**
 * Check if Stripe Connect is configured
 */
export const isStripeConfigured = (): boolean => {
    return !!import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
};

/**
 * Mock function to simulate account status check
 * Replace with real API call in production
 */
export const getAccountStatus = async (accountId: string): Promise<StripeAccountStatus> => {
    // In production, call your backend:
    // const response = await fetch(`/api/stripe/account-status?accountId=${accountId}`);
    // return response.json();

    // Mock response for development
    return {
        accountId,
        isOnboarded: false,
        chargesEnabled: false,
        payoutsEnabled: false,
        detailsSubmitted: false,
    };
};

/**
 * Calculate application fee for a payment
 * @param amountCents - Total payment amount in cents
 * @param feePercent - Platform fee percentage (default from env or 5%)
 * @returns Fee amount in cents
 */
export const calculateApplicationFee = (
    amountCents: number,
    feePercent: number = Number(import.meta.env.PLATFORM_FEE_PERCENT) || 5
): number => {
    return Math.round(amountCents * (feePercent / 100));
};

/**
 * Format amount for display
 */
export const formatCurrency = (
    amountCents: number,
    currency: string = 'USD'
): string => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
    }).format(amountCents / 100);
};
