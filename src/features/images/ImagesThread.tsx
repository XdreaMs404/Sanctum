/**
 * Images Thread — Sanctum
 * 
 * View and regenerate from existing image generation.
 * For now, redirects to ImagesNew since we don't persist image threads.
 */

import { ImagesNew } from './ImagesNew';

export function ImagesThread() {
    // For this mock, we just show ImagesNew
    // In production, this would load the thread's generated images
    return <ImagesNew />;
}
