import React, { useRef, useEffect } from 'react';

interface Props {
    value: string;
    onChange: (value: string) => void;
    onNpcClick: (id: string) => void;
    placeholder?: string;
    className?: string;
    style?: React.CSSProperties;
}

/**
 * A custom rich text editor for notes that supports inline NPC chips.
 * Uses contentEditable for flexibility.
 */
export const RichNoteEditor: React.FC<Props> = ({
    value,
    onChange,
    onNpcClick,
    placeholder,
    style
}) => {
    const editorRef = useRef<HTMLDivElement>(null);

    // Sync external value to editor only if it differs significantly
    // (to avoid cursor jumping)
    useEffect(() => {
        if (editorRef.current && editorRef.current.innerHTML !== value) {
            editorRef.current.innerHTML = value || '';
        }
    }, [value]);

    const handleInput = () => {
        if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
        }
    };

    const handleEditorClick = (e: React.MouseEvent) => {
        const target = e.target as HTMLElement;
        const chip = target.closest('[data-npc-id]');
        if (chip) {
            const npcId = chip.getAttribute('data-npc-id');
            if (npcId) {
                e.preventDefault();
                e.stopPropagation();
                onNpcClick(npcId);
            }
        }
    };

    return (
        <div style={{ position: 'relative', width: '100%' }}>
            <div
                ref={editorRef}
                contentEditable
                onInput={handleInput}
                onClick={handleEditorClick}
                className="rich-note-editor"
                style={{
                    width: '100%',
                    minHeight: '140px',
                    background: 'rgba(0,0,0,0.25)',
                    border: '1px solid var(--color-gold-dim)',
                    borderRadius: '8px',
                    color: 'var(--color-text-warm)',
                    fontFamily: 'inherit',
                    fontSize: '0.85rem',
                    padding: '10px',
                    outline: 'none',
                    boxSizing: 'border-box',
                    lineHeight: 1.6,
                    overflowY: 'auto',
                    cursor: 'text',
                    ...style
                }}
            />
            {!value && placeholder && (
                <div style={{
                    position: 'absolute',
                    top: '10px',
                    left: '10px',
                    color: 'var(--color-text-muted)',
                    fontSize: '0.85rem',
                    pointerEvents: 'none',
                    fontStyle: 'italic'
                }}>
                    {placeholder}
                </div>
            )}
        </div>
    );
};

// Global styles for NPC mentions
export const NpcMentionStyles = () => (
    <style>{`
        .npc-mention {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            background: rgba(212, 175, 55, 0.2);
            border: 1px solid var(--color-gold-dim);
            border-radius: 4px;
            padding: 0 6px;
            color: var(--color-text-gold);
            font-weight: 700;
            cursor: pointer;
            user-select: none;
            margin: 0 2px;
            vertical-align: middle;
            font-size: 0.85em;
            box-decoration-break: clone;
            -webkit-box-decoration-break: clone;
            white-space: nowrap;
        }
        .npc-mention:hover {
            background: rgba(212, 175, 55, 0.35);
            box-shadow: 0 0 5px var(--color-gold-glow);
        }
        .npc-mention svg {
            color: var(--color-gold);
            flex-shrink: 0;
        }
    `}</style>
);

// Helper to insert an NPC chip at the current selection
export const insertNpcChip = (npcId: string, npcName: string) => {
    const selection = window.getSelection();
    if (!selection || !selection.rangeCount) return;

    const range = selection.getRangeAt(0);

    // Ensure we are inside an editor (optional check)
    if (!range.startContainer.parentElement?.closest('.rich-note-editor') &&
        !(range.startContainer as HTMLElement).classList?.contains('rich-note-editor')) {
        return;
    }

    range.deleteContents();

    const chip = document.createElement('span');
    chip.className = 'npc-mention';
    chip.setAttribute('data-npc-id', npcId);
    chip.setAttribute('contenteditable', 'false');
    chip.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 2px;"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
        ${npcName}
    `;

    range.insertNode(chip);

    // Move cursor after the chip
    const nextNode = document.createTextNode('\u00A0'); // Add a non-breaking space after
    chip.after(nextNode);

    range.setStartAfter(nextNode);
    range.setEndAfter(nextNode);
    selection.removeAllRanges();
    selection.addRange(range);

    // Trigger an input event to notify React
    const editor = chip.closest('.rich-note-editor');
    if (editor) {
        editor.dispatchEvent(new Event('input', { bubbles: true }));
    }
};
