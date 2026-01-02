/**
 * Chat New — Sanctum
 * 
 * Empty state for new chat with:
 * - Welcome message
 * - Suggestion chips
 * - Composer with model selection
 */

import { useState } from 'react';
import { useDispatch, useStore } from '../../state/store';
import { navigate } from '../../app/router';
import { Composer, type Attachment } from '../../ui/composer';
import { AmbientGlow } from '../../ui/chrome';
import { streamInference } from '../../api/inferenceClient';
import { isFreeUser, getFreeMessagesRemaining } from '../../state/selectors';
import type { ModelId } from '../../mocks/mockAI';

const SUGGESTIONS = [
    { icon: 'lightbulb', text: 'Explain quantum computing in simple terms' },
    { icon: 'code', text: 'Write a Python function to sort a list' },
    { icon: 'psychology', text: 'Help me brainstorm startup ideas' },
    { icon: 'edit_note', text: 'Draft a professional email to my boss' },
];

export function ChatNew() {
    const state = useStore();
    const dispatch = useDispatch();
    const [ghostMode, setGhostMode] = useState(false);
    const [selectedModel, setSelectedModel] = useState<ModelId>('general');

    // Free plan limit
    const isFreePlan = isFreeUser(state);
    const messagesRemaining = getFreeMessagesRemaining(state);
    const isLimitReached = isFreePlan && messagesRemaining <= 0;

    const handleSend = async (message: string, attachments: Attachment[]) => {
        // Generate thread ID upfront for synchronization
        const threadId = `thread-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

        // Create new thread with the known ID
        dispatch({
            type: 'CREATE_THREAD',
            payload: { mode: 'chat', ghost: ghostMode, threadId }
        });

        // Send user message (with attachments if any)
        dispatch({
            type: 'SEND_MESSAGE',
            payload: {
                threadId,
                content: message,
                attachments: attachments.length > 0 ? attachments.map(a => a.name) : undefined
            }
        });

        // Generate message ID for streaming
        const messageId = `msg-${Date.now()}`;

        // Start streaming with empty message
        dispatch({
            type: 'START_STREAMING',
            payload: { threadId, messageId }
        });

        // Navigate to thread immediately
        navigate(`/chat/${threadId}`);

        // Start inference in background
        streamInference(
            {
                prompt: message,
                modelId: selectedModel,
                attachments,
                threadId,
            },
            {
                onToken: (token) => {
                    dispatch({
                        type: 'APPEND_TOKEN',
                        payload: { threadId, messageId, token }
                    });
                },
                onComplete: () => {
                    dispatch({
                        type: 'SET_STREAMING',
                        payload: { threadId, messageId, isStreaming: false }
                    });
                },
                onError: (error) => {
                    console.error('Streaming error:', error);
                    dispatch({
                        type: 'SET_STREAMING',
                        payload: { threadId, messageId, isStreaming: false }
                    });
                }
            }
        );
    };

    const handleSuggestionClick = (text: string) => {
        handleSend(text, []);
    };

    const handleGhostToggle = (enabled: boolean) => {
        setGhostMode(enabled);
    };

    const handleModelChange = (model: string) => {
        setSelectedModel(model as ModelId);
    };

    return (
        <div className="flex-1 flex flex-col h-full overflow-hidden">
            {/* Ghost Banner */}
            {ghostMode && (
                <div className="flex items-center justify-center gap-2 px-4 py-2 bg-primary/5 border-b border-primary/10">
                    <span className="material-symbols-outlined text-primary text-[16px]">visibility_off</span>
                    <span className="text-primary text-xs font-medium">
                        Ghost mode — this conversation won't be saved
                    </span>
                </div>
            )}

            {/* Empty State */}
            <div className="flex-1 flex flex-col items-center justify-center relative px-4">
                <AmbientGlow />

                <div className="z-10 text-center max-w-2xl">
                    {/* Logo */}
                    <div className="size-20 rounded-3xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-8">
                        <img src="/logos/sanctum-ultimate-logo.svg" alt="Sanctum" className="size-12" />
                    </div>

                    {/* Title */}
                    <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                        How can I help you today?
                    </h1>
                    <p className="text-text-dim text-base mb-10">
                        Your private AI assistant. Ask anything, uncensored.
                    </p>

                    {/* Suggestions or Upgrade CTA */}
                    {isLimitReached ? (
                        <div className="flex flex-col items-center justify-center py-6 gap-4">
                            <div className="flex items-center gap-2 text-text-muted">
                                <span className="material-symbols-outlined text-[24px]">lock</span>
                                <span className="text-base">You've used all 3 free messages</span>
                            </div>
                            <button
                                onClick={() => navigate('/subscribe')}
                                className="px-8 py-3 rounded-xl bg-gradient-to-r from-primary to-[#b86c1f] text-black font-semibold text-base shadow-glow-button hover:shadow-glow-button-hover transition-all duration-300"
                            >
                                Upgrade to Plus
                            </button>
                            <p className="text-sm text-text-muted">
                                Unlock unlimited messages, Code mode, and more
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto">
                            {SUGGESTIONS.map((suggestion, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleSuggestionClick(suggestion.text)}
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
                    )}
                </div>
            </div>

            {/* Composer */}
            <Composer
                threadId={null}
                isStreaming={false}
                onSend={handleSend}
                ghostMode={ghostMode}
                onGhostToggle={handleGhostToggle}
                selectedModel={selectedModel}
                onModelChange={handleModelChange}
            />
        </div>
    );
}
