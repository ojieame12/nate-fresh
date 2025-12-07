/**
 * Hook to detect if running in Capacitor/native environment
 */
export function useIsNative(): boolean {
    return !!(window as any).Capacitor;
}

export const isNative = !!(window as any).Capacitor;
