/**
 * Image Modal — Sanctum
 * 
 * Full image view with actions:
 * - Download
 * - Upscale (dummy)
 * - Variations (dummy)
 */

import { useState } from 'react';
import { useToast } from '../toast/ToastHost';
import type { GeneratedImage } from '../../mocks/mockImages';

interface ImageModalProps {
    isOpen: boolean;
    image: GeneratedImage | null;
    onClose: () => void;
    onUpscale?: (image: GeneratedImage) => void;
    onVariations?: (image: GeneratedImage) => void;
}

export function ImageModal({
    isOpen,
    image,
    onClose,
    onUpscale,
    onVariations
}: ImageModalProps) {
    const { showToast } = useToast();
    const [isDownloading, setIsDownloading] = useState(false);

    if (!isOpen || !image) return null;

    const handleDownload = async () => {
        setIsDownloading(true);
        try {
            // Fetch the image
            const response = await fetch(image.url);
            const blob = await response.blob();

            // Create download link
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `sanctum-${image.id}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            showToast('Image downloaded', 'success');
        } catch {
            showToast('Download failed', 'error');
        } finally {
            setIsDownloading(false);
        }
    };

    const handleUpscale = () => {
        if (onUpscale) {
            onUpscale(image);
            onClose();
        } else {
            showToast('Upscale: Coming soon', 'info');
        }
    };

    const handleVariations = () => {
        if (onVariations) {
            onVariations(image);
            onClose();
        } else {
            showToast('Variations: Coming soon', 'info');
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
    };

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm"
            onClick={onClose}
            onKeyDown={handleKeyDown}
            tabIndex={0}
        >
            <div
                className="relative max-w-4xl max-h-[90vh] flex flex-col"
                onClick={e => e.stopPropagation()}
            >
                {/* Close button */}
                <button
                    onClick={onClose}
                    className="absolute -top-12 right-0 size-10 rounded-full border border-border-dark bg-surface-dark/80 flex items-center justify-center text-text-muted hover:text-white transition-colors"
                >
                    <span className="material-symbols-outlined">close</span>
                </button>

                {/* Image */}
                <div className="rounded-2xl overflow-hidden border border-border-dark">
                    <img
                        src={image.url}
                        alt={image.prompt}
                        className="max-w-full max-h-[70vh] object-contain bg-surface-dark"
                    />
                </div>

                {/* Info + Actions */}
                <div className="mt-4 flex items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                        <p className="text-sm text-white truncate">{image.prompt}</p>
                        <p className="text-xs text-text-muted mt-1">
                            {image.width}×{image.height} • PNG
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        {/* Variations */}
                        <button
                            onClick={handleVariations}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border-dark bg-surface-dark/60 text-text-dim hover:text-white hover:border-primary/30 transition-all duration-200"
                        >
                            <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                            <span className="text-sm">Variations</span>
                        </button>

                        {/* Upscale */}
                        <button
                            onClick={handleUpscale}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border-dark bg-surface-dark/60 text-text-dim hover:text-white hover:border-primary/30 transition-all duration-200"
                        >
                            <span className="material-symbols-outlined text-[18px]">zoom_out_map</span>
                            <span className="text-sm">Upscale</span>
                        </button>

                        {/* Download */}
                        <button
                            onClick={handleDownload}
                            disabled={isDownloading}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-primary to-[#b86c1f] text-black font-medium transition-all duration-200 hover:shadow-glow-button disabled:opacity-50"
                        >
                            <span className="material-symbols-outlined text-[18px]">
                                {isDownloading ? 'hourglass_empty' : 'download'}
                            </span>
                            <span className="text-sm">{isDownloading ? 'Saving...' : 'Download'}</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
