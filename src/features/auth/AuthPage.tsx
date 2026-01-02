/**
 * Auth Page — Sanctum
 * 
 * Pixel-perfect implementation of auth_reference.html
 * Features:
 * - Login/Sign Up toggle (pill style)
 * - Sign Up selected by default
 * - Terms modal requirement
 * - Mock authentication on submit
 */

import { useState, type FormEvent } from 'react';
import { useDispatch } from '../../state/store';
import { navigate } from '../../app/router';
import { AmbientGlow } from '../../ui/chrome';
import { TermsModal } from '../../ui/modals/TermsModal';

type AuthMode = 'login' | 'signup';

export function AuthPage() {
    const dispatch = useDispatch();
    const [mode, setMode] = useState<AuthMode>('signup');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [termsAgreed, setTermsAgreed] = useState(false);
    const [showTermsModal, setShowTermsModal] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        // Validation
        if (!email || !password) return;
        if (mode === 'signup' && password !== confirmPassword) {
            alert('Passwords do not match');
            return;
        }
        if (mode === 'signup' && !termsAgreed) {
            setShowTermsModal(true);
            return;
        }

        setIsLoading(true);

        // Mock auth delay
        await new Promise(resolve => setTimeout(resolve, 500));

        // Mock user
        const mockUser = {
            id: `user-${Date.now()}`,
            email,
        };

        // Dispatch login action
        dispatch({ type: 'LOGIN', payload: { user: mockUser } });

        // Guard will redirect to /subscribe (no subscription yet)
        navigate('/');
    };

    const handleTermsAgree = () => {
        setTermsAgreed(true);
        setShowTermsModal(false);
    };

    return (
        <>
            <main className="flex-1 flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
                <AmbientGlow />

                <div className="layout-content-container flex flex-col max-w-[480px] w-full gap-8 z-10">
                    <div className="flex flex-col items-center text-center gap-4 mb-4">
                        <h1 className="text-white text-4xl sm:text-5xl font-bold leading-tight tracking-tight">
                            Welcome to <span className="text-primary drop-shadow-glow-primary">Sanctum</span>
                        </h1>
                        <p className="text-text-dim text-lg font-normal max-w-lg">
                            Your secure gateway to AI-powered creation.
                        </p>
                    </div>

                    <div className="flex justify-center mb-6">
                        <div className="flex items-center justify-center rounded-full bg-surface-dark border border-border-dark p-1.5 relative shadow-inner shadow-black/40">
                            <label className={`cursor-pointer relative z-10 px-6 py-2 rounded-full transition-all duration-300 text-sm font-semibold ${mode === 'login'
                                ? 'bg-[#2c241b] shadow-[0_2px_10px_rgba(0,0,0,0.3)] text-primary border border-primary/20'
                                : 'text-text-dim hover:text-white'
                                }`}>
                                <span>Login</span>
                                <input
                                    className="invisible w-0 absolute"
                                    name="auth-mode"
                                    type="radio"
                                    value="login"
                                    checked={mode === 'login'}
                                    onChange={() => setMode('login')}
                                />
                            </label>
                            <label className={`cursor-pointer relative z-10 px-6 py-2 rounded-full transition-all duration-300 text-sm font-semibold ${mode === 'signup'
                                ? 'bg-[#2c241b] shadow-[0_2px_10px_rgba(0,0,0,0.3)] text-primary border border-primary/20'
                                : 'text-text-dim hover:text-white'
                                }`}>
                                <span className="flex items-center gap-2">Sign Up</span>
                                <input
                                    className="invisible w-0 absolute"
                                    name="auth-mode"
                                    type="radio"
                                    value="signup"
                                    checked={mode === 'signup'}
                                    onChange={() => setMode('signup')}
                                />
                            </label>
                        </div>
                    </div>

                    <div className="flex justify-center">
                        <div className="group relative flex flex-col gap-6 rounded-2xl border border-primary/50 bg-[#1a1510] p-8 shadow-glow-card transition-all duration-300 hover:shadow-glow-card-hover hover:border-primary transform hover:-translate-y-1 w-full max-w-md">
                            {mode === 'signup' && (
                                <div className="absolute -top-3 right-8 bg-primary text-black text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-glow-badge">
                                    Join Now
                                </div>
                            )}

                            <div className="flex flex-col gap-4">
                                <h3 className="text-white text-xl font-bold">
                                    {mode === 'signup' ? 'Create your account' : 'Welcome back'}
                                </h3>

                                <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
                                    <div className="flex flex-col gap-2">
                                        <label className="text-text-dim text-sm font-medium" htmlFor="email-input">
                                            Email Address
                                        </label>
                                        <input
                                            className="w-full rounded-md border border-border-dark bg-surface-dark px-4 py-2 text-white placeholder-text-muted focus:border-primary focus:ring-primary text-sm"
                                            id="email-input"
                                            name="email"
                                            placeholder="you@example.com"
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <label className="text-text-dim text-sm font-medium" htmlFor="password-input">
                                            Password
                                        </label>
                                        <input
                                            className="w-full rounded-md border border-border-dark bg-surface-dark px-4 py-2 text-white placeholder-text-muted focus:border-primary focus:ring-primary text-sm"
                                            id="password-input"
                                            name="password"
                                            placeholder="Minimum 8 characters"
                                            type="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            required
                                        />
                                    </div>

                                    {mode === 'signup' && (
                                        <div className="flex flex-col gap-2">
                                            <label className="text-text-dim text-sm font-medium" htmlFor="confirm-password-input">
                                                Confirm Password
                                            </label>
                                            <input
                                                className="w-full rounded-md border border-border-dark bg-surface-dark px-4 py-2 text-white placeholder-text-muted focus:border-primary focus:ring-primary text-sm"
                                                id="confirm-password-input"
                                                name="confirm-password"
                                                placeholder="Confirm your password"
                                                type="password"
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                required
                                            />
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={isLoading || (mode === 'signup' && !termsAgreed)}
                                        className="w-full cursor-pointer rounded-full h-12 px-6 bg-gradient-to-r from-primary to-[#b86c1f] hover:to-primary text-black shadow-glow-button hover:shadow-glow-button-hover transition-all duration-300 text-sm font-bold tracking-wide mt-2 border border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isLoading ? 'Loading...' : mode === 'signup' ? 'Create Account' : 'Sign In'}
                                    </button>

                                    {mode === 'signup' && !termsAgreed && (
                                        <p className="text-text-muted text-xs text-center">
                                            You must agree to the Terms of Service to create an account.{' '}
                                            <button
                                                type="button"
                                                onClick={() => setShowTermsModal(true)}
                                                className="text-primary hover:underline"
                                            >
                                                Read Terms
                                            </button>
                                        </p>
                                    )}
                                </form>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 text-center flex flex-col items-center gap-2 opacity-60 hover:opacity-100 transition-opacity">
                        <p className="text-text-dim text-xs font-normal flex items-center gap-2">
                            <span className="material-symbols-outlined text-[16px]">lock</span>
                            Your privacy is our priority.
                        </p>
                        <div className="flex gap-4 mt-2">
                            <button
                                onClick={() => setShowTermsModal(true)}
                                className="text-text-dim text-xs hover:text-primary hover:underline"
                            >
                                Terms of Service
                            </button>
                            <a className="text-text-dim text-xs hover:text-primary hover:underline" href="#">
                                Privacy Policy
                            </a>
                        </div>
                    </div>
                </div>
            </main>

            <TermsModal
                isOpen={showTermsModal}
                onClose={() => setShowTermsModal(false)}
                onAgree={handleTermsAgree}
            />
        </>
    );
}
