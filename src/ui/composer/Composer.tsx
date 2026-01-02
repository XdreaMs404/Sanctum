/**
 * Composer — Sanctum
 * 
 * Premium sticky composer bar with:
 * - Glass effect (backdrop blur)
 * - Attachment chips (image/pdf)
 * - Model picker dropdown
 * - Ghost mode toggle
 * - Send/Stop button with streaming support
 * - Enter to send, Shift+Enter for newline
 */

import { useState, useRef, useEffect, type KeyboardEvent, type ChangeEvent } from 'react';
import { AttachmentChips, type Attachment } from './AttachmentChips';
import { ModelPicker } from './ModelPicker';
import { GhostConfirmModal } from '../modals/GhostConfirmModal';
import { useToast } from '../toast/ToastHost';
import { useStore } from '../../state/store';
import { isFreeUser, getFreeMessagesRemaining } from '../../state/selectors';
import { navigate } from '../../app/router';

const MAX_ATTACHMENTS = 3;

interface ComposerProps {
    threadId: string | null;
    isStreaming?: boolean;
    onSend: (message: string, attachments: Attachment[]) => void;
    onStop?: () => void;
    ghostMode: boolean;
    onGhostToggle: (enabled: boolean) => void;
    selectedModel?: string;
    onModelChange?: (model: string) => void;
    hideModelPicker?: boolean;
}

export function Composer({
    threadId,
    isStreaming = false,
    onSend,
    onStop,
    ghostMode,
    onGhostToggle,
    selectedModel: externalModel,
    onModelChange: externalOnModelChange,
    hideModelPicker = false
}: ComposerProps) {
    const state = useStore();
    const { showToast } = useToast();
    const [message, setMessage] = useState('');
    const [attachments, setAttachments] = useState<Attachment[]>([]);
    const [internalModel, setInternalModel] = useState('general');
    const [showGhostModal, setShowGhostModal] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Free plan limit
    const isFreePlan = isFreeUser(state);
    const messagesRemaining = getFreeMessagesRemaining(state);
    const isLimitReached = isFreePlan && messagesRemaining <= 0;

    // Use external or internal model state
    const selectedModel = externalModel ?? internalModel;
    const handleModelChange = externalOnModelChange ?? setInternalModel;

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px';
        }
    }, [message]);

    const handleSubmit = () => {
        const trimmed = message.trim();
        if (!trimmed && attachments.length === 0) return;
        if (isStreaming) return;

        onSend(trimmed, attachments);
        setMessage('');
        setAttachments([]);
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files) return;

        // Check max attachments limit
        const remainingSlots = MAX_ATTACHMENTS - attachments.length;
        if (remainingSlots <= 0) {
            showToast(`Maximum ${MAX_ATTACHMENTS} attachments allowed`, 'error');
            e.target.value = '';
            return;
        }

        // Take only as many files as we have room for
        const filesToAdd = Array.from(files).slice(0, remainingSlots);
        if (filesToAdd.length < files.length) {
            showToast(`Only ${remainingSlots} more file(s) can be added`, 'info');
        }

        const newAttachments: Attachment[] = filesToAdd.map(file => ({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
            name: file.name,
            type: file.type.startsWith('image/') ? 'image' : 'pdf',
            size: file.size,
        }));

        setAttachments(prev => [...prev, ...newAttachments]);
        e.target.value = '';
    };

    const handleRemoveAttachment = (id: string) => {
        setAttachments(prev => prev.filter(a => a.id !== id));
    };

    const handleGhostToggle = () => {
        if (!ghostMode) {
            // Check if we should show confirmation
            setShowGhostModal(true);
        } else {
            onGhostToggle(false);
        }
    };

    const handleGhostConfirm = () => {
        onGhostToggle(true);
        setShowGhostModal(false);
    };

    // Suppress unused variable warnings for props that are intentionally unused
    void threadId;

    return (
        <>
            <div className={`sticky bottom-0 z-40 p-4 transition-all duration-300 ${isFocused ? 'pb-6' : ''}`}>
                <div className="max-w-[860px] mx-auto">
                    <div className={`relative bg-surface-dark/80 backdrop-blur-xl border rounded-2xl transition-all duration-300 ${isFocused
                        ? 'border-primary/50 shadow-[0_0_30px_-10px_rgba(204,119,34,0.3)]'
                        : 'border-border-dark'
                        }`}>
                        {/* Ghost Mode Banner */}
                        {ghostMode && (
                            <div className="flex items-center gap-2 px-4 py-2 bg-primary/5 border-b border-primary/10 rounded-t-2xl">
                                <span className="material-symbols-outlined text-primary text-[16px]">visibility_off</span>
                                <span className="text-primary text-xs font-medium">
                                    Ghost mode — this conversation won't be saved
                                </span>
                            </div>
                        )}

                        <div className="p-4">
                            {/* Attachment Chips */}
                            <AttachmentChips
                                attachments={attachments}
                                onRemove={handleRemoveAttachment}
                            />

                            {/* Textarea or Upgrade CTA */}
                            {isLimitReached ? (
                                <div className="flex flex-col items-center justify-center py-4 gap-3">
                                    <div className="flex items-center gap-2 text-text-muted">
                                        <span className="material-symbols-outlined text-[20px]">lock</span>
                                        <span className="text-sm">You've used all 3 free messages</span>
                                    </div>
                                    <button
                                        onClick={() => navigate('/subscribe')}
                                        className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary to-[#b86c1f] text-black font-semibold shadow-glow-button hover:shadow-glow-button-hover transition-all duration-300"
                                    >
                                        Upgrade to Plus
                                    </button>
                                    <p className="text-xs text-text-muted">
                                        Unlock unlimited messages, Code mode, and more
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <div className="flex items-end gap-3">
                                        <textarea
                                            ref={textareaRef}
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                            onKeyDown={handleKeyDown}
                                            onFocus={() => setIsFocused(true)}
                                            onBlur={() => setIsFocused(false)}
                                            placeholder="Message Sanctum..."
                                            rows={1}
                                            className="flex-1 bg-transparent text-white placeholder-text-muted text-sm resize-none focus:outline-none focus:ring-0 border-none min-h-[24px] max-h-[200px] overflow-hidden"
                                        />

                                        {/* Send / Stop Button */}
                                        {isStreaming ? (
                                            <button
                                                onClick={onStop}
                                                className="size-10 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400 hover:bg-red-500/30 hover:text-red-300 transition-all duration-200"
                                            >
                                                <span className="material-symbols-outlined text-[20px]">stop</span>
                                            </button>
                                        ) : (
                                            <button
                                                onClick={handleSubmit}
                                                disabled={!message.trim() && attachments.length === 0}
                                                className="size-10 rounded-full bg-gradient-to-r from-primary to-[#b86c1f] flex items-center justify-center text-black shadow-glow-button hover:shadow-glow-button-hover transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed disabled:shadow-none"
                                            >
                                                <span className="material-symbols-outlined text-[20px]">send</span>
                                            </button>
                                        )}
                                    </div>

                                    {/* Bottom Row: Attach, Model, Ghost */}
                                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-border-dark/50">
                                        <div className="flex items-center gap-2">
                                            {/* Attach Button */}
                                            <button
                                                onClick={() => fileInputRef.current?.click()}
                                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-text-muted hover:text-white hover:bg-surface-dark/60 transition-all duration-200"
                                            >
                                                <span className="material-symbols-outlined text-[18px]">attach_file</span>
                                                <span className="text-xs hidden sm:inline">Attach</span>
                                            </button>
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                accept="image/*,.pdf"
                                                multiple
                                                onChange={handleFileSelect}
                                                className="hidden"
                                            />

                                            {/* Model Picker */}
                                            {!hideModelPicker && (
                                                <ModelPicker
                                                    selectedModel={selectedModel}
                                                    onModelChange={handleModelChange}
                                                />
                                            )}
                                        </div>

                                        {/* Ghost Toggle */}
                                        <button
                                            onClick={handleGhostToggle}
                                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all duration-200 ${ghostMode
                                                ? 'bg-primary/15 text-primary border border-primary/30'
                                                : 'text-text-muted hover:text-white hover:bg-surface-dark/60'
                                                }`}
                                        >
                                            <span className="material-symbols-outlined text-[18px]">
                                                {ghostMode ? 'visibility_off' : 'visibility'}
                                            </span>
                                            <span className="text-xs font-medium hidden sm:inline">Ghost</span>
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div >

            <GhostConfirmModal
                isOpen={showGhostModal}
                onConfirm={handleGhostConfirm}
                onCancel={() => setShowGhostModal(false)}
            />
        </>
    );
}
