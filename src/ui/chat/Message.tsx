/**
 * Message Component — Sanctum
 * 
 * Single message display with:
 * - User/Assistant avatar
 * - Markdown content rendering
 * - Copy/Regenerate actions for assistant messages
 */

import { useState } from 'react';
import { MarkdownLite } from './MarkdownLite';
import { useToast } from '../toast/ToastHost';

interface MessageProps {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    createdAt: string;
    isStreaming?: boolean;
    onRegenerate?: () => void;
    attachments?: string[];
}

export function Message({ id: _id, role, content, createdAt: _createdAt, isStreaming, onRegenerate, attachments }: MessageProps) {
    const { showToast } = useToast();
    const [showActions, setShowActions] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(content);
            showToast('Copied', 'success');
        } catch {
            showToast('Failed to copy', 'error');
        }
    };

    if (role === 'user') {
        return (
            <div className="flex gap-4 py-4 justify-end">
                <div className="max-w-[80%] bg-primary/10 border border-primary/20 rounded-2xl rounded-br-md px-4 py-3">
                    {attachments && attachments.length > 0 && (
                        <div className="flex items-center gap-1.5 mb-2 pb-2 border-b border-primary/10 text-xs text-primary/70">
                            <span className="material-symbols-outlined text-[14px]">attach_file</span>
                            <span>{attachments.length} file{attachments.length !== 1 ? 's' : ''} attached</span>
                        </div>
                    )}
                    <p className="text-sm leading-relaxed whitespace-pre-wrap text-white">
                        {content}
                    </p>
                </div>
                <div className="size-8 rounded-full bg-surface-dark border border-border-dark flex-shrink-0 flex items-center justify-center">
                    <span className="material-symbols-outlined text-text-muted text-[16px]">person</span>
                </div>
            </div>
        );
    }

    // Assistant message
    return (
        <div
            className="flex gap-4 py-4 group"
            onMouseEnter={() => setShowActions(true)}
            onMouseLeave={() => setShowActions(false)}
        >
            <div className="size-8 rounded-full bg-primary/10 border border-primary/20 flex-shrink-0 flex items-center justify-center">
                <span className={`material-symbols-outlined text-primary text-[16px] ${isStreaming ? 'animate-pulse' : ''}`}>
                    smart_toy
                </span>
            </div>

            <div className="flex-1 min-w-0">
                {isStreaming ? (
                    <div className="flex items-center gap-1.5 py-2">
                        <div className="size-2 rounded-full bg-primary/40 animate-bounce" style={{ animationDelay: '0ms' }}></div>
                        <div className="size-2 rounded-full bg-primary/40 animate-bounce" style={{ animationDelay: '150ms' }}></div>
                        <div className="size-2 rounded-full bg-primary/40 animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                ) : (
                    <>
                        <div className="text-text-dim text-sm">
                            <MarkdownLite content={content} />
                        </div>

                        {/* Actions */}
                        <div className={`flex items-center gap-2 mt-3 transition-opacity duration-200 ${showActions ? 'opacity-100' : 'opacity-0'}`}>
                            <button
                                onClick={handleCopy}
                                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs text-text-muted hover:text-white hover:bg-surface-dark transition-colors"
                            >
                                <span className="material-symbols-outlined text-[14px]">content_copy</span>
                                Copy
                            </button>

                            {onRegenerate && (
                                <button
                                    onClick={onRegenerate}
                                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs text-text-muted hover:text-white hover:bg-surface-dark transition-colors"
                                >
                                    <span className="material-symbols-outlined text-[14px]">refresh</span>
                                    Regenerate
                                </button>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
