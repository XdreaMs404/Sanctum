import React from 'react';
import { navigate } from '../../app/router';

/**
 * TopHeader - Header commun à toutes les pages
 * Reprend exactement le design des références auth/subscribe
 */
export const TopHeader: React.FC = () => {
    const handleHelp = () => {
        navigate('/help');
    };

    return (
        <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-b-border-dark px-10 py-5 bg-background-dark/90 backdrop-blur-md sticky top-0 z-50">
            <div className="flex items-center gap-4 text-white">
                {/* Logo Sanctum */}
                <div className="size-7">
                    <img src="/logos/sanctum-ultimate-logo.svg" alt="Sanctum" className="w-full h-full" />
                </div>
                <h2 className="text-white text-xl font-bold leading-tight tracking-wide">Sanctum</h2>
            </div>

            <div className="flex items-center gap-4">
                <button
                    onClick={handleHelp}
                    className="hidden sm:flex text-text-dim hover:text-white text-sm font-medium transition-colors"
                >
                    Help
                </button>
                <div className="size-8 rounded-full bg-surface-dark border border-border-dark flex items-center justify-center text-text-dim hover:text-primary transition-colors cursor-pointer">
                    <span className="material-symbols-outlined text-lg">person</span>
                </div>
            </div>
        </header>
    );
};
