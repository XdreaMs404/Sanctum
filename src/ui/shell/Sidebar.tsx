/**
 * Sidebar — Sanctum
 * 
 * Left sidebar with:
 * - + New button
 * - Mode tabs (Chat | Code | Images) with locks for Free users
 * - Search
 * - History list grouped by date (Today, Yesterday, This Week, Older)
 * - Settings at bottom
 */

import { useState, useMemo } from 'react';
import { useStore, useDispatch } from '../../state/store';
import { getVisibleThreadsByMode, canUseCode, canUseImages } from '../../state/selectors';
import { navigate } from '../../app/router';
import { ROUTES } from '../../app/routes';
import { ThreadListItem } from './ThreadListItem';
import { useToast } from '../toast/ToastHost';
import type { ThreadMode, Thread } from '../../state/types';

interface SidebarProps {
    currentMode: ThreadMode;
    onModeChange: (mode: ThreadMode) => void;
    onOpenSettings: () => void;
}

// Date grouping helpers
function getDateGroup(dateStr: string): string {
    const date = new Date(dateStr);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today.getTime() - 86400000);
    const weekAgo = new Date(today.getTime() - 7 * 86400000);

    if (date >= today) return 'Today';
    if (date >= yesterday) return 'Yesterday';
    if (date >= weekAgo) return 'This Week';
    return 'Older';
}

interface GroupedThreads {
    Today: Thread[];
    Yesterday: Thread[];
    'This Week': Thread[];
    Older: Thread[];
}

function groupThreadsByDate(threads: Thread[]): GroupedThreads {
    const groups: GroupedThreads = { Today: [], Yesterday: [], 'This Week': [], Older: [] };

    threads.forEach(thread => {
        const group = getDateGroup(thread.updatedAt);
        groups[group as keyof GroupedThreads].push(thread);
    });

    // Sort each group by updatedAt descending
    Object.keys(groups).forEach(key => {
        groups[key as keyof GroupedThreads].sort((a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
    });

    return groups;
}

export function Sidebar({ currentMode, onModeChange, onOpenSettings }: SidebarProps) {
    const state = useStore();
    const dispatch = useDispatch();
    const { showToast } = useToast();
    const [searchQuery, setSearchQuery] = useState('');

    // Check mode access permissions
    const hasCodeAccess = canUseCode(state);
    const hasImagesAccess = canUseImages(state);

    // Get visible threads (non-ghost) for current mode
    const threads = getVisibleThreadsByMode(state, currentMode);

    // Filter by search
    const filteredThreads = searchQuery
        ? threads.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()))
        : threads;

    // Group threads by date
    const groupedThreads = useMemo(() => groupThreadsByDate(filteredThreads), [filteredThreads]);

    const handleNewThread = () => {
        // Just navigate to /new - thread will be created when user sends first message
        const routes = { chat: ROUTES.CHAT_NEW, code: ROUTES.CODE_NEW, images: ROUTES.IMAGES_NEW };
        navigate(routes[currentMode]);
    };

    const handleThreadClick = (threadId: string) => {
        dispatch({ type: 'SET_ACTIVE_THREAD', payload: { threadId } });
        const routes = { chat: '/chat/', code: '/code/', images: '/images/' };
        navigate(routes[currentMode] + threadId);
    };

    const handleThreadRename = (threadId: string, newTitle: string) => {
        dispatch({ type: 'RENAME_THREAD', payload: { threadId, title: newTitle } });
    };

    const handleThreadDelete = (threadId: string) => {
        dispatch({ type: 'DELETE_THREAD', payload: { threadId } });
    };

    const handleModeClick = (mode: ThreadMode) => {
        // Check access for locked modes
        if (mode === 'code' && !hasCodeAccess) {
            showToast('Code mode requires Plus plan', 'info');
            return;
        }
        if (mode === 'images' && !hasImagesAccess) {
            showToast('Images mode requires Pro plan', 'info');
            return;
        }

        onModeChange(mode);
        const routes = { chat: ROUTES.CHAT_NEW, code: ROUTES.CODE_NEW, images: ROUTES.IMAGES_NEW };
        navigate(routes[mode]);
    };

    const getModeLabel = (mode: ThreadMode): string => {
        return mode.charAt(0).toUpperCase() + mode.slice(1);
    };

    const isModeLocked = (mode: ThreadMode): boolean => {
        if (mode === 'code') return !hasCodeAccess;
        if (mode === 'images') return !hasImagesAccess;
        return false;
    };

    const hasAnyThreads = filteredThreads.length > 0;
    const groupOrder: (keyof GroupedThreads)[] = ['Today', 'Yesterday', 'This Week', 'Older'];

    return (
        <aside className="w-64 min-w-64 h-full flex flex-col bg-surface-dark/40 backdrop-blur-sm border-r border-border-dark">
            {/* New Button */}
            <div className="p-4">
                <button
                    onClick={handleNewThread}
                    className="w-full flex items-center justify-center gap-2 h-11 rounded-full bg-gradient-to-r from-primary to-[#b86c1f] hover:to-primary text-black font-bold text-sm shadow-glow-button hover:shadow-glow-button-hover transition-all duration-300"
                >
                    <span className="material-symbols-outlined text-[20px]">add</span>
                    <span>New</span>
                </button>
            </div>

            {/* Mode Tabs */}
            <div className="px-4 mb-3">
                <div className="flex items-center justify-center rounded-lg bg-background-dark border border-border-dark p-1">
                    {(['chat', 'code', 'images'] as ThreadMode[]).map((mode) => {
                        const locked = isModeLocked(mode);
                        return (
                            <button
                                key={mode}
                                onClick={() => handleModeClick(mode)}
                                className={`flex-1 flex items-center justify-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold transition-all duration-200 ${locked
                                    ? 'text-text-muted/50 cursor-not-allowed'
                                    : currentMode === mode
                                        ? 'bg-primary/15 text-primary'
                                        : 'text-text-muted hover:text-white'
                                    }`}
                                title={locked ? `Upgrade to ${mode === 'code' ? 'Plus' : 'Pro'}` : undefined}
                            >
                                {getModeLabel(mode)}
                                {locked && (
                                    <span className="material-symbols-outlined text-[12px]">lock</span>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Search */}
            <div className="px-4 mb-3">
                <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-[18px]">search</span>
                    <input
                        type="text"
                        placeholder="Search..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full h-9 pl-10 pr-4 rounded-lg bg-background-dark border border-border-dark text-sm text-white placeholder-text-muted focus:border-primary focus:outline-none transition-colors duration-200"
                    />
                </div>
            </div>

            {/* History List with Date Groups */}
            <div className="flex-1 overflow-y-auto px-2 py-2">
                {!hasAnyThreads ? (
                    <div className="px-3 py-4 text-center">
                        <span className="material-symbols-outlined text-[32px] text-text-muted mb-2 block">chat_bubble_outline</span>
                        <p className="text-text-muted text-xs">
                            {searchQuery ? 'No results found' : 'No conversations yet'}
                        </p>
                    </div>
                ) : (
                    groupOrder.map(group => {
                        const groupThreads = groupedThreads[group];
                        if (groupThreads.length === 0) return null;

                        return (
                            <div key={group} className="mb-4">
                                <div className="px-2 mb-2">
                                    <span className="text-[10px] font-semibold text-text-muted uppercase tracking-wider">
                                        {group}
                                    </span>
                                </div>
                                <div className="flex flex-col gap-1">
                                    {groupThreads.map((thread) => (
                                        <ThreadListItem
                                            key={thread.id}
                                            id={thread.id}
                                            title={thread.title}
                                            isActive={state.activeThreadId === thread.id}
                                            onClick={() => handleThreadClick(thread.id)}
                                            onRename={(newTitle) => handleThreadRename(thread.id, newTitle)}
                                            onDelete={() => handleThreadDelete(thread.id)}
                                        />
                                    ))}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Bottom Section (Settings + User) */}
            <div className="p-4 border-t border-border-dark">
                <button
                    onClick={onOpenSettings}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-text-dim hover:text-white hover:bg-surface-dark/80 transition-all duration-200"
                >
                    <span className="material-symbols-outlined text-[20px]">settings</span>
                    <span className="text-sm font-medium">Settings</span>
                </button>

                <div className="flex items-center gap-3 mt-2 px-3 py-2">
                    <div className="size-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined text-[18px]">person</span>
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                            {state.user?.email ?? 'User'}
                        </p>
                        <p className="text-xs text-text-muted capitalize">
                            {state.subscription.plan} Plan
                        </p>
                    </div>
                </div>
            </div>
        </aside>
    );
}
