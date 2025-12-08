import { useEffect, useRef, useState } from 'react';
import { preloadAllAssets, ALL_ASSETS } from '../lib/preloadAssets';

interface PreloadState {
    isLoading: boolean;
    progress: number; // 0-100
    loaded: number;
    total: number;
    isComplete: boolean;
}

// Singleton to track if preloading has started
let hasStartedPreloading = false;
let preloadPromise: Promise<void> | null = null;

export function useAssetPreloader(): PreloadState {
    const [state, setState] = useState<PreloadState>({
        isLoading: false,
        progress: 0,
        loaded: 0,
        total: ALL_ASSETS.length,
        isComplete: false,
    });

    const hasRunRef = useRef(false);

    useEffect(() => {
        // Only run once per app lifecycle
        if (hasRunRef.current || hasStartedPreloading) {
            // If already preloading or complete, sync state
            if (preloadPromise) {
                preloadPromise.then(() => {
                    setState(prev => ({
                        ...prev,
                        isLoading: false,
                        progress: 100,
                        loaded: prev.total,
                        isComplete: true,
                    }));
                });
            }
            return;
        }

        hasRunRef.current = true;
        hasStartedPreloading = true;

        setState(prev => ({ ...prev, isLoading: true }));

        preloadPromise = preloadAllAssets((loaded, total) => {
            const progress = Math.round((loaded / total) * 100);
            setState({
                isLoading: progress < 100,
                progress,
                loaded,
                total,
                isComplete: progress >= 100,
            });
        });

        preloadPromise.then(() => {
            setState(prev => ({
                ...prev,
                isLoading: false,
                isComplete: true,
            }));
        });
    }, []);

    return state;
}

// Hook to check if critical assets are loaded (subset for faster initial load)
export function useCriticalAssetsLoaded(): boolean {
    const { progress } = useAssetPreloader();
    // Critical assets are loaded first, so 20% progress = critical done
    return progress >= 20;
}
