/**
 * Context Menu — Sanctum
 * 
 * Floating menu for thread actions (rename, delete).
 * Appears on "⋯" click, closes on outside click.
 */

import { useEffect, useRef } from 'react';

interface MenuItem {
    icon: string;
    label: string;
    onClick: () => void;
    danger?: boolean;
}

interface ContextMenuProps {
    isOpen: boolean;
    onClose: () => void;
    items: MenuItem[];
    position?: { x: number; y: number };
}

export function ContextMenu({ isOpen, onClose, items, position }: ContextMenuProps) {
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return;

        const handleClickOutside = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                onClose();
            }
        };

        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEscape);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            ref={menuRef}
            className="absolute z-50 min-w-[160px] py-1.5 bg-surface-dark border border-border-dark rounded-lg shadow-xl"
            style={position ? { left: position.x, top: position.y } : { right: 0, top: '100%' }}
        >
            {items.map((item, index) => (
                <button
                    key={index}
                    onClick={() => {
                        item.onClick();
                        onClose();
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2 text-sm transition-colors duration-200 ${item.danger
                            ? 'text-red-400 hover:bg-red-500/10 hover:text-red-300'
                            : 'text-text-dim hover:bg-primary/10 hover:text-white'
                        }`}
                >
                    <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                    <span>{item.label}</span>
                </button>
            ))}
        </div>
    );
}
