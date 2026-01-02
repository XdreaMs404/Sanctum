/**
 * Chat Thread — Sanctum
 * 
 * Chat conversation with:
 * - Token-by-token streaming via inference client
 * - Copy/Regenerate actions
 * - Ghost banner if applicable
 * - Stop button for immediate stream halt
 */

import { useState, useRef, useEffect } from 'react';
import { useStore, useDispatch } from '../../state/store';
import { getActiveThread, isFreeUser, getFreeMessagesRemaining } from '../../state/selectors';
import { useToast } from '../../ui/toast/ToastHost';
import { Composer, type Attachment } from '../../ui/composer';
import { Message } from '../../ui/chat';
import { streamInference, stopStream } from '../../api/inferenceClient';
import type { ModelId } from '../../mocks/mockAI';

export function ChatThread() {
    const state = useStore();
    const dispatch = useDispatch();
    const { showToast } = useToast();
    const activeThread = getActiveThread(state);
    const [isStreaming, setIsStreaming] = useState(false);
    const [selectedModel, setSelectedModel] = useState<ModelId>('general');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Free plan limit check
    const isFreePlan = isFreeUser(state);
    const messagesRemaining = getFreeMessagesRemaining(state);
    const isLimitReached = isFreePlan && messagesRemaining <= 0;
    const streamingMsgIdRef = useRef<string | null>(null);

    const ghostMode = activeThread?.ghost ?? false;

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [activeThread?.messages]);

    const handleSend = async (message: string, attachments: Attachment[]) => {
        if (!activeThread) return;

        // Add user message (with attachments if any)
        dispatch({
            type: 'SEND_MESSAGE',
            payload: {
                threadId: activeThread.id,
                content: message,
                attachments: attachments.length > 0 ? attachments.map(a => a.name) : undefined
            }
        });

        // Generate message ID for streaming
        const messageId = `msg-${Date.now()}`;
        streamingMsgIdRef.current = messageId;

        // Start streaming with empty message
        dispatch({
            type: 'START_STREAMING',
            payload: { threadId: activeThread.id, messageId }
        });

        setIsStreaming(true);

        // Start inference
        await streamInference(
            {
                prompt: message,
                modelId: selectedModel,
                attachments,
                threadId: activeThread.id,
            },
            {
                onToken: (token) => {
                    dispatch({
                        type: 'APPEND_TOKEN',
                        payload: { threadId: activeThread.id, messageId, token }
                    });
                },
                onComplete: () => {
                    dispatch({
                        type: 'SET_STREAMING',
                        payload: { threadId: activeThread.id, messageId, isStreaming: false }
                    });
                    setIsStreaming(false);
                    streamingMsgIdRef.current = null;
                },
                onError: (error) => {
                    console.error('Streaming error:', error);
                    dispatch({
                        type: 'SET_STREAMING',
                        payload: { threadId: activeThread.id, messageId, isStreaming: false }
                    });
                    setIsStreaming(false);
                    streamingMsgIdRef.current = null;
                }
            }
        );
    };

    const handleStop = () => {
        if (activeThread && streamingMsgIdRef.current) {
            stopStream(activeThread.id);
            dispatch({
                type: 'STOP_STREAMING',
                payload: { threadId: activeThread.id }
            });
            setIsStreaming(false);
            streamingMsgIdRef.current = null;
        }
    };

    const handleRegenerate = async (messageId: string) => {
        if (!activeThread) return;

        // Block regeneration if Free limit reached
        if (isLimitReached) {
            showToast('Free message limit reached. Upgrade to continue.', 'info');
            return;
        }

        // Stop any existing stream
        if (isStreaming) {
            handleStop();
            await new Promise(r => setTimeout(r, 100));
        }

        // Find the last user message before this assistant message
        const messages = activeThread.messages;
        const msgIndex = messages.findIndex(m => m.id === messageId);
        if (msgIndex <= 0) return;

        const lastUserMsg = messages[msgIndex - 1];
        if (lastUserMsg.role !== 'user') return;

        // Delete the old assistant message first
        dispatch({
            type: 'DELETE_MESSAGE',
            payload: { threadId: activeThread.id, messageId }
        });

        // Count this regeneration as a message sent (for Free limit)
        dispatch({ type: 'INCREMENT_FREE_COUNTER' });

        // Generate new message ID
        const newMessageId = `msg-${Date.now()}`;
        streamingMsgIdRef.current = newMessageId;

        // Start streaming with new message
        dispatch({
            type: 'START_STREAMING',
            payload: { threadId: activeThread.id, messageId: newMessageId }
        });

        setIsStreaming(true);

        await streamInference(
            {
                prompt: lastUserMsg.content,
                modelId: selectedModel,
                attachments: [],
                threadId: activeThread.id,
            },
            {
                onToken: (token) => {
                    dispatch({
                        type: 'APPEND_TOKEN',
                        payload: { threadId: activeThread.id, messageId: newMessageId, token }
                    });
                },
                onComplete: () => {
                    dispatch({
                        type: 'SET_STREAMING',
                        payload: { threadId: activeThread.id, messageId: newMessageId, isStreaming: false }
                    });
                    setIsStreaming(false);
                    streamingMsgIdRef.current = null;
                },
                onError: (error) => {
                    console.error('Streaming error:', error);
                    setIsStreaming(false);
                    streamingMsgIdRef.current = null;
                }
            }
        );
    };

    const handleGhostToggle = () => {
        // Can't toggle ghost mode on existing thread
    };

    const handleModelChange = (model: string) => {
        setSelectedModel(model as ModelId);
    };

    if (!activeThread) {
        return <div className="flex-1 flex items-center justify-center text-text-muted">Thread not found</div>;
    }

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

            {/* Messages */}
            <div className="flex-1 overflow-y-auto">
                <div className="max-w-[860px] mx-auto py-6 px-4 pb-4">
                    {activeThread.messages.map((msg) => (
                        <Message
                            key={msg.id}
                            id={msg.id}
                            role={msg.role}
                            content={msg.content}
                            createdAt={msg.createdAt}
                            isStreaming={msg.isStreaming}
                            attachments={msg.attachments}
                            onRegenerate={msg.role === 'assistant' && !msg.isStreaming ? () => handleRegenerate(msg.id) : undefined}
                        />
                    ))}

                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Composer */}
            <Composer
                threadId={activeThread.id}
                isStreaming={isStreaming}
                onSend={handleSend}
                onStop={handleStop}
                ghostMode={ghostMode}
                onGhostToggle={handleGhostToggle}
                selectedModel={selectedModel}
                onModelChange={handleModelChange}
            />
        </div>
    );
}
