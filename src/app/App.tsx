/**
 * App — Sanctum
 * 
 * Root component with router and page rendering.
 * Uses Shell for protected routes, minimal layout for auth/subscribe.
 */

import { useState, useEffect } from 'react';
import { RouterProvider, useRouter } from './router';
import { ROUTES } from './routes';
import { TopHeader, GridOverlay } from '../ui/chrome';
import { Shell } from '../ui/shell';
import { ToastProvider } from '../ui/toast/ToastHost';
import { AuthPage } from '../features/auth/AuthPage';
import { SubscribePage } from '../features/subscribe/SubscribePage';
import { HelpPage } from '../features/help/HelpPage';
import { FaqPage } from '../features/help/FaqPage';
import { ChatNew, ChatThread } from '../features/chat';
import { CodeNew, CodeThread } from '../features/code';
import { ImagesNew, ImagesThread } from '../features/images';
import type { ThreadMode } from '../state/types';

// ============== Not Found ==============

function NotFoundPage() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)]">
            <h1 className="text-4xl font-bold mb-4">404</h1>
            <p className="text-text-dim">Page not found</p>
        </div>
    );
}

// ============== Mode Content Switch ==============

function ModeContent({ mode, isNewThread }: { mode: ThreadMode; isNewThread: boolean }) {
    switch (mode) {
        case 'chat':
            return isNewThread ? <ChatNew /> : <ChatThread />;
        case 'code':
            return isNewThread ? <CodeNew /> : <CodeThread />;
        case 'images':
            return isNewThread ? <ImagesNew /> : <ImagesThread />;
        default:
            return isNewThread ? <ChatNew /> : <ChatThread />;
    }
}

// ============== Protected Shell (Chat/Code/Images) ==============

function ProtectedShell() {
    const { route, params: _params } = useRouter();

    // Determine current mode from route
    const getModeFromRoute = (): ThreadMode => {
        if (route === ROUTES.CODE_NEW || route === ROUTES.CODE_THREAD) return 'code';
        if (route === ROUTES.IMAGES_NEW || route === ROUTES.IMAGES_THREAD) return 'images';
        return 'chat';
    };

    const isNewThread = route === ROUTES.CHAT_NEW || route === ROUTES.CODE_NEW || route === ROUTES.IMAGES_NEW;

    const [currentMode, setCurrentMode] = useState<ThreadMode>(getModeFromRoute());

    // Sync mode with route changes
    useEffect(() => {
        setCurrentMode(getModeFromRoute());
    }, [route]);

    return (
        <Shell
            currentMode={currentMode}
            onModeChange={setCurrentMode}
        >
            <ModeContent mode={currentMode} isNewThread={isNewThread} />
        </Shell>
    );
}

// ============== Full Page Layout (Auth/Subscribe) ==============

function FullPageLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="bg-background-dark font-display text-white min-h-screen flex flex-col antialiased selection:bg-primary selection:text-black">
            <div className="relative flex flex-col h-full grow">
                <TopHeader />
                <main className="flex-1 flex flex-col overflow-hidden">
                    {children}
                </main>
            </div>
            <GridOverlay />
        </div>
    );
}

// ============== Route Switch ==============

function RouteSwitch() {
    const { route } = useRouter();

    switch (route) {
        // Public routes (full page layout)
        case ROUTES.AUTH:
            return (
                <FullPageLayout>
                    <AuthPage />
                </FullPageLayout>
            );

        case ROUTES.SUBSCRIBE:
            return (
                <FullPageLayout>
                    <SubscribePage />
                </FullPageLayout>
            );

        case ROUTES.HELP:
            return (
                <FullPageLayout>
                    <HelpPage />
                </FullPageLayout>
            );

        case ROUTES.FAQ:
            return (
                <FullPageLayout>
                    <FaqPage />
                </FullPageLayout>
            );

        // Protected routes (Shell with sidebar)
        case ROUTES.CHAT_NEW:
        case ROUTES.CHAT_THREAD:
        case ROUTES.CODE_NEW:
        case ROUTES.CODE_THREAD:
        case ROUTES.IMAGES_NEW:
        case ROUTES.IMAGES_THREAD:
            return <ProtectedShell />;

        default:
            return (
                <FullPageLayout>
                    <NotFoundPage />
                </FullPageLayout>
            );
    }
}

// ============== Root App ==============

export default function App() {
    return (
        <ToastProvider>
            <RouterProvider>
                <RouteSwitch />
            </RouterProvider>
        </ToastProvider>
    );
}
