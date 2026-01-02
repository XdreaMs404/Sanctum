/**
 * Routes — Sanctum
 * 
 * Route definitions and path constants.
 */

export const ROUTES = {
    ROOT: '/',
    AUTH: '/auth',
    SUBSCRIBE: '/subscribe',

    // Chat mode
    CHAT_NEW: '/chat/new',
    CHAT_THREAD: '/chat/:id',

    // Code mode
    CODE_NEW: '/code/new',
    CODE_THREAD: '/code/:id',

    // Images mode
    IMAGES_NEW: '/images/new',
    IMAGES_THREAD: '/images/:id',

    // Help
    HELP: '/help',
    FAQ: '/faq',
} as const;

export type RoutePath = typeof ROUTES[keyof typeof ROUTES];

/**
 * Parse route with dynamic params
 */
export function matchRoute(pathname: string): { route: RoutePath; params: Record<string, string> } | null {
    // Exact matches first
    if (pathname === ROUTES.ROOT) return { route: ROUTES.ROOT, params: {} };
    if (pathname === ROUTES.AUTH) return { route: ROUTES.AUTH, params: {} };
    if (pathname === ROUTES.SUBSCRIBE) return { route: ROUTES.SUBSCRIBE, params: {} };
    if (pathname === ROUTES.HELP) return { route: ROUTES.HELP, params: {} };
    if (pathname === ROUTES.FAQ) return { route: ROUTES.FAQ, params: {} };
    if (pathname === ROUTES.CHAT_NEW) return { route: ROUTES.CHAT_NEW, params: {} };
    if (pathname === ROUTES.CODE_NEW) return { route: ROUTES.CODE_NEW, params: {} };
    if (pathname === ROUTES.IMAGES_NEW) return { route: ROUTES.IMAGES_NEW, params: {} };

    // Dynamic routes
    const chatMatch = pathname.match(/^\/chat\/(.+)$/);
    if (chatMatch) return { route: ROUTES.CHAT_THREAD, params: { id: chatMatch[1] } };

    const codeMatch = pathname.match(/^\/code\/(.+)$/);
    if (codeMatch) return { route: ROUTES.CODE_THREAD, params: { id: codeMatch[1] } };

    const imagesMatch = pathname.match(/^\/images\/(.+)$/);
    if (imagesMatch) return { route: ROUTES.IMAGES_THREAD, params: { id: imagesMatch[1] } };

    return null;
}

/**
 * Build path with params
 */
export function buildPath(route: RoutePath, params?: Record<string, string>): string {
    if (!params) return route;

    let path: string = route;
    Object.entries(params).forEach(([key, value]) => {
        path = path.replace(`:${key}`, value);
    });
    return path;
}
