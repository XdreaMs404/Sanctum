/**
 * Selectors — Sanctum
 * 
 * Derived state selectors for common queries.
 */

import type { AppState, Thread, ThreadMode } from './types';

// ============== Auth Selectors ==============

export function isLoggedIn(state: AppState): boolean {
    return state.authStatus === 'authenticated' && state.user !== null;
}

export function hasSubscription(state: AppState): boolean {
    return state.subscription.plan !== 'none';
}

export function isPro(state: AppState): boolean {
    return state.subscription.plan === 'pro';
}

export function isFreeUser(state: AppState): boolean {
    return state.subscription.plan === 'free';
}

export function canUseCode(state: AppState): boolean {
    return ['plus', 'pro'].includes(state.subscription.plan);
}

export function canUseImages(state: AppState): boolean {
    return state.subscription.plan === 'pro';
}

// Free tier: 3 messages limit
const FREE_MESSAGE_LIMIT = 3;

export function getFreeMessagesRemaining(state: AppState): number {
    if (state.subscription.plan !== 'free') return Infinity;
    // Use persistent counter that doesn't reset on thread deletion
    return Math.max(0, FREE_MESSAGE_LIMIT - state.totalFreeMessagesSent);
}

// ============== Thread Selectors ==============

export function getActiveThread(state: AppState): Thread | null {
    if (!state.activeThreadId) return null;
    return state.threads.find(t => t.id === state.activeThreadId) ?? null;
}

export function getThreadsByMode(state: AppState, mode: ThreadMode): Thread[] {
    // Ghost threads are shown if they exist in memory, but not persisted
    return state.threads.filter(t => t.mode === mode);
}

export function getNonGhostThreads(state: AppState): Thread[] {
    return state.threads.filter(t => !t.ghost);
}

export function getVisibleThreadsByMode(state: AppState, mode: ThreadMode): Thread[] {
    // Only show non-ghost threads in sidebar
    return state.threads.filter(t => t.mode === mode && !t.ghost);
}

// ============== Settings Selectors ==============

export function getGhostDefault(state: AppState): boolean {
    return state.settings.ghostDefault;
}

export function getDefaultModel(state: AppState, mode: ThreadMode): string {
    return state.settings.defaultModels[mode];
}
