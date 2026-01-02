/**
 * Settings Modal — Sanctum
 * 
 * Simplified tabbed settings modal with:
 * - Account: User info, logout
 * - Billing: Current plan, cancel, upgrade
 * - Privacy: Export data, clear history
 */

import { useState } from 'react';
import { useStore, useDispatch } from '../../state/store';
import { navigate } from '../../app/router';
import { ModalBase } from './ModalBase';
import { useToast } from '../toast/ToastHost';

type SettingsTab = 'account' | 'billing' | 'privacy';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const TABS: { id: SettingsTab; label: string; icon: string }[] = [
    { id: 'account', label: 'Account', icon: 'person' },
    { id: 'billing', label: 'Billing', icon: 'credit_card' },
    { id: 'privacy', label: 'Privacy', icon: 'shield' },
];

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
    const state = useStore();
    const dispatch = useDispatch();
    const { showToast } = useToast();
    const [activeTab, setActiveTab] = useState<SettingsTab>('account');
    const [showCancelConfirm, setShowCancelConfirm] = useState(false);

    const { user, subscription, settings, threads } = state;

    const handleExportData = () => {
        const exportData = {
            user,
            settings,
            threads: threads.filter(t => !t.ghost),
            exportedAt: new Date().toISOString(),
        };

        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sanctum-export-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        showToast('Data exported successfully', 'success');
    };

    const handleClearHistory = () => {
        dispatch({ type: 'CLEAR_HISTORY' });
        showToast('History cleared', 'success');
    };

    const handleCancelSubscription = () => {
        dispatch({ type: 'SET_PLAN', payload: { plan: 'none' } });
        showToast('Subscription cancelled', 'info');
        setShowCancelConfirm(false);
    };

    const handleUpgrade = () => {
        onClose();
        navigate('/subscribe');
    };

    const handleLogout = () => {
        dispatch({ type: 'LOGOUT' });
        onClose();
        navigate('/auth');
    };

    return (
        <ModalBase isOpen={isOpen} onClose={onClose} size="xl" title="Settings">
            <div className="flex min-h-[400px]">
                {/* Sidebar Tabs */}
                <div className="w-48 border-r border-border-dark p-2">
                    {TABS.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all duration-200 ${activeTab === tab.id
                                ? 'bg-primary/10 text-primary border border-primary/20'
                                : 'text-text-dim hover:text-white hover:bg-surface-dark'
                                }`}
                        >
                            <span className="material-symbols-outlined text-[20px]">{tab.icon}</span>
                            <span className="text-sm font-medium">{tab.label}</span>
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="flex-1 p-6 overflow-y-auto">
                    {activeTab === 'account' && (
                        <AccountTab user={user} onLogout={handleLogout} />
                    )}

                    {activeTab === 'billing' && (
                        <BillingTab
                            subscription={subscription}
                            showCancelConfirm={showCancelConfirm}
                            onShowCancelConfirm={setShowCancelConfirm}
                            onCancel={handleCancelSubscription}
                            onUpgrade={handleUpgrade}
                        />
                    )}

                    {activeTab === 'privacy' && (
                        <PrivacyTab
                            threadCount={threads.filter(t => !t.ghost).length}
                            onExport={handleExportData}
                            onClearHistory={handleClearHistory}
                        />
                    )}
                </div>
            </div>
        </ModalBase>
    );
}

// ============== Account Tab ==============

interface AccountTabProps {
    user: { id: string; email: string } | null;
    onLogout: () => void;
}

function AccountTab({ user, onLogout }: AccountTabProps) {
    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-semibold text-white mb-4">Account</h3>

                {user ? (
                    <div className="space-y-4">
                        <div className="flex items-center gap-4 p-4 rounded-xl bg-surface-dark/50 border border-border-dark">
                            <div className="size-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
                                <span className="material-symbols-outlined text-primary text-2xl">person</span>
                            </div>
                            <div>
                                <p className="text-white font-medium">{user.email}</p>
                                <p className="text-text-muted text-sm">User ID: {user.id}</p>
                            </div>
                        </div>

                        <button
                            onClick={onLogout}
                            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors"
                        >
                            <span className="material-symbols-outlined text-[18px]">logout</span>
                            <span className="text-sm font-medium">Sign Out</span>
                        </button>
                    </div>
                ) : (
                    <p className="text-text-muted">Not signed in</p>
                )}
            </div>
        </div>
    );
}

// ============== Billing Tab ==============

interface BillingTabProps {
    subscription: { plan: string; expiresAt: string | null };
    showCancelConfirm: boolean;
    onShowCancelConfirm: (show: boolean) => void;
    onCancel: () => void;
    onUpgrade: () => void;
}

function BillingTab({ subscription, showCancelConfirm, onShowCancelConfirm, onCancel, onUpgrade }: BillingTabProps) {
    const planLabels: Record<string, { name: string; price: string; color: string }> = {
        none: { name: 'None', price: '€0/mo', color: 'text-text-muted' },
        free: { name: 'Free', price: '€0/mo', color: 'text-text-muted' },
        plus: { name: 'Plus', price: '€9/mo', color: 'text-blue-400' },
        pro: { name: 'Pro', price: '€19/mo', color: 'text-primary' },
    };

    const plan = planLabels[subscription.plan] ?? planLabels.none;

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-semibold text-white mb-4">Billing</h3>

                {/* Current Plan */}
                <div className="p-4 rounded-xl bg-surface-dark/50 border border-border-dark space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-text-muted text-sm">Current Plan</p>
                            <p className={`text-xl font-bold ${plan.color}`}>{plan.name}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-text-muted text-sm">Price</p>
                            <p className="text-white font-semibold">{plan.price}</p>
                        </div>
                    </div>

                    {subscription.expiresAt && (
                        <p className="text-xs text-text-muted">
                            Renews on {new Date(subscription.expiresAt).toLocaleDateString()}
                        </p>
                    )}
                </div>

                {/* Actions */}
                <div className="flex gap-3 mt-4">
                    {subscription.plan !== 'pro' && (
                        <button
                            onClick={onUpgrade}
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-primary to-[#b86c1f] text-black font-semibold hover:shadow-glow-button transition-all"
                        >
                            <span className="material-symbols-outlined text-[18px]">rocket_launch</span>
                            Upgrade
                        </button>
                    )}

                    {!['none', 'free'].includes(subscription.plan) && !showCancelConfirm && (
                        <button
                            onClick={() => onShowCancelConfirm(true)}
                            className="px-4 py-3 rounded-xl border border-border-dark text-text-dim hover:text-white hover:border-red-500/30 transition-all"
                        >
                            Cancel Plan
                        </button>
                    )}
                </div>

                {/* Cancel Confirmation */}
                {showCancelConfirm && (
                    <div className="mt-4 p-4 rounded-xl border border-red-500/30 bg-red-500/5">
                        <p className="text-sm text-white mb-3">
                            Are you sure you want to cancel? You'll lose access to premium features.
                        </p>
                        <div className="flex gap-2">
                            <button
                                onClick={onCancel}
                                className="px-4 py-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors text-sm font-medium"
                            >
                                Yes, Cancel
                            </button>
                            <button
                                onClick={() => onShowCancelConfirm(false)}
                                className="px-4 py-2 rounded-lg border border-border-dark text-text-dim hover:text-white transition-colors text-sm"
                            >
                                Keep Plan
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

// ============== Privacy Tab ==============

interface PrivacyTabProps {
    threadCount: number;
    onExport: () => void;
    onClearHistory: () => void;
}

function PrivacyTab({ threadCount, onExport, onClearHistory }: PrivacyTabProps) {
    const [showClearConfirm, setShowClearConfirm] = useState(false);

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-semibold text-white mb-4">Privacy</h3>

                {/* Export Data */}
                <div className="p-4 rounded-xl bg-surface-dark/50 border border-border-dark mb-4">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-white font-medium">Export Your Data</p>
                            <p className="text-text-muted text-sm mt-1">
                                Download all your conversations and settings as JSON
                            </p>
                        </div>
                        <button
                            onClick={onExport}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border-dark text-text-dim hover:text-white hover:border-primary/30 transition-all"
                        >
                            <span className="material-symbols-outlined text-[18px]">download</span>
                            <span className="text-sm">Export</span>
                        </button>
                    </div>
                </div>

                {/* Clear History */}
                <div className="p-4 rounded-xl bg-surface-dark/50 border border-border-dark">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-white font-medium">Clear History</p>
                            <p className="text-text-muted text-sm mt-1">
                                Delete all {threadCount} saved conversations
                            </p>
                        </div>
                        {!showClearConfirm ? (
                            <button
                                onClick={() => setShowClearConfirm(true)}
                                disabled={threadCount === 0}
                                className="flex items-center gap-2 px-4 py-2 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <span className="material-symbols-outlined text-[18px]">delete</span>
                                <span className="text-sm">Clear</span>
                            </button>
                        ) : (
                            <div className="flex gap-2">
                                <button
                                    onClick={() => { onClearHistory(); setShowClearConfirm(false); }}
                                    className="px-4 py-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors text-sm font-medium"
                                >
                                    Confirm
                                </button>
                                <button
                                    onClick={() => setShowClearConfirm(false)}
                                    className="px-4 py-2 rounded-lg border border-border-dark text-text-dim hover:text-white transition-colors text-sm"
                                >
                                    Cancel
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
