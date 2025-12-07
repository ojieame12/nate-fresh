// API configuration for Capacitor and web environments

const isCapacitor = !!(window as any).Capacitor;

// In Capacitor, we need the full URL. In web, relative paths work.
const PRODUCTION_API_URL = 'https://natepay.vercel.app';

export function getApiUrl(path: string): string {
    if (isCapacitor) {
        // Allow env var override for local dev, otherwise use production
        const baseUrl = import.meta.env.VITE_API_URL || PRODUCTION_API_URL;
        return `${baseUrl}${path}`;
    }
    return path;
}
