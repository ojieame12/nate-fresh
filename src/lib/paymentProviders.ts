/**
 * Payment Provider Utility
 * 
 * Determines the appropriate payment provider based on user's country.
 * Supports: Stripe (Global), Paystack (Nigeria/Ghana/SA/Kenya), Flutterwave (Pan-African)
 */

export type PaymentProvider = 'stripe' | 'paystack' | 'flutterwave' | 'payfast';

export interface PaymentProviderInfo {
    id: PaymentProvider;
    name: string;
    displayName: string;
    logo: string;
    description: string;
    supportedCountries: string[];
    color: string;
}

// Stripe Connect supported countries (Express accounts)
const STRIPE_COUNTRIES = [
    'US', 'GB', 'CA', 'AU', 'NZ', 'IE', 'DE', 'FR', 'ES', 'IT', 'NL', 'BE', 'AT', 'CH',
    'DK', 'FI', 'NO', 'SE', 'PT', 'LU', 'CZ', 'PL', 'RO', 'BG', 'HR', 'CY', 'EE', 'GR',
    'HU', 'LV', 'LT', 'MT', 'SK', 'SI', 'JP', 'SG', 'HK', 'MY', 'TH', 'MX', 'BR', 'AE',
    'IN', // India recently added
];

// Paystack supported countries
const PAYSTACK_COUNTRIES = ['NG', 'GH', 'ZA', 'KE'];

// Flutterwave supported countries (comprehensive African coverage)
const FLUTTERWAVE_COUNTRIES = [
    'NG', 'GH', 'KE', 'ZA', 'TZ', 'UG', 'RW', 'ZM', 'MW', 'SL', 'CI', 'CM', 'SN',
    'ET', 'EG', 'MA', 'TN', 'DZ', 'MU', 'BW', 'NA', 'MZ', 'AO', 'ZW', 'CD', 'CG',
];

// Payfast - South Africa only
const PAYFAST_COUNTRIES = ['ZA'];

export const PROVIDERS: Record<PaymentProvider, PaymentProviderInfo> = {
    stripe: {
        id: 'stripe',
        name: 'Stripe',
        displayName: 'Stripe Express',
        logo: 'https://res.cloudinary.com/subframe/image/upload/v1764740658/uploads/13740/iougcsuea1b5f91sjhal.png',
        description: 'Get paid worldwide',
        supportedCountries: STRIPE_COUNTRIES,
        color: '#635BFF',
    },
    paystack: {
        id: 'paystack',
        name: 'Paystack',
        displayName: 'Paystack',
        logo: 'https://website-v3-assets.s3.amazonaws.com/assets/img/hero/Paystack-mark-white-twitter.png',
        description: 'Get paid in Africa',
        supportedCountries: PAYSTACK_COUNTRIES,
        color: '#00C3F7',
    },
    flutterwave: {
        id: 'flutterwave',
        name: 'Flutterwave',
        displayName: 'Flutterwave',
        logo: 'https://flutterwave.com/images/logo/logo-mark.svg',
        description: 'Get paid across Africa',
        supportedCountries: FLUTTERWAVE_COUNTRIES,
        color: '#F5A623',
    },
    payfast: {
        id: 'payfast',
        name: 'Payfast',
        displayName: 'Payfast',
        logo: 'https://www.payfast.co.za/wp-content/uploads/2019/05/payfast-logo.svg',
        description: 'Get paid in South Africa',
        supportedCountries: PAYFAST_COUNTRIES,
        color: '#00457C',
    },
};

/**
 * Get the best payment provider for a given country code
 */
export function getPaymentProvider(countryCode: string): PaymentProvider {
    const code = countryCode.toUpperCase();

    // Priority order for African countries:
    // 1. Paystack (if available) - best UX, Stripe-owned
    // 2. Flutterwave (broader coverage)
    // 3. Payfast (SA only backup)

    // Check Stripe first (global coverage)
    if (STRIPE_COUNTRIES.includes(code)) {
        return 'stripe';
    }

    // For African countries, prefer Paystack if available
    if (PAYSTACK_COUNTRIES.includes(code)) {
        return 'paystack';
    }

    // Flutterwave for other African countries
    if (FLUTTERWAVE_COUNTRIES.includes(code)) {
        return 'flutterwave';
    }

    // Default to Stripe (user will be asked to use a supported country)
    return 'stripe';
}

/**
 * Get all available providers for a country (some overlap)
 */
export function getAvailableProviders(countryCode: string): PaymentProvider[] {
    const code = countryCode.toUpperCase();
    const available: PaymentProvider[] = [];

    if (STRIPE_COUNTRIES.includes(code)) available.push('stripe');
    if (PAYSTACK_COUNTRIES.includes(code)) available.push('paystack');
    if (FLUTTERWAVE_COUNTRIES.includes(code)) available.push('flutterwave');
    if (PAYFAST_COUNTRIES.includes(code)) available.push('payfast');

    // Always return at least one option
    return available.length > 0 ? available : ['stripe'];
}

/**
 * Check if a country is supported by any provider
 */
export function isCountrySupported(countryCode: string): boolean {
    const code = countryCode.toUpperCase();
    return (
        STRIPE_COUNTRIES.includes(code) ||
        PAYSTACK_COUNTRIES.includes(code) ||
        FLUTTERWAVE_COUNTRIES.includes(code) ||
        PAYFAST_COUNTRIES.includes(code)
    );
}

/**
 * Get provider info
 */
export function getProviderInfo(provider: PaymentProvider): PaymentProviderInfo {
    return PROVIDERS[provider];
}
