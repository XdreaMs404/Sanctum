/**
 * Persistence Layer — Sanctum
 * 
 * Handles localStorage persistence.
 * CRITICAL: Ghost threads (ghost=true) are NEVER persisted.
 */

import type { AppState, Thread } from './types';

const STORAGE_KEY = 'sanctum_state';

/**
 * Persisted subset of state (excludes ghost threads, streaming state, etc.)
 */
interface PersistedState {
    authStatus: AppState['authStatus'];
    user: AppState['user'];
    subscription: AppState['subscription'];
    threads: Thread[]; // Only non-ghost threads
    totalFreeMessagesSent: number; // Persistent counter for Free plan limit
    settings: AppState['settings'];
}

/**
 * Filter out ghost threads before persistence
 */
function filterGhostThreads(threads: Thread[]): Thread[] {
    return threads.filter(t => !t.ghost);
}

/**
 * Save state to localStorage (ghost threads excluded)
 */
export function saveState(state: AppState): void {
    try {
        const toPersist: PersistedState = {
            authStatus: state.authStatus,
            user: state.user,
            subscription: state.subscription,
            threads: filterGhostThreads(state.threads),
            totalFreeMessagesSent: state.totalFreeMessagesSent,
            settings: state.settings,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(toPersist));
    } catch (e) {
        console.warn('[Sanctum] Failed to save state:', e);
    }
}

/**
 * Load state from localStorage
 */
export function loadState(): Partial<PersistedState> | null {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        return JSON.parse(raw) as PersistedState;
    } catch (e) {
        console.warn('[Sanctum] Failed to load state:', e);
        return null;
    }
}

/**
 * Clear all persisted state
 */
export function clearState(): void {
    localStorage.removeItem(STORAGE_KEY);
}
