/**
 * Ghost Confirmation Modal — Sanctum
 * 
 * Confirmation when enabling Ghost mode.
 * Simple confirmation without "Don't ask again" option.
 */

interface GhostConfirmModalProps {
    isOpen: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

export function GhostConfirmModal({ isOpen, onConfirm, onCancel }: GhostConfirmModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onCancel}
            />

            {/* Modal */}
            <div className="relative bg-surface-dark border border-border-dark rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
                <div className="flex items-center gap-4 mb-6">
                    <div className="size-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
                        <span className="material-symbols-outlined text-primary text-2xl">visibility_off</span>
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-white">Enable Ghost Mode?</h2>
                        <p className="text-text-muted text-sm">This session won't be saved</p>
                    </div>
                </div>

                <div className="space-y-4 mb-6">
                    <p className="text-text-dim text-sm leading-relaxed">
                        When Ghost mode is <strong className="text-primary">ON</strong>:
                    </p>
                    <ul className="space-y-2 text-sm text-text-dim">
                        <li className="flex items-start gap-2">
                            <span className="material-symbols-outlined text-primary text-[16px] mt-0.5">visibility_off</span>
                            <span>Conversation won't appear in history</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="material-symbols-outlined text-primary text-[16px] mt-0.5">delete_forever</span>
                            <span>Messages deleted when you close the tab</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="material-symbols-outlined text-primary text-[16px] mt-0.5">block</span>
                            <span>Cannot be saved or exported afterward</span>
                        </li>
                    </ul>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={onCancel}
                        className="flex-1 cursor-pointer rounded-full h-11 px-6 bg-transparent border border-border-dark hover:border-primary text-white hover:text-primary transition-all duration-200 text-sm font-bold tracking-wide"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        className="flex-1 cursor-pointer rounded-full h-11 px-6 bg-gradient-to-r from-primary to-[#b86c1f] hover:to-primary text-black shadow-glow-button hover:shadow-glow-button-hover transition-all duration-300 text-sm font-bold tracking-wide"
                    >
                        Enable Ghost
                    </button>
                </div>
            </div>
        </div>
    );
}
