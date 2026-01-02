/**
 * Global Store — Sanctum
 * 
 * Simple pub/sub store with reducer pattern.
 * No external dependencies (no Redux, no Zustand).
 */

import type { AppState, Action, Message, Thread, ThreadMode } from './types';
import { saveState, loadState } from './persist';

// ============== Initial State ==============

const defaultSettings: AppState['settings'] = {
    ghostDefault: false,
    theme: 'dark',
    density: 'comfortable',
    defaultModels: {
        chat: 'general',
        code: 'code',
        images: 'image',
    },
    autoVision: true,
};

function createInitialState(): AppState {
    const persisted = loadState();

    return {
        authStatus: persisted?.authStatus ?? 'anonymous',
        user: persisted?.user ?? null,
        subscription: persisted?.subscription ?? { plan: 'none', expiresAt: null },
        threads: persisted?.threads ?? [],
        activeThreadId: null,
        totalFreeMessagesSent: persisted?.totalFreeMessagesSent ?? 0,
        settings: persisted?.settings ?? defaultSettings,
        sidebarCollapsed: false,
        settingsModalOpen: false,
    };
}

// ============== Helpers ==============

function generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function createThread(mode: ThreadMode, ghost: boolean, threadId?: string): Thread {
    const now = new Date().toISOString();
    return {
        id: threadId ?? generateId(),
        mode,
        title: ghost ? 'Ghost Session' : 'New Conversation',
        messages: [],
        ghost,
        createdAt: now,
        updatedAt: now,
    };
}

function createMessage(role: 'user' | 'assistant', content: string, attachments?: string[]): Message {
    return {
        id: generateId(),
        role,
        content,
        createdAt: new Date().toISOString(),
        isStreaming: false,
        ...(attachments && attachments.length > 0 ? { attachments } : {}),
    };
}

// ============== Reducer ==============

function reducer(state: AppState, action: Action): AppState {
    switch (action.type) {
        // Auth
        case 'LOGIN':
            return {
                ...state,
                authStatus: 'authenticated',
                user: action.payload.user,
            };

        case 'LOGOUT':
            return {
                ...state,
                authStatus: 'anonymous',
                user: null,
                subscription: { plan: 'none', expiresAt: null },
                threads: [], // Clear all threads on logout
                activeThreadId: null,
            };

        // Subscription
        case 'SET_PLAN':
            return {
                ...state,
                subscription: {
                    plan: action.payload.plan,
                    expiresAt: action.payload.plan !== 'none'
                        ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
                        : null,
                },
            };

        // Threads
        case 'CREATE_THREAD': {
            const newThread = createThread(action.payload.mode, action.payload.ghost, action.payload.threadId);
            return {
                ...state,
                threads: [newThread, ...state.threads],
                activeThreadId: newThread.id,
            };
        }

        case 'DELETE_THREAD':
            return {
                ...state,
                threads: state.threads.filter(t => t.id !== action.payload.threadId),
                activeThreadId: state.activeThreadId === action.payload.threadId
                    ? null
                    : state.activeThreadId,
            };

        case 'RENAME_THREAD':
            return {
                ...state,
                threads: state.threads.map(t =>
                    t.id === action.payload.threadId
                        ? { ...t, title: action.payload.title, updatedAt: new Date().toISOString() }
                        : t
                ),
            };

        case 'SET_ACTIVE_THREAD':
            return {
                ...state,
                activeThreadId: action.payload.threadId,
            };

        // Messages
        case 'SEND_MESSAGE': {
            const userMsg = createMessage('user', action.payload.content, action.payload.attachments);
            // Increment persistent Free message counter if user is on Free plan
            const shouldIncrementFreeCounter = state.subscription.plan === 'free';
            return {
                ...state,
                totalFreeMessagesSent: shouldIncrementFreeCounter
                    ? state.totalFreeMessagesSent + 1
                    : state.totalFreeMessagesSent,
                threads: state.threads.map(t =>
                    t.id === action.payload.threadId
                        ? {
                            ...t,
                            messages: [...t.messages, userMsg],
                            updatedAt: new Date().toISOString(),
                        }
                        : t
                ),
            };
        }

        case 'RECEIVE_MESSAGE':
            return {
                ...state,
                threads: state.threads.map(t =>
                    t.id === action.payload.threadId
                        ? {
                            ...t,
                            messages: [...t.messages, action.payload.message],
                            updatedAt: new Date().toISOString(),
                        }
                        : t
                ),
            };

        case 'UPDATE_MESSAGE':
            return {
                ...state,
                threads: state.threads.map(t =>
                    t.id === action.payload.threadId
                        ? {
                            ...t,
                            messages: t.messages.map(m =>
                                m.id === action.payload.messageId
                                    ? { ...m, content: action.payload.content }
                                    : m
                            ),
                        }
                        : t
                ),
            };

        case 'SET_STREAMING':
            return {
                ...state,
                threads: state.threads.map(t =>
                    t.id === action.payload.threadId
                        ? {
                            ...t,
                            messages: t.messages.map(m =>
                                m.id === action.payload.messageId
                                    ? { ...m, isStreaming: action.payload.isStreaming }
                                    : m
                            ),
                        }
                        : t
                ),
            };

        case 'START_STREAMING': {
            // Create a new empty message with isStreaming=true
            const streamMsg: Message = {
                id: action.payload.messageId,
                role: 'assistant',
                content: '',
                createdAt: new Date().toISOString(),
                isStreaming: true,
            };
            return {
                ...state,
                threads: state.threads.map(t =>
                    t.id === action.payload.threadId
                        ? {
                            ...t,
                            messages: [...t.messages, streamMsg],
                            updatedAt: new Date().toISOString(),
                        }
                        : t
                ),
            };
        }

        case 'APPEND_TOKEN':
            return {
                ...state,
                threads: state.threads.map(t =>
                    t.id === action.payload.threadId
                        ? {
                            ...t,
                            messages: t.messages.map(m =>
                                m.id === action.payload.messageId
                                    ? { ...m, content: m.content + action.payload.token }
                                    : m
                            ),
                        }
                        : t
                ),
            };

        case 'STOP_STREAMING':
            return {
                ...state,
                threads: state.threads.map(t =>
                    t.id === action.payload.threadId
                        ? {
                            ...t,
                            messages: t.messages.map(m =>
                                m.isStreaming ? { ...m, isStreaming: false } : m
                            ),
                        }
                        : t
                ),
            };

        case 'DELETE_MESSAGE':
            return {
                ...state,
                threads: state.threads.map(t =>
                    t.id === action.payload.threadId
                        ? {
                            ...t,
                            messages: t.messages.filter(m => m.id !== action.payload.messageId),
                            updatedAt: new Date().toISOString(),
                        }
                        : t
                ),
            };

        // Free plan usage
        case 'INCREMENT_FREE_COUNTER':
            // Only increment if on Free plan
            if (state.subscription.plan !== 'free') return state;
            return {
                ...state,
                totalFreeMessagesSent: state.totalFreeMessagesSent + 1,
            };

        // History
        case 'CLEAR_HISTORY':
            return {
                ...state,
                threads: state.threads.filter(t => t.ghost), // Keep only ghost threads
                activeThreadId: null,
            };

        // Settings
        case 'UPDATE_SETTINGS':
            return {
                ...state,
                settings: { ...state.settings, ...action.payload },
            };

        // UI
        case 'TOGGLE_SIDEBAR':
            return {
                ...state,
                sidebarCollapsed: !state.sidebarCollapsed,
            };

        case 'TOGGLE_SETTINGS_MODAL':
            return {
                ...state,
                settingsModalOpen: !state.settingsModalOpen,
            };

        default:
            return state;
    }
}

// ============== Store Class ==============

type Listener = () => void;

class Store {
    private state: AppState;
    private listeners: Set<Listener> = new Set();

    constructor() {
        this.state = createInitialState();
    }

    getState(): AppState {
        return this.state;
    }

    dispatch(action: Action): void {
        this.state = reducer(this.state, action);

        // Persist after every action (ghost threads auto-filtered)
        saveState(this.state);

        // Notify subscribers
        this.listeners.forEach(listener => listener());
    }

    subscribe(listener: Listener): () => void {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }
}

// ============== Singleton Export ==============

export const store = new Store();

// ============== React Hook ==============

import { useSyncExternalStore, useCallback } from 'react';

export function useStore(): AppState {
    return useSyncExternalStore(
        (callback) => store.subscribe(callback),
        () => store.getState()
    );
}

export function useDispatch() {
    return useCallback((action: Action) => store.dispatch(action), []);
}
