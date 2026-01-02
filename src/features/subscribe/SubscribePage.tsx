/**
 * Subscribe Page — Sanctum
 * 
 * Subscription selection with:
 * - Free tier (3 messages, Chat only)
 * - Monthly/Yearly toggle with correct pricing
 * - Plus and Pro plan cards
 * - Mock payment flow with loading state
 */

import { useState, type MouseEvent } from 'react';
import { useDispatch } from '../../state/store';
import { navigate } from '../../app/router';
import { AmbientGlow } from '../../ui/chrome';

type BillingPeriod = 'monthly' | 'yearly';
type PlanSelection = 'free' | 'plus' | 'pro';

// Pricing configuration
const PRICES = {
    plus: { monthly: 9, yearlyPerMonth: 7.5 },
    pro: { monthly: 19, yearlyPerMonth: 15 }
};

export function SubscribePage() {
    const dispatch = useDispatch();
    const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>('yearly');
    const [isProcessing, setIsProcessing] = useState(false);

    const handleSelectPlan = async (plan: PlanSelection, e: MouseEvent) => {
        e.preventDefault();

        if (isProcessing) return;

        setIsProcessing(true);

        // Mock payment processing delay (shorter for free)
        const delay = plan === 'free' ? 300 : 600 + Math.random() * 300;
        await new Promise(resolve => setTimeout(resolve, delay));

        // Set subscription plan
        dispatch({ type: 'SET_PLAN', payload: { plan } });

        // Guard will redirect to /chat/new
        navigate('/');
    };

    const getPrice = (plan: 'plus' | 'pro') => {
        const prices = PRICES[plan];
        return billingPeriod === 'yearly' ? prices.yearlyPerMonth : prices.monthly;
    };

    const getYearlyTotal = (plan: 'plus' | 'pro') => {
        return PRICES[plan].yearlyPerMonth * 12;
    };

    return (
        <main className="flex-1 flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
            <AmbientGlow />

            <div className="layout-content-container flex flex-col max-w-[1200px] w-full gap-8 z-10">
                <div className="flex flex-col items-center text-center gap-4 mb-4">
                    <h1 className="text-white text-4xl sm:text-5xl font-bold leading-tight tracking-tight">
                        Choose Your <span className="text-primary drop-shadow-glow-primary">Plan</span>
                    </h1>
                    <p className="text-text-dim text-lg font-normal max-w-lg">
                        Start free or unlock the full Sanctum experience.
                    </p>
                </div>

                <div className="flex justify-center mb-6">
                    <div className="flex items-center justify-center rounded-full bg-surface-dark border border-border-dark p-1.5 relative shadow-inner shadow-black/40">
                        <label className={`cursor-pointer relative z-10 px-6 py-2 rounded-full transition-all duration-300 text-sm font-semibold ${billingPeriod === 'monthly'
                            ? 'bg-[#2c241b] shadow-[0_2px_10px_rgba(0,0,0,0.3)] text-primary border border-primary/20'
                            : 'text-text-dim hover:text-white'
                            }`}>
                            <span>Monthly</span>
                            <input
                                className="invisible w-0 absolute"
                                name="billing"
                                type="radio"
                                value="Monthly"
                                checked={billingPeriod === 'monthly'}
                                onChange={() => setBillingPeriod('monthly')}
                            />
                        </label>
                        <label className={`cursor-pointer relative z-10 px-6 py-2 rounded-full transition-all duration-300 text-sm font-semibold ${billingPeriod === 'yearly'
                            ? 'bg-[#2c241b] shadow-[0_2px_10px_rgba(0,0,0,0.3)] text-primary border border-primary/20'
                            : 'text-text-dim hover:text-white'
                            }`}>
                            <span className="flex items-center gap-2">
                                Yearly
                                <span className="hidden sm:inline-block bg-primary/20 text-primary-hover text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Save 20%</span>
                            </span>
                            <input
                                className="invisible w-0 absolute"
                                name="billing"
                                type="radio"
                                value="Yearly"
                                checked={billingPeriod === 'yearly'}
                                onChange={() => setBillingPeriod('yearly')}
                            />
                        </label>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                    {/* Free Card */}
                    <div className="group relative flex flex-col gap-6 rounded-2xl border border-border-dark bg-surface-dark/40 backdrop-blur-sm p-8 transition-all duration-300 hover:border-primary/20 hover:bg-surface-dark/50">
                        <div className="flex flex-col gap-2">
                            <h3 className="text-white text-xl font-bold">Free</h3>
                            <div className="flex items-baseline gap-1">
                                <span className="text-white text-5xl font-bold tracking-tight">€0</span>
                            </div>
                            <p className="text-text-dim text-sm mt-2">Try Sanctum with a limited experience.</p>
                        </div>
                        <div className="h-px bg-border-dark w-full my-2"></div>
                        <div className="flex flex-col gap-4 flex-1">
                            <div className="flex items-center gap-3 text-sm text-text-dim">
                                <span className="material-symbols-outlined text-primary text-[20px]">check_circle</span>
                                <span>3 messages total</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-text-dim">
                                <span className="material-symbols-outlined text-primary text-[20px]">check_circle</span>
                                <span>Chat mode only</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-text-dim">
                                <span className="material-symbols-outlined text-primary text-[20px]">check_circle</span>
                                <span>Standard model</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-text-muted">
                                <span className="material-symbols-outlined text-[20px]">lock</span>
                                <span>Code Interpreter</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-text-muted">
                                <span className="material-symbols-outlined text-[20px]">lock</span>
                                <span>Image Generation</span>
                            </div>
                        </div>
                        <button
                            onClick={(e) => handleSelectPlan('free', e)}
                            disabled={isProcessing}
                            className="w-full cursor-pointer rounded-full h-12 px-6 bg-transparent border border-border-dark hover:border-primary/50 text-text-dim hover:text-white transition-all duration-200 text-sm font-bold tracking-wide mt-auto disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isProcessing ? 'Processing...' : 'Start Free'}
                        </button>
                    </div>

                    {/* Plus Card */}
                    <div className="group relative flex flex-col gap-6 rounded-2xl border border-border-dark bg-surface-dark/40 backdrop-blur-sm p-8 transition-all duration-300 hover:border-primary/30 hover:bg-surface-dark/60">
                        <div className="flex flex-col gap-2">
                            <h3 className="text-white text-xl font-bold">Plus</h3>
                            <div className="flex items-baseline gap-1">
                                <span className="text-white text-5xl font-bold tracking-tight">€{getPrice('plus')}</span>
                                <span className="text-text-dim text-base font-medium">/mo</span>
                            </div>
                            {billingPeriod === 'yearly' && (
                                <p className="text-primary/70 text-xs">€{getYearlyTotal('plus')} billed yearly</p>
                            )}
                            <p className="text-text-dim text-sm mt-2">Perfect for individuals getting started.</p>
                        </div>
                        <div className="h-px bg-border-dark w-full my-2"></div>
                        <div className="flex flex-col gap-4 flex-1">
                            <div className="flex items-center gap-3 text-sm text-text-dim">
                                <span className="material-symbols-outlined text-primary text-[20px]">check_circle</span>
                                <span>Unlimited Chat</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-text-dim">
                                <span className="material-symbols-outlined text-primary text-[20px]">check_circle</span>
                                <span>Code Interpreter</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-text-dim">
                                <span className="material-symbols-outlined text-primary text-[20px]">check_circle</span>
                                <span>Ghost Mode Access</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-text-dim">
                                <span className="material-symbols-outlined text-primary text-[20px]">check_circle</span>
                                <span>Standard Speed</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-text-muted">
                                <span className="material-symbols-outlined text-[20px]">lock</span>
                                <span>Image Generation</span>
                            </div>
                        </div>
                        <button
                            onClick={(e) => handleSelectPlan('plus', e)}
                            disabled={isProcessing}
                            className="w-full cursor-pointer rounded-full h-12 px-6 bg-transparent border border-border-dark hover:border-primary text-white hover:text-primary transition-all duration-200 text-sm font-bold tracking-wide mt-auto disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isProcessing ? 'Processing...' : 'Select Plus'}
                        </button>
                    </div>

                    {/* Pro Card */}
                    <div className="group relative flex flex-col gap-6 rounded-2xl border border-primary/50 bg-[#1a1510] p-8 shadow-glow-card transition-all duration-300 hover:shadow-glow-card-hover hover:border-primary transform hover:-translate-y-1">
                        <div className="absolute -top-3 right-8 bg-primary text-black text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-glow-badge">
                            Most Popular
                        </div>
                        <div className="flex flex-col gap-2">
                            <h3 className="text-white text-xl font-bold flex items-center gap-2">
                                Pro
                                <span className="material-symbols-outlined text-primary text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>bolt</span>
                            </h3>
                            <div className="flex items-baseline gap-1">
                                <span className="text-white text-5xl font-bold tracking-tight">€{getPrice('pro')}</span>
                                <span className="text-text-dim text-base font-medium">/mo</span>
                            </div>
                            {billingPeriod === 'yearly' && (
                                <p className="text-primary/70 text-xs">€{getYearlyTotal('pro')} billed yearly</p>
                            )}
                            <p className="text-text-dim text-sm mt-2">Maximum power for serious creators.</p>
                        </div>
                        <div className="h-px bg-border-dark w-full my-2 opacity-50"></div>
                        <div className="flex flex-col gap-4 flex-1">
                            <div className="flex items-center gap-3 text-sm text-white font-medium">
                                <span className="material-symbols-outlined text-primary text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                                <span>Everything in Plus</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-white font-medium">
                                <span className="material-symbols-outlined text-primary text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                                <span>Image Generation (DALL-E 3)</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-white font-medium">
                                <span className="material-symbols-outlined text-primary text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                                <span>Priority Speed</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-white font-medium">
                                <span className="material-symbols-outlined text-primary text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                                <span>Early Access Features</span>
                            </div>
                        </div>
                        <button
                            onClick={(e) => handleSelectPlan('pro', e)}
                            disabled={isProcessing}
                            className="w-full cursor-pointer rounded-full h-12 px-6 bg-gradient-to-r from-primary to-[#b86c1f] hover:to-primary text-black shadow-glow-button hover:shadow-glow-button-hover transition-all duration-300 text-sm font-bold tracking-wide mt-auto border border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isProcessing ? 'Processing...' : 'Upgrade to Pro'}
                        </button>
                    </div>
                </div>

                <div className="mt-8 text-center flex flex-col items-center gap-2 opacity-60 hover:opacity-100 transition-opacity">
                    <p className="text-text-dim text-xs font-normal flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px]">lock</span>
                        End-to-end encrypted. Secured by Stripe.
                    </p>
                    <div className="flex gap-4 mt-2">
                        <a className="text-text-dim text-xs hover:text-primary hover:underline" href="#">Terms of Service</a>
                        <a className="text-text-dim text-xs hover:text-primary hover:underline" href="#">Privacy Policy</a>
                    </div>
                </div>
            </div>
        </main>
    );
}
