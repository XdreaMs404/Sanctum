/**
 * Mini Router — Sanctum
 * 
 * Simple History API router, no external dependencies.
 * Handles navigation, guards, and route matching.
 */

import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { matchRoute, type RoutePath } from './routes';
import { guardRoute } from './guard';

// ============== Types ==============

interface RouterState {
    pathname: string;
    route: RoutePath | null;
    params: Record<string, string>;
}

interface RouterContextValue extends RouterState {
    navigate: (to: string, options?: { replace?: boolean }) => void;
}

// ============== Context ==============

const RouterContext = createContext<RouterContextValue | null>(null);

// ============== Hook ==============

export function useRouter(): RouterContextValue {
    const ctx = useContext(RouterContext);
    if (!ctx) throw new Error('useRouter must be used within RouterProvider');
    return ctx;
}

export function useParams(): Record<string, string> {
    return useRouter().params;
}

export function usePathname(): string {
    return useRouter().pathname;
}

// ============== Navigate Function ==============

export function navigate(to: string, options?: { replace?: boolean }): void {
    // Check guard first
    const redirect = guardRoute(to);
    const finalPath = redirect ?? to;

    if (options?.replace) {
        window.history.replaceState(null, '', finalPath);
    } else {
        window.history.pushState(null, '', finalPath);
    }

    // Dispatch popstate to notify React
    window.dispatchEvent(new PopStateEvent('popstate'));
}

// ============== Provider ==============

interface RouterProviderProps {
    children: ReactNode;
}

export function RouterProvider({ children }: RouterProviderProps) {
    const [state, setState] = useState<RouterState>(() => {
        const pathname = window.location.pathname;
        const matched = matchRoute(pathname);
        return {
            pathname,
            route: matched?.route ?? null,
            params: matched?.params ?? {},
        };
    });

    // Handle popstate (back/forward)
    useEffect(() => {
        const handlePopState = () => {
            const pathname = window.location.pathname;

            // Check guard
            const redirect = guardRoute(pathname);
            if (redirect && redirect !== pathname) {
                window.history.replaceState(null, '', redirect);
                const matched = matchRoute(redirect);
                setState({
                    pathname: redirect,
                    route: matched?.route ?? null,
                    params: matched?.params ?? {},
                });
                return;
            }

            const matched = matchRoute(pathname);
            setState({
                pathname,
                route: matched?.route ?? null,
                params: matched?.params ?? {},
            });
        };

        window.addEventListener('popstate', handlePopState);

        // Initial guard check
        const redirect = guardRoute(state.pathname);
        if (redirect && redirect !== state.pathname) {
            navigate(redirect, { replace: true });
        }

        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    const navigateCallback = useCallback((to: string, options?: { replace?: boolean }) => {
        navigate(to, options);
    }, []);

    return (
        <RouterContext.Provider value={{ ...state, navigate: navigateCallback }
        }>
            {children}
        </RouterContext.Provider>
    );
}
