/**
 * Terms Modal — Sanctum
 * 
 * Simple modal requiring agreement to Terms of Service before creating account.
 */


interface TermsModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAgree: () => void;
}

export function TermsModal({ isOpen, onClose, onAgree }: TermsModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative bg-surface-dark border border-border-dark rounded-2xl p-8 max-w-2xl w-full mx-4 shadow-2xl max-h-[80vh] overflow-y-auto">
                <div className="flex items-start justify-between mb-6">
                    <h2 className="text-2xl font-bold text-white">Terms of Service</h2>
                    <button
                        onClick={onClose}
                        className="text-text-muted hover:text-white transition-colors"
                    >
                        <span className="material-symbols-outlined text-2xl">close</span>
                    </button>
                </div>

                <div className="prose prose-invert max-w-none mb-6">
                    <p className="text-text-dim text-sm leading-relaxed mb-4">
                        Welcome to Sanctum. By creating an account, you agree to the following terms:
                    </p>

                    <div className="text-text-dim text-sm space-y-3">
                        <p>
                            <strong className="text-white">1. Privacy-First Commitment:</strong> Your conversations are private.
                            We do not use your data for model training. Ghost mode sessions are never stored.
                        </p>

                        <p>
                            <strong className="text-white">2. Uncensored AI Use:</strong> Sanctum provides access to uncensored
                            AI models. You are solely responsible for your prompts and their legal compliance.
                        </p>

                        <p>
                            <strong className="text-white">3. User Responsibility:</strong> You agree to use Sanctum in compliance
                            with applicable laws. Sanctum is a neutral tool providing information, not assistance in illegal activities.
                        </p>

                        <p>
                            <strong className="text-white">4. Subscription:</strong> Access requires an active Plus or Pro subscription.
                            Billing is handled securely through Stripe.
                        </p>

                        <p>
                            <strong className="text-white">5. Data Retention:</strong> Non-ghost conversations are stored encrypted.
                            You may export or delete your data at any time via Settings.
                        </p>
                    </div>
                </div>

                <div className="flex gap-4">
                    <button
                        onClick={onClose}
                        className="flex-1 cursor-pointer rounded-full h-12 px-6 bg-transparent border border-border-dark hover:border-primary text-white hover:text-primary transition-all duration-200 text-sm font-bold tracking-wide"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onAgree}
                        className="flex-1 cursor-pointer rounded-full h-12 px-6 bg-gradient-to-r from-primary to-[#b86c1f] hover:to-primary text-black shadow-glow-button hover:shadow-glow-button-hover transition-all duration-300 text-sm font-bold tracking-wide"
                    >
                        I Agree
                    </button>
                </div>
            </div>
        </div>
    );
}
