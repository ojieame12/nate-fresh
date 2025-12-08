// Centralized haptic feedback utility
// Provides light, medium, and heavy haptic feedback for iOS/Android
import { Haptics, ImpactStyle } from '@capacitor/haptics';

/**
 * Haptic feedback utility object
 * Usage: import { haptic } from '@/hooks/useHaptic';
 *        haptic.light();  // for light taps
 *        haptic.medium(); // for button presses
 *        haptic.heavy();  // for significant actions
 */
export const haptic = {
    light: () => Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}),
    medium: () => Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}),
    heavy: () => Haptics.impact({ style: ImpactStyle.Heavy }).catch(() => {}),
};

/**
 * React hook that returns the haptic object (for consistency with React patterns)
 * Usage: const haptic = useHaptic();
 */
export function useHaptic() {
    return haptic;
}

export default haptic;
