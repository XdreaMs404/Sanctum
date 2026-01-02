/**
 * Attachment Chips — Sanctum
 * 
 * Display attached files as removable chips with tiny bounce animation.
 */

interface Attachment {
    id: string;
    name: string;
    type: 'image' | 'pdf';
    size: number;
}

interface AttachmentChipsProps {
    attachments: Attachment[];
    onRemove: (id: string) => void;
}

export function AttachmentChips({ attachments, onRemove }: AttachmentChipsProps) {
    if (attachments.length === 0) return null;

    return (
        <div className="flex flex-wrap gap-2 mb-3">
            {attachments.map((attachment) => (
                <div
                    key={attachment.id}
                    className="group flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-sm animate-chip-bounce"
                >
                    <span className="material-symbols-outlined text-primary text-[16px]">
                        {attachment.type === 'image' ? 'image' : 'picture_as_pdf'}
                    </span>
                    <span className="text-text-dim max-w-[120px] truncate">{attachment.name}</span>
                    <span className="text-text-muted text-xs">
                        {formatFileSize(attachment.size)}
                    </span>
                    <button
                        onClick={() => onRemove(attachment.id)}
                        className="ml-1 p-0.5 rounded-full hover:bg-primary/20 text-text-muted hover:text-primary transition-colors duration-200"
                    >
                        <span className="material-symbols-outlined text-[14px]">close</span>
                    </button>
                </div>
            ))}
        </div>
    );
}

function formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

export type { Attachment };
