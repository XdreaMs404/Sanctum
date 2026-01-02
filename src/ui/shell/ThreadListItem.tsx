/**
 * Thread List Item — Sanctum
 * 
 * Single thread entry in sidebar history.
 * Shows title, hover actions (⋯), rename/delete menu.
 */

import { useState, useRef } from 'react';
import { ContextMenu } from '../menus/ContextMenu';

interface ThreadListItemProps {
    id: string;
    title: string;
    isActive: boolean;
    onClick: () => void;
    onRename: (newTitle: string) => void;
    onDelete: () => void;
}

export function ThreadListItem({
    id: _id,
    title,
    isActive,
    onClick,
    onRename,
    onDelete
}: ThreadListItemProps) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [isRenaming, setIsRenaming] = useState(false);
    const [renameValue, setRenameValue] = useState(title);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleRename = () => {
        setIsRenaming(true);
        setTimeout(() => inputRef.current?.select(), 0);
    };

    const handleRenameSubmit = () => {
        if (renameValue.trim() && renameValue !== title) {
            onRename(renameValue.trim());
        } else {
            setRenameValue(title);
        }
        setIsRenaming(false);
    };

    const handleRenameKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleRenameSubmit();
        } else if (e.key === 'Escape') {
            setRenameValue(title);
            setIsRenaming(false);
        }
    };

    const menuItems = [
        { icon: 'edit', label: 'Rename', onClick: handleRename },
        { icon: 'delete', label: 'Delete', onClick: onDelete, danger: true },
    ];

    return (
        <div
            className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all duration-200 ${isActive
                ? 'bg-primary/10 border border-primary/20'
                : 'hover:bg-surface-dark/80 border border-transparent'
                }`}
            onClick={!isRenaming ? onClick : undefined}
        >
            {isRenaming ? (
                <input
                    ref={inputRef}
                    type="text"
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    onBlur={handleRenameSubmit}
                    onKeyDown={handleRenameKeyDown}
                    className="flex-1 bg-transparent border-b border-primary text-white text-sm focus:outline-none"
                    autoFocus
                />
            ) : (
                <span className={`flex-1 text-sm truncate transition-colors duration-200 ${isActive ? 'text-white font-medium' : 'text-text-dim group-hover:text-white'
                    }`}>
                    {title}
                </span>
            )}

            {!isRenaming && (
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        setMenuOpen(!menuOpen);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-primary/10 text-text-muted hover:text-primary transition-all duration-200"
                >
                    <span className="material-symbols-outlined text-[18px]">more_horiz</span>
                </button>
            )}

            <ContextMenu
                isOpen={menuOpen}
                onClose={() => setMenuOpen(false)}
                items={menuItems}
            />
        </div>
    );
}
