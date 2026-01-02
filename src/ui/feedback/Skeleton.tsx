/**
 * Skeleton — Sanctum
 * 
 * Loading skeleton with shimmer animation.
 */

interface SkeletonProps {
    className?: string;
    variant?: 'rect' | 'circle' | 'text';
    width?: string | number;
    height?: string | number;
}

export function Skeleton({
    className = '',
    variant = 'rect',
    width,
    height
}: SkeletonProps) {
    const baseClasses = 'bg-surface-dark/50 skeleton-shimmer';

    const variantClasses = {
        rect: 'rounded-xl',
        circle: 'rounded-full',
        text: 'rounded h-4',
    };

    const style: React.CSSProperties = {};
    if (width) style.width = typeof width === 'number' ? `${width}px` : width;
    if (height) style.height = typeof height === 'number' ? `${height}px` : height;

    return (
        <div
            className={`${baseClasses} ${variantClasses[variant]} ${className}`}
            style={style}
        />
    );
}

interface ImageSkeletonProps {
    aspectRatio?: 'square' | '16/9' | '4/3';
}

export function ImageSkeleton({ aspectRatio = 'square' }: ImageSkeletonProps) {
    const aspectClasses = {
        'square': 'aspect-square',
        '16/9': 'aspect-video',
        '4/3': 'aspect-[4/3]',
    };

    return (
        <div className={`relative ${aspectClasses[aspectRatio]} rounded-xl overflow-hidden bg-surface-dark/50`}>
            <div className="absolute inset-0 skeleton-shimmer" />
            <div className="absolute inset-0 flex items-center justify-center">
                <span className="material-symbols-outlined text-text-muted/30 text-4xl animate-pulse">
                    image
                </span>
            </div>
        </div>
    );
}
