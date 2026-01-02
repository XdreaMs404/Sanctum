/**
 * State Types — Sanctum
 * 
 * Type definitions for the global store.
 * Ghost mode: threads with ghost=true are never persisted.
 */

// ============== Auth ==============

export type AuthStatus = 'anonymous' | 'authenticated';

export interface User {
    id: string;
    email: string;
}

// ============== Subscription ==============

export type PlanType = 'none' | 'free' | 'plus' | 'pro';

export interface Subscription {
    plan: PlanType;
    expiresAt: string | null;
}

// ============== Chat/Thread ==============

export type ThreadMode = 'chat' | 'code' | 'images';

export interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    createdAt: string;
    isStreaming?: boolean;
    attachments?: string[]; // Filenames of attached files
}

export interface Thread {
    id: string;
    mode: ThreadMode;
    title: string;
    messages: Message[];
    ghost: boolean; // If true, NEVER persist
    createdAt: string;
    updatedAt: string;
}

// ============== Settings ==============

export interface Settings {
    ghostDefault: boolean;
    theme: 'dark' | 'light';
    density: 'comfortable' | 'compact';
    defaultModels: {
        chat: string;
        code: string;
        images: string;
    };
    autoVision: boolean;
}

// ============== App State ==============

export interface AppState {
    // Auth
    authStatus: AuthStatus;
    user: User | null;

    // Subscription
    subscription: Subscription;

    // Threads (in-memory, ghost threads never leave RAM)
    threads: Thread[];
    activeThreadId: string | null;

    // Free plan usage tracking (persistent, never resets on thread deletion)
    totalFreeMessagesSent: number;

    // Settings
    settings: Settings;

    // UI State
    sidebarCollapsed: boolean;
    settingsModalOpen: boolean;
}

// ============== Actions ==============

export type Action =
    // Auth
    | { type: 'LOGIN'; payload: { user: User } }
    | { type: 'LOGOUT' }

    // Subscription
    | { type: 'SET_PLAN'; payload: { plan: PlanType } }

    // Threads
    | { type: 'CREATE_THREAD'; payload: { mode: ThreadMode; ghost: boolean; threadId?: string } }
    | { type: 'DELETE_THREAD'; payload: { threadId: string } }
    | { type: 'RENAME_THREAD'; payload: { threadId: string; title: string } }
    | { type: 'SET_ACTIVE_THREAD'; payload: { threadId: string | null } }

    // Messages
    | { type: 'SEND_MESSAGE'; payload: { threadId: string; content: string; attachments?: string[] } }
    | { type: 'RECEIVE_MESSAGE'; payload: { threadId: string; message: Message } }
    | { type: 'UPDATE_MESSAGE'; payload: { threadId: string; messageId: string; content: string } }
    | { type: 'SET_STREAMING'; payload: { threadId: string; messageId: string; isStreaming: boolean } }
    | { type: 'START_STREAMING'; payload: { threadId: string; messageId: string } }
    | { type: 'APPEND_TOKEN'; payload: { threadId: string; messageId: string; token: string } }
    | { type: 'STOP_STREAMING'; payload: { threadId: string } }
    | { type: 'DELETE_MESSAGE'; payload: { threadId: string; messageId: string } }

    // Free plan usage
    | { type: 'INCREMENT_FREE_COUNTER' }

    // History
    | { type: 'CLEAR_HISTORY' }

    // Settings
    | { type: 'UPDATE_SETTINGS'; payload: Partial<Settings> }

    // UI
    | { type: 'TOGGLE_SIDEBAR' }
    | { type: 'TOGGLE_SETTINGS_MODAL' };
