/**
 * FAQ Page — Sanctum
 * 
 * Frequently Asked Questions page with expandable items
 */

import { useState } from 'react';
import { AmbientGlow } from '../../ui/chrome';
import { navigate } from '../../app/router';

interface FaqItem {
    question: string;
    answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
    {
        question: "What is Sanctum?",
        answer: "Sanctum is your private AI assistant. It's designed to help you with everyday tasks, coding, reasoning, and more — all while keeping your conversations private and secure."
    },
    {
        question: "What plans are available?",
        answer: "We offer three plans: Free (3 messages), Plus (€9/month with unlimited chat and code mode), and Pro (€19/month with all features including image generation)."
    },
    {
        question: "What is Ghost Mode?",
        answer: "Ghost Mode ensures your conversation won't be saved to history. When enabled, messages are deleted when you close the tab — perfect for sensitive discussions."
    },
    {
        question: "How do I upgrade my plan?",
        answer: "You can upgrade anytime by clicking on your profile or visiting the Settings > Billing section. Changes take effect immediately."
    },
    {
        question: "Can I export my conversations?",
        answer: "Yes! Go to Settings > Privacy and click 'Export Data' to download all your conversations as a JSON file."
    },
    {
        question: "What AI models are available?",
        answer: "We offer Sanctum (fast everyday assistant), Sanctum Pro (deep reasoning & analysis), and Vision (image understanding). Model availability depends on your plan."
    },
    {
        question: "Is my data secure?",
        answer: "Absolutely. Your conversations are encrypted and private. We don't share your data with third parties, and you can delete your history at any time."
    },
    {
        question: "How do I cancel my subscription?",
        answer: "Go to Settings > Billing and click 'Cancel Plan'. You'll keep access until the end of your billing period."
    },
];

export function FaqPage() {
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    const handleBack = () => {
        navigate('/help');
    };

    const toggleItem = (index: number) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <main className="flex-1 flex flex-col py-12 px-4 sm:px-6 lg:px-8 relative overflow-y-auto">
            <AmbientGlow />

            <div className="z-10 w-full max-w-2xl mx-auto">
                {/* Back Button */}
                <button
                    onClick={handleBack}
                    className="flex items-center gap-2 text-text-dim hover:text-white transition-colors mb-8"
                >
                    <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                    <span className="text-sm">Back to Help</span>
                </button>

                {/* Header */}
                <div className="text-center mb-10">
                    <div className="size-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-4">
                        <span className="material-symbols-outlined text-primary text-3xl">help</span>
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-2">
                        Frequently Asked <span className="text-primary">Questions</span>
                    </h1>
                    <p className="text-text-dim">
                        Find answers to common questions about Sanctum
                    </p>
                </div>

                {/* FAQ Items */}
                <div className="space-y-3">
                    {FAQ_ITEMS.map((item, index) => (
                        <div
                            key={index}
                            className="rounded-xl bg-surface-dark/60 border border-border-dark overflow-hidden"
                        >
                            <button
                                onClick={() => toggleItem(index)}
                                className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-surface-dark/80 transition-colors"
                            >
                                <span className="text-white font-medium pr-4">{item.question}</span>
                                <span className="material-symbols-outlined text-text-muted flex-shrink-0">
                                    {openIndex === index ? 'expand_less' : 'expand_more'}
                                </span>
                            </button>
                            {openIndex === index && (
                                <div className="px-5 pb-4 pt-0">
                                    <p className="text-text-dim text-sm leading-relaxed">
                                        {item.answer}
                                    </p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Contact CTA */}
                <div className="mt-10 text-center">
                    <p className="text-text-muted text-sm mb-4">
                        Still need help?
                    </p>
                    <button
                        onClick={handleBack}
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary hover:bg-primary/20 transition-colors"
                    >
                        <span className="material-symbols-outlined text-[18px]">mail</span>
                        Contact Support
                    </button>
                </div>
            </div>
        </main>
    );
}
