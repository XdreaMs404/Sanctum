/**
 * Images New — Sanctum
 * 
 * Image generation landing page with:
 * - Pro gating (lock for non-Pro users)
 * - Centered layout like ChatNew
 * - Suggestion chips
 * - Prompt input bar
 */

import { useState } from 'react';
import { useStore } from '../../state/store';
import { navigate } from '../../app/router';
import { AmbientGlow } from '../../ui/chrome';
import { generateMockImages, type GeneratedImage } from '../../mocks/mockImages';
import { ImageSkeleton } from '../../ui/feedback/Skeleton';
import { ProgressRing } from '../../ui/feedback/ProgressRing';
import { ImageModal } from '../../ui/modals/ImageModal';

const IMAGE_SUGGESTIONS = [
    { icon: 'landscape', text: 'A serene Japanese garden at sunset with cherry blossoms' },
    { icon: 'location_city', text: 'Cyberpunk cityscape with neon lights and flying cars' },
    { icon: 'auto_stories', text: 'Ancient library with floating magical books' },
    { icon: 'water', text: 'Underwater palace made of crystal and coral' },
];

export function ImagesNew() {
    const state = useStore();
    const isPro = state.subscription.plan === 'pro';

    const [prompt, setPrompt] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [progress, setProgress] = useState(0);
    const [images, setImages] = useState<GeneratedImage[]>([]);
    const [selectedImage, setSelectedImage] = useState<GeneratedImage | null>(null);

    const handleGenerate = async (text?: string) => {
        const finalPrompt = text ?? prompt;
        if (!finalPrompt.trim() || isGenerating) return;

        setPrompt(finalPrompt);
        setIsGenerating(true);
        setProgress(0);
        setImages([]);

        try {
            const generatedImages = await generateMockImages(
                finalPrompt.trim(),
                4,
                (prog, imgs) => {
                    setProgress(prog);
                    setImages(imgs);
                }
            );

            setImages(generatedImages);
            setProgress(100);
        } finally {
            setIsGenerating(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleGenerate();
        }
    };

    const handleUpgrade = () => {
        navigate('/subscribe');
    };

    // Pro Lock Gate
    if (!isPro) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center relative px-4">
                <AmbientGlow />

                <div className="z-10 text-center max-w-md">
                    {/* Lock Icon */}
                    <div className="size-24 rounded-3xl bg-surface-dark border border-border-dark flex items-center justify-center mx-auto mb-8">
                        <span className="material-symbols-outlined text-text-muted text-5xl">lock</span>
                    </div>

                    {/* Title */}
                    <h1 className="text-3xl font-bold text-white mb-4">
                        Image Generation
                    </h1>
                    <p className="text-text-dim text-base mb-8">
                        Create stunning AI-generated images with DALL-E 3.
                        <span className="block mt-2 text-text-muted">
                            This feature requires a Pro subscription.
                        </span>
                    </p>

                    {/* Pro Badge */}
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary mb-8">
                        <span className="material-symbols-outlined text-[18px]">workspace_premium</span>
                        <span className="text-sm font-medium">Pro Feature</span>
                    </div>

                    {/* Upgrade CTA */}
                    <div>
                        <button
                            onClick={handleUpgrade}
                            className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-primary to-[#b86c1f] text-black font-semibold shadow-glow-button hover:shadow-glow-button-hover transition-all duration-300"
                        >
                            <span className="material-symbols-outlined text-[20px]">rocket_launch</span>
                            Upgrade to Pro
                        </button>
                        <p className="mt-4 text-xs text-text-muted">
                            €15/month • Unlimited image generation
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    // Pro user - show generator
    return (
        <div className="flex-1 flex flex-col h-full overflow-hidden">
            {/* Main Content */}
            <div className="flex-1 overflow-y-auto">
                <div className="max-w-[860px] mx-auto py-8 px-4">
                    {/* Empty State with Suggestions */}
                    {!isGenerating && images.length === 0 && (
                        <div className="flex flex-col items-center justify-center relative px-4" style={{ minHeight: 'calc(100vh - 250px)' }}>
                            <AmbientGlow />

                            <div className="z-10 text-center max-w-2xl">
                                {/* Logo */}
                                <div className="size-20 rounded-3xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-8">
                                    <span className="material-symbols-outlined text-primary text-4xl">palette</span>
                                </div>

                                {/* Title */}
                                <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                                    Image Mode
                                </h1>
                                <p className="text-text-dim text-base mb-10">
                                    Create stunning images with DALL-E 3 AI.
                                </p>

                                {/* Suggestions - Grid 2x2 like CodeNew */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto">
                                    {IMAGE_SUGGESTIONS.map((suggestion, index) => (
                                        <button
                                            key={index}
                                            onClick={() => handleGenerate(suggestion.text)}
                                            className="flex items-center gap-3 px-4 py-3.5 rounded-xl border border-border-dark bg-surface-dark/40 hover:border-primary/30 hover:bg-surface-dark/60 text-left transition-all duration-200 group"
                                        >
                                            <span className="material-symbols-outlined text-primary/60 group-hover:text-primary text-[20px] transition-colors">
                                                {suggestion.icon}
                                            </span>
                                            <span className="text-sm text-text-dim group-hover:text-white transition-colors line-clamp-2">
                                                {suggestion.text}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Generated Images Grid */}
                    {(isGenerating || images.length > 0) && (
                        <div className="mb-8">
                            {/* Header */}
                            <div className="text-center mb-6">
                                <h2 className="text-xl font-bold text-white mb-1">
                                    {isGenerating ? 'Generating...' : 'Generated Images'}
                                </h2>
                                <p className="text-text-muted text-sm truncate max-w-lg mx-auto">
                                    "{prompt}"
                                </p>
                            </div>

                            {/* Progress indicator */}
                            {isGenerating && (
                                <div className="flex items-center justify-center gap-3 mb-6">
                                    <ProgressRing progress={progress} size={40} />
                                    <span className="text-sm text-text-dim">
                                        {Math.round(progress)}% complete
                                    </span>
                                </div>
                            )}

                            {/* Image Grid */}
                            <div className="grid grid-cols-2 gap-4">
                                {[0, 1, 2, 3].map(i => (
                                    <div key={i}>
                                        {images[i] ? (
                                            <button
                                                onClick={() => setSelectedImage(images[i])}
                                                className="w-full aspect-square rounded-xl overflow-hidden border border-border-dark hover:border-primary/50 transition-all duration-200 hover:shadow-lg group"
                                            >
                                                <img
                                                    src={images[i].url}
                                                    alt={images[i].prompt}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                />
                                            </button>
                                        ) : isGenerating ? (
                                            <ImageSkeleton />
                                        ) : null}
                                    </div>
                                ))}
                            </div>

                            {/* Generate Again Button */}
                            {!isGenerating && images.length > 0 && (
                                <div className="text-center mt-6">
                                    <button
                                        onClick={() => {
                                            setImages([]);
                                            setPrompt('');
                                        }}
                                        className="px-6 py-2 rounded-lg border border-border-dark text-sm text-text-dim hover:text-white hover:border-primary/30 transition-all duration-200"
                                    >
                                        Generate New
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Prompt Bar (Sticky) */}
            <div className="sticky bottom-0 z-40 p-4 bg-gradient-to-t from-background-dark via-background-dark to-transparent">
                <div className="max-w-[860px] mx-auto">
                    <div className="relative bg-surface-dark/80 backdrop-blur-xl border border-border-dark rounded-2xl p-4 focus-within:border-primary/50 focus-within:shadow-[0_0_30px_-10px_rgba(204,119,34,0.3)] transition-all duration-300">
                        <div className="flex items-end gap-3">
                            <textarea
                                value={prompt}
                                onChange={e => setPrompt(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Describe the image you want to create..."
                                rows={1}
                                disabled={isGenerating}
                                className="flex-1 bg-transparent text-white placeholder-text-muted text-sm resize-none focus:outline-none focus:ring-0 border-none min-h-[24px] max-h-[120px] overflow-hidden disabled:opacity-50"
                            />

                            <button
                                onClick={() => handleGenerate()}
                                disabled={!prompt.trim() || isGenerating}
                                className="size-10 rounded-full bg-gradient-to-r from-primary to-[#b86c1f] flex items-center justify-center text-black shadow-glow-button hover:shadow-glow-button-hover transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed disabled:shadow-none"
                            >
                                {isGenerating ? (
                                    <span className="material-symbols-outlined text-[20px] animate-spin">progress_activity</span>
                                ) : (
                                    <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
                                )}
                            </button>
                        </div>

                        <div className="flex items-center justify-between mt-3 pt-3 border-t border-border-dark/50">
                            <div className="flex items-center gap-2 text-xs text-text-muted">
                                <span className="material-symbols-outlined text-[14px]">info</span>
                                Press Enter to generate • 4 images
                            </div>
                            <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-primary/10 text-primary text-xs">
                                <span className="material-symbols-outlined text-[14px]">workspace_premium</span>
                                Pro
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Image Modal */}
            <ImageModal
                isOpen={!!selectedImage}
                image={selectedImage}
                onClose={() => setSelectedImage(null)}
            />
        </div>
    );
}
