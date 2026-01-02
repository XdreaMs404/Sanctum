/**
 * Markdown Lite — Sanctum
 * 
 * Lightweight markdown renderer for chat messages.
 * Supports: bold, italic, code, code blocks, links.
 */

import { useState } from 'react';
import { useToast } from '../toast/ToastHost';

interface MarkdownLiteProps {
    content: string;
}

export function MarkdownLite({ content }: MarkdownLiteProps) {
    const elements = parseMarkdown(content);

    return (
        <div className="prose prose-invert prose-sm max-w-none">
            {elements}
        </div>
    );
}

function parseMarkdown(content: string): React.ReactNode[] {
    const elements: React.ReactNode[] = [];

    // Split by code blocks first
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    let lastIndex = 0;
    let match;
    let key = 0;

    while ((match = codeBlockRegex.exec(content)) !== null) {
        // Text before code block
        if (match.index > lastIndex) {
            const textBefore = content.slice(lastIndex, match.index);
            elements.push(...parseInlineMarkdown(textBefore, key));
            key += 100;
        }

        // Code block
        const language = match[1] || 'text';
        const code = match[2].trim();
        elements.push(<CodeBlock key={`code-${key++}`} language={language} code={code} />);

        lastIndex = match.index + match[0].length;
    }

    // Remaining text after last code block
    if (lastIndex < content.length) {
        elements.push(...parseInlineMarkdown(content.slice(lastIndex), key));
    }

    return elements;
}

function parseInlineMarkdown(text: string, startKey: number): React.ReactNode[] {
    const elements: React.ReactNode[] = [];

    // Split into paragraphs
    const paragraphs = text.split(/\n\n+/);

    paragraphs.forEach((para, paraIndex) => {
        if (!para.trim()) return;

        const lines = para.split('\n');
        const lineElements: React.ReactNode[] = [];

        lines.forEach((line, lineIndex) => {
            if (!line.trim()) return;

            // Parse inline elements
            let processed = line;
            const inlineElements: React.ReactNode[] = [];
            let inlineKey = 0;

            // Bold **text**
            processed = processed.replace(/\*\*(.*?)\*\*/g, (_, text) => {
                const placeholder = `__BOLD_${inlineKey}__`;
                inlineElements.push(<strong key={`bold-${inlineKey++}`} className="font-semibold text-white">{text}</strong>);
                return placeholder;
            });

            // Italic *text*
            processed = processed.replace(/\*(.*?)\*/g, (_, text) => {
                const placeholder = `__ITALIC_${inlineKey}__`;
                inlineElements.push(<em key={`italic-${inlineKey++}`} className="italic">{text}</em>);
                return placeholder;
            });

            // Inline code `code`
            processed = processed.replace(/`([^`]+)`/g, (_, code) => {
                const placeholder = `__CODE_${inlineKey}__`;
                inlineElements.push(
                    <code key={`inline-${inlineKey++}`} className="px-1.5 py-0.5 rounded bg-surface-dark border border-border-dark text-primary text-xs font-mono">
                        {code}
                    </code>
                );
                return placeholder;
            });

            // Links [text](url)
            processed = processed.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, text, url) => {
                const placeholder = `__LINK_${inlineKey}__`;
                inlineElements.push(
                    <a key={`link-${inlineKey++}`} href={url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                        {text}
                    </a>
                );
                return placeholder;
            });

            // Build final line with placeholders replaced
            const parts = processed.split(/__(?:BOLD|ITALIC|CODE|LINK)_(\d+)__/);
            const finalElements: React.ReactNode[] = [];

            parts.forEach((part, i) => {
                if (i % 2 === 0) {
                    if (part) finalElements.push(part);
                } else {
                    const idx = parseInt(part, 10);
                    if (inlineElements[idx]) finalElements.push(inlineElements[idx]);
                }
            });

            lineElements.push(
                <span key={`line-${lineIndex}`}>
                    {finalElements}
                    {lineIndex < lines.length - 1 && <br />}
                </span>
            );
        });

        elements.push(
            <p key={`para-${startKey + paraIndex}`} className="mb-3 last:mb-0 leading-relaxed">
                {lineElements}
            </p>
        );
    });

    return elements;
}

interface CodeBlockProps {
    language: string;
    code: string;
}

function CodeBlock({ language, code }: CodeBlockProps) {
    const { showToast } = useToast();
    const [copied, setCopied] = useState(false);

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

    return (
        <div className="my-4 rounded-xl border border-border-dark overflow-hidden bg-[#0d0d0d]">
            <div className="flex items-center justify-between px-4 py-2 bg-surface-dark/50 border-b border-border-dark">
                <span className="text-xs text-text-muted font-medium uppercase">{language}</span>
                <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 text-xs text-text-muted hover:text-white transition-colors"
                >
                    <span className="material-symbols-outlined text-[14px]">
                        {copied ? 'check' : 'content_copy'}
                    </span>
                    {copied ? 'Copied' : 'Copy'}
                </button>
            </div>
            <pre className="p-4 overflow-x-auto">
                <code className="text-sm font-mono text-text-dim leading-relaxed whitespace-pre">
                    {code}
                </code>
            </pre>
        </div>
    );
}
