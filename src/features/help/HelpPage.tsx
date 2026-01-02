/**
 * Help Page — Sanctum
 * 
 * Contact/support page with form:
 * - Email (prefilled if user logged in)
 * - Subject
 * - Message
 * - Mock submit with toast
 */

import { useState } from 'react';
import { useStore } from '../../state/store';
import { AmbientGlow } from '../../ui/chrome';
import { useToast } from '../../ui/toast/ToastHost';
import { navigate } from '../../app/router';

export function HelpPage() {
    const state = useStore();
    const { showToast } = useToast();
    const [email, setEmail] = useState(state.user?.email ?? '');
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!email.trim() || !subject.trim() || !message.trim()) {
            showToast('Please fill in all fields', 'error');
            return;
        }

        setIsSubmitting(true);

        // Mock submit delay
        await new Promise(r => setTimeout(r, 1000));

        showToast('Message sent! We\'ll respond within 24h.', 'success');
        setSubject('');
        setMessage('');
        setIsSubmitting(false);
    };

    const handleBack = () => {
        navigate('/chat/new');
    };

    return (
        <main className="flex-1 flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
            <AmbientGlow />

            <div className="z-10 w-full max-w-lg">
                {/* Back Button */}
                <button
                    onClick={handleBack}
                    className="flex items-center gap-2 text-text-dim hover:text-white transition-colors mb-8"
                >
                    <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                    <span className="text-sm">Back to Chat</span>
                </button>

                {/* Header */}
                <div className="text-center mb-8">
                    <div className="size-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-4">
                        <span className="material-symbols-outlined text-primary text-3xl">support_agent</span>
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-2">
                        Get <span className="text-primary">Help</span>
                    </h1>
                    <p className="text-text-dim">
                        Have questions? We're here to help.
                    </p>
                </div>

                {/* Contact Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Email */}
                    <div>
                        <label className="block text-sm font-medium text-text-dim mb-2">
                            Email
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="your@email.com"
                            className="w-full px-4 py-3 rounded-xl bg-surface-dark/60 border border-border-dark text-white placeholder-text-muted focus:border-primary/50 focus:outline-none transition-colors"
                        />
                    </div>

                    {/* Subject */}
                    <div>
                        <label className="block text-sm font-medium text-text-dim mb-2">
                            Subject
                        </label>
                        <select
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl bg-surface-dark/60 border border-border-dark text-white focus:border-primary/50 focus:outline-none transition-colors"
                        >
                            <option value="">Select a topic...</option>
                            <option value="billing">Billing & Subscription</option>
                            <option value="technical">Technical Issue</option>
                            <option value="feature">Feature Request</option>
                            <option value="feedback">General Feedback</option>
                            <option value="other">Other</option>
                        </select>
                    </div>

                    {/* Message */}
                    <div>
                        <label className="block text-sm font-medium text-text-dim mb-2">
                            Message
                        </label>
                        <textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="How can we help you?"
                            rows={5}
                            className="w-full px-4 py-3 rounded-xl bg-surface-dark/60 border border-border-dark text-white placeholder-text-muted focus:border-primary/50 focus:outline-none transition-colors resize-none"
                        />
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary to-[#b86c1f] text-black font-semibold shadow-glow-button hover:shadow-glow-button-hover transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? (
                            <>
                                <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
                                Sending...
                            </>
                        ) : (
                            <>
                                <span className="material-symbols-outlined text-[18px]">send</span>
                                Send Message
                            </>
                        )}
                    </button>
                </form>

                {/* FAQ Link */}
                <p className="text-center text-text-muted text-sm mt-6">
                    Check our <button onClick={() => navigate('/faq')} className="text-primary hover:underline">FAQ</button> for quick answers
                </p>
            </div>
        </main>
    );
}
