/**
 * Code Thread — Sanctum
 * 
 * Code conversation with:
 * - Token-by-token streaming
 * - Code blocks with "Open in Editor" button
 * - Ghost banner if applicable
 * - Stop button for immediate halt
 */

import { useState, useRef, useEffect } from 'react';
import { useStore, useDispatch } from '../../state/store';
import { getActiveThread } from '../../state/selectors';
import { Composer, type Attachment } from '../../ui/composer';
import { useToast } from '../../ui/toast/ToastHost';
import { EditorModal } from '../../ui/modals/EditorModal';
import { streamInference, stopStream } from '../../api/inferenceClient';
import type { ModelId } from '../../mocks/mockAI';

interface ExtractedCode {
    language: string;
    code: string;
}

export function CodeThread() {
    const state = useStore();
    const dispatch = useDispatch();
    const { showToast } = useToast();
    const activeThread = getActiveThread(state);
    const [isStreaming, setIsStreaming] = useState(false);
    const [selectedModel, setSelectedModel] = useState<ModelId>('code');
    const [editorCode, setEditorCode] = useState<ExtractedCode | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const streamingMsgIdRef = useRef<string | null>(null);

    const ghostMode = activeThread?.ghost ?? false;

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [activeThread?.messages]);

    const handleSend = async (message: string, attachments: Attachment[]) => {
        if (!activeThread) return;

        dispatch({
            type: 'SEND_MESSAGE',
            payload: { threadId: activeThread.id, content: message }
        });

        const messageId = `msg-${Date.now()}`;
        streamingMsgIdRef.current = messageId;

        // Thinking delay (300-800ms) before streaming starts
        const thinkingDelay = 300 + Math.random() * 500;
        await new Promise(r => setTimeout(r, thinkingDelay));

        dispatch({
            type: 'START_STREAMING',
            payload: { threadId: activeThread.id, messageId }
        });

        setIsStreaming(true);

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

    const handleCopy = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            showToast('Copied', 'success');
        } catch {
            showToast('Failed to copy', 'error');
        }
    };

    const handleOpenEditor = (code: string, language: string) => {
        setEditorCode({ code, language });
    };

    const handleGhostToggle = () => {
        // Can't toggle on existing thread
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
                        Ghost mode — this session won't be saved
                    </span>
                </div>
            )}

            {/* Messages */}
            <div className="flex-1 overflow-y-auto">
                <div className="max-w-[860px] mx-auto py-6 px-4">
                    {activeThread.messages.map((msg) => (
                        <div key={msg.id} className={`flex gap-4 py-4 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                            {msg.role === 'assistant' && (
                                <div className="size-8 rounded-full bg-primary/10 border border-primary/20 flex-shrink-0 flex items-center justify-center">
                                    <span className={`material-symbols-outlined text-primary text-[16px] ${msg.isStreaming ? 'animate-pulse' : ''}`}>
                                        code
                                    </span>
                                </div>
                            )}

                            <div className={`flex-1 min-w-0 max-w-[85%] ${msg.role === 'user' ? 'flex justify-end' : ''}`}>
                                {msg.role === 'user' ? (
                                    <div className="bg-primary/10 border border-primary/20 rounded-2xl rounded-br-md px-4 py-3">
                                        <p className="text-sm leading-relaxed whitespace-pre-wrap text-white font-mono">
                                            {msg.content}
                                        </p>
                                    </div>
                                ) : (
                                    <div className="text-text-dim text-sm">
                                        {msg.isStreaming && !msg.content ? (
                                            <div className="flex items-center gap-1.5 py-2">
                                                <div className="size-2 rounded-full bg-primary/40 animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                                <div className="size-2 rounded-full bg-primary/40 animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                                <div className="size-2 rounded-full bg-primary/40 animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                            </div>
                                        ) : (
                                            <CodeContent
                                                content={msg.content}
                                                onCopy={handleCopy}
                                                onOpenEditor={handleOpenEditor}
                                            />
                                        )}
                                    </div>
                                )}
                            </div>

                            {msg.role === 'user' && (
                                <div className="size-8 rounded-full bg-surface-dark border border-border-dark flex-shrink-0 flex items-center justify-center">
                                    <span className="material-symbols-outlined text-text-muted text-[16px]">person</span>
                                </div>
                            )}
                        </div>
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

            {/* Editor Modal */}
            <EditorModal
                isOpen={!!editorCode}
                onClose={() => setEditorCode(null)}
                code={editorCode?.code ?? ''}
                language={editorCode?.language ?? 'text'}
            />
        </div>
    );
}

// Parse content for code blocks and render with "Open in Editor" button
function CodeContent({
    content,
    onCopy,
    onOpenEditor
}: {
    content: string;
    onCopy: (text: string) => void;
    onOpenEditor: (code: string, language: string) => void;
}) {
    const elements: React.ReactNode[] = [];
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    let lastIndex = 0;
    let match;
    let key = 0;

    while ((match = codeBlockRegex.exec(content)) !== null) {
        // Text before code block
        if (match.index > lastIndex) {
            const textBefore = content.slice(lastIndex, match.index);
            elements.push(
                <p key={`text-${key++}`} className="mb-3 leading-relaxed whitespace-pre-wrap">
                    {textBefore}
                </p>
            );
        }

        // Code block
        const language = match[1] || 'text';
        const code = match[2].trim();

        elements.push(
            <div key={`code-${key++}`} className="my-4 rounded-xl border border-border-dark overflow-hidden bg-[#0d0d0d]">
                <div className="flex items-center justify-between px-4 py-2 bg-surface-dark/50 border-b border-border-dark">
                    <span className="text-xs text-text-muted font-medium uppercase">{language}</span>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => onCopy(code)}
                            className="flex items-center gap-1.5 text-xs text-text-muted hover:text-white transition-colors"
                        >
                            <span className="material-symbols-outlined text-[14px]">content_copy</span>
                            Copy
                        </button>
                        <button
                            onClick={() => onOpenEditor(code, language)}
                            className="flex items-center gap-1.5 text-xs text-primary hover:text-white bg-primary/10 hover:bg-primary/20 px-2 py-1 rounded-md transition-colors"
                        >
                            <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                            Open in Editor
                        </button>
                    </div>
                </div>
                <pre className="p-4 overflow-x-auto">
                    <code className="text-sm font-mono text-text-dim leading-relaxed whitespace-pre">
                        {code}
                    </code>
                </pre>
            </div>
        );

        lastIndex = match.index + match[0].length;
    }

    // Remaining text
    if (lastIndex < content.length) {
        elements.push(
            <p key={`text-${key++}`} className="leading-relaxed whitespace-pre-wrap">
                {content.slice(lastIndex)}
            </p>
        );
    }

    return <>{elements}</>;
}
