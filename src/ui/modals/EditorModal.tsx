/**
 * Editor Modal — Sanctum
 * 
 * Full-screen code editor modal (no Monaco):
 * - Displays code with syntax highlighting (basic)
 * - Copy to clipboard
 * - Download as file
 * - Close button
 */

import { useState } from 'react';
import { useToast } from '../toast/ToastHost';

interface EditorModalProps {
    isOpen: boolean;
    onClose: () => void;
    code: string;
    language: string;
    filename?: string;
}

export function EditorModal({ isOpen, onClose, code, language, filename }: EditorModalProps) {
    const { showToast } = useToast();
    const [copied, setCopied] = useState(false);

    if (!isOpen) return null;

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            showToast('Copied to clipboard', 'success');
            setTimeout(() => setCopied(false), 2000);
        } catch {
            showToast('Failed to copy', 'error');
        }
    };

    const handleDownload = () => {
        const extension = getExtension(language);
        const name = filename ?? `code.${extension}`;
        const blob = new Blob([code], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast(`Downloaded ${name}`, 'success');
    };

    // Handle escape key
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape') {
            onClose();
        }
    };

    return (
        <div
            className="fixed inset-0 z-[100] flex flex-col bg-background-dark"
            onKeyDown={handleKeyDown}
            tabIndex={0}
        >
            {/* Header */}
            <header className="flex items-center justify-between px-6 py-4 border-b border-border-dark bg-surface-dark/50">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-[24px]">code</span>
                        <span className="text-white font-semibold">Code Editor</span>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-surface-dark border border-border-dark">
                        <span className="text-primary text-xs font-mono uppercase">{language}</span>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {/* Copy Button */}
                    <button
                        onClick={handleCopy}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border-dark hover:border-primary/30 bg-surface-dark/60 text-text-dim hover:text-white transition-all duration-200"
                    >
                        <span className="material-symbols-outlined text-[18px]">
                            {copied ? 'check' : 'content_copy'}
                        </span>
                        <span className="text-sm">{copied ? 'Copied' : 'Copy'}</span>
                    </button>

                    {/* Download Button */}
                    <button
                        onClick={handleDownload}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border-dark hover:border-primary/30 bg-surface-dark/60 text-text-dim hover:text-white transition-all duration-200"
                    >
                        <span className="material-symbols-outlined text-[18px]">download</span>
                        <span className="text-sm">Download</span>
                    </button>

                    {/* Close Button */}
                    <button
                        onClick={onClose}
                        className="flex items-center justify-center size-10 rounded-lg border border-border-dark hover:border-red-500/30 bg-surface-dark/60 text-text-dim hover:text-red-400 transition-all duration-200 ml-2"
                    >
                        <span className="material-symbols-outlined text-[20px]">close</span>
                    </button>
                </div>
            </header>

            {/* Code Area */}
            <div className="flex-1 overflow-auto p-6">
                <div className="max-w-5xl mx-auto">
                    <div className="rounded-xl border border-border-dark bg-[#0d0d0d] overflow-hidden">
                        {/* Line Numbers + Code */}
                        <div className="flex">
                            {/* Line Numbers */}
                            <div className="select-none px-4 py-4 text-right border-r border-border-dark bg-surface-dark/30">
                                {code.split('\n').map((_, i) => (
                                    <div key={i} className="text-xs text-text-muted font-mono leading-6">
                                        {i + 1}
                                    </div>
                                ))}
                            </div>

                            {/* Code */}
                            <pre className="flex-1 px-4 py-4 overflow-x-auto">
                                <code className="text-sm font-mono text-text-dim leading-6 whitespace-pre">
                                    {code}
                                </code>
                            </pre>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer className="px-6 py-3 border-t border-border-dark bg-surface-dark/50 flex items-center justify-between">
                <div className="text-xs text-text-muted">
                    {code.split('\n').length} lines • {code.length} characters
                </div>
                <div className="text-xs text-text-muted">
                    Press <kbd className="px-1.5 py-0.5 rounded bg-surface-dark border border-border-dark text-text-dim">Esc</kbd> to close
                </div>
            </footer>
        </div>
    );
}

function getExtension(language: string): string {
    const extensions: Record<string, string> = {
        typescript: 'ts',
        javascript: 'js',
        python: 'py',
        java: 'java',
        cpp: 'cpp',
        c: 'c',
        go: 'go',
        rust: 'rs',
        ruby: 'rb',
        php: 'php',
        swift: 'swift',
        kotlin: 'kt',
        html: 'html',
        css: 'css',
        json: 'json',
        yaml: 'yaml',
        sql: 'sql',
        bash: 'sh',
        shell: 'sh',
    };
    return extensions[language.toLowerCase()] ?? 'txt';
}
