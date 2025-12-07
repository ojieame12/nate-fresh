import { useEffect } from 'react';

/**
 * Hook to handle iOS keyboard visibility
 * Updates CSS variable --keyboard-offset when keyboard appears/disappears
 */
export function useKeyboardAware() {
    useEffect(() => {
        const handleResize = () => {
            if (window.visualViewport) {
                const keyboardOffset = window.innerHeight - window.visualViewport.height;
                document.documentElement.style.setProperty(
                    '--keyboard-offset',
                    `${Math.max(0, keyboardOffset)}px`
                );
            }
        };

        // Listen to visual viewport changes (keyboard show/hide)
        window.visualViewport?.addEventListener('resize', handleResize);
        window.visualViewport?.addEventListener('scroll', handleResize);

        // Initial check
        handleResize();

        return () => {
            window.visualViewport?.removeEventListener('resize', handleResize);
            window.visualViewport?.removeEventListener('scroll', handleResize);
        };
    }, []);
}

export default useKeyboardAware;
