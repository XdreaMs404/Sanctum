/**
 * Route Guards — Sanctum
 * 
 * Determines where "/" should redirect based on auth state.
 * Per SANCTUM_CONTEXT.md:
 * - Not logged → /auth
 * - Logged, no subscription → /subscribe
 * - Logged + subscription → /chat/new
 */

import { store } from '../state/store';
import { isLoggedIn, hasSubscription } from '../state/selectors';
import { ROUTES } from './routes';

/**
 * Determine redirect path for root route "/"
 */
export function getRootRedirect(): string {
    const state = store.getState();

    if (!isLoggedIn(state)) {
        return ROUTES.AUTH;
    }

    if (!hasSubscription(state)) {
        return ROUTES.SUBSCRIBE;
    }

    return ROUTES.CHAT_NEW;
}

/**
 * Check if a route requires authentication
 */
export function requiresAuth(pathname: string): boolean {
    // Auth page doesn't require auth
    if (pathname === ROUTES.AUTH) return false;

    // All other routes require auth
    return true;
}

/**
 * Check if a route requires subscription
 */
export function requiresSubscription(pathname: string): boolean {
    // Auth and subscribe pages don't require subscription
    if (pathname === ROUTES.AUTH) return false;
    if (pathname === ROUTES.SUBSCRIBE) return false;

    // All app pages require subscription
    return true;
}

/**
 * Guard a route - returns redirect path if guard fails, null if OK
 */
export function guardRoute(pathname: string): string | null {
    const state = store.getState();

    // Root always redirects
    if (pathname === ROUTES.ROOT) {
        return getRootRedirect();
    }

    // Check auth requirement
    if (requiresAuth(pathname) && !isLoggedIn(state)) {
        return ROUTES.AUTH;
    }

    // Check subscription requirement
    if (requiresSubscription(pathname) && !hasSubscription(state)) {
        return ROUTES.SUBSCRIBE;
    }

    // If logged in with sub and trying to access auth, redirect to app
    // But allow access to /subscribe for users who want to upgrade (only redirect Pro users)
    if (isLoggedIn(state) && hasSubscription(state)) {
        if (pathname === ROUTES.AUTH) {
            return ROUTES.CHAT_NEW;
        }
        // Only redirect away from /subscribe if user is already Pro (max plan)
        if (pathname === ROUTES.SUBSCRIBE && state.subscription.plan === 'pro') {
            return ROUTES.CHAT_NEW;
        }
    }

    return null; // No redirect needed
}
