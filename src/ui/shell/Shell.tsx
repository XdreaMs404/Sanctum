/**
 * App Shell — Sanctum
 * 
 * Main layout wrapper for authenticated routes.
 * Contains Sidebar + Main content area + GridOverlay + SettingsModal.
 */

import { useState, type ReactNode } from 'react';
import { TopHeader, GridOverlay } from '../chrome';
import { Sidebar } from './Sidebar';
import { SettingsModal } from '../modals/SettingsModal';
import type { ThreadMode } from '../../state/types';

interface ShellProps {
    children: ReactNode;
    currentMode: ThreadMode;
    onModeChange: (mode: ThreadMode) => void;
}

export function Shell({ children, currentMode, onModeChange }: ShellProps) {
    const [settingsOpen, setSettingsOpen] = useState(false);

    return (
        <div className="bg-background-dark font-display text-white min-h-screen flex flex-col antialiased selection:bg-primary selection:text-black">
            <div className="relative flex flex-col h-screen">
                <TopHeader />

                <div className="flex-1 flex overflow-hidden">
                    <Sidebar
                        currentMode={currentMode}
                        onModeChange={onModeChange}
                        onOpenSettings={() => setSettingsOpen(true)}
                    />

                    <main className="flex-1 flex flex-col overflow-hidden relative">
                        {children}
                    </main>
                </div>
            </div>

            <GridOverlay />

            {/* Settings Modal */}
            <SettingsModal
                isOpen={settingsOpen}
                onClose={() => setSettingsOpen(false)}
            />
        </div>
    );
}
