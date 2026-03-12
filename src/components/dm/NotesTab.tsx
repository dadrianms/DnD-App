import React, { useState } from 'react';
import { Plus, Trash2, CheckSquare, Square, Clock, Package, StickyNote, MapPin, BookOpen, ChevronDown, ChevronUp, Save, Link, X, Pencil, UserPlus } from 'lucide-react';
import type { NpcEntry } from './NpcCard';
import { RichNoteEditor, NpcMentionStyles, insertNpcChip } from './RichNoteEditor';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TodoItem {
    id: string;
    text: string;
    done: boolean;
}

export interface LootItem {
    id: string;
    item: string;
    qty: string;
    assignedTo: string;
    notes: string;
}

export interface TimelineEvent {
    id: string;
    title: string;
    turn: string;
    description: string;
}

export interface SavedSession {
    id: string;
    title: string;
    date: string; // ISO date string
    content: string;
    linkedNpcIds?: string[];
}

export interface NotesData {
    sessionDraft: string;
    savedSessions: SavedSession[];
    placesDraft: string;
    savedPlaces: SavedSession[];
    plotsDraft: string;
    savedPlots: SavedSession[];
    todos: TodoItem[];
    loot: LootItem[];
    timeline: TimelineEvent[];
}

export const defaultNotesData = (): NotesData => ({
    sessionDraft: '',
    savedSessions: [],
    placesDraft: '',
    savedPlaces: [],
    plotsDraft: '',
    savedPlots: [],
    todos: [],
    loot: [],
    timeline: [],
});

// ─── Sub-styles ────────────────────────────────────────────────────────────────

const sectionHeader: React.CSSProperties = {
    fontFamily: 'var(--font-header)',
    color: 'var(--color-gold)',
    fontSize: '1rem',
    marginBottom: '10px',
    borderBottom: '1px solid var(--color-gold-dim)',
    paddingBottom: '6px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
};

const smallBtn: React.CSSProperties = {
    background: 'linear-gradient(135deg, var(--color-wood-mid), var(--color-wood-dark))',
    border: '1px solid var(--color-gold-dim)',
    borderRadius: '6px',
    color: 'var(--color-gold)',
    cursor: 'pointer',
    padding: '4px 10px',
    fontSize: '0.72rem',
    fontFamily: 'var(--font-header)',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
};

const dangerBtn: React.CSSProperties = {
    ...smallBtn,
    color: 'var(--color-blood)',
    border: '1px solid var(--color-blood)',
};

const saveBtn: React.CSSProperties = {
    background: 'linear-gradient(135deg, #2e4d2e, #1a2e1a)',
    border: '1.5px solid var(--color-gold-dim)',
    borderRadius: '6px',
    color: 'var(--color-gold)',
    cursor: 'pointer',
    padding: '6px 14px',
    fontSize: '0.78rem',
    fontFamily: 'var(--font-header)',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
};

const tableInput: React.CSSProperties = {
    background: 'transparent',
    border: 'none',
    borderBottom: '1px solid var(--color-gold-dim)',
    color: 'var(--color-text-warm)',
    fontSize: '0.8rem',
    outline: 'none',
    width: '100%',
    fontFamily: 'inherit',
    padding: '2px 4px',
};

const labelStyle: React.CSSProperties = {
    fontSize: '0.65rem',
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
};

interface Props {
    notes: NotesData;
    onChange: (updated: NotesData) => void;
    npcs: NpcEntry[];
    onOpenNpc: (id: string) => void;
    onAddNpc: (npc: NpcEntry) => void;
    onShowToast?: (message: string) => void;
}

type MainTab = 'session' | 'places' | 'plots' | 'todos' | 'loot' | 'timeline';

const mainTabs: { id: MainTab; label: string; icon: React.ReactNode }[] = [
    { id: 'session', label: 'Sesión', icon: <StickyNote size={13} /> },
    { id: 'places', label: 'Lugares', icon: <MapPin size={13} /> },
    { id: 'plots', label: 'Tramas', icon: <BookOpen size={13} /> },
    { id: 'todos', label: 'Tareas', icon: <CheckSquare size={13} /> },
    { id: 'loot', label: 'Botín', icon: <Package size={13} /> },
    { id: 'timeline', label: 'Cronología', icon: <Clock size={13} /> },
];

export const NotesTab: React.FC<Props> = ({ notes, onChange, npcs, onOpenNpc, onAddNpc, onShowToast }) => {
    const [activeTab, setActiveTab] = useState<MainTab>('session');
    const [sessionTitle, setSessionTitle] = useState('');
    const [expandedSession, setExpandedSession] = useState<string | null>(null);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [showNewNpcForm, setShowNewNpcForm] = useState(false);
    const [newNpcName, setNewNpcName] = useState('');
    const [newNpcRole, setNewNpcRole] = useState<NpcEntry['role']>('desconocido');

    const update = (patch: Partial<NotesData>) => onChange({ ...notes, ...patch });

    // ── Unified Note Management ──
    const handleSave = (
        draftKey: 'sessionDraft' | 'placesDraft' | 'plotsDraft',
        savedKey: 'savedSessions' | 'savedPlaces' | 'savedPlots',
        label: string,
        titleInput?: string
    ) => {
        const content = notes[draftKey];
        if (!content.trim()) return;

        const currentSaved = (notes[savedKey] as SavedSession[]);
        const now = new Date();
        const dateStr = now.toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' });
        const finalTitle = titleInput || `Nota del ${dateStr}`;

        if (editingId) {
            // Update existing
            const alreadyExists = currentSaved.some(s => s.id === editingId);

            if (alreadyExists) {
                update({
                    [savedKey]: currentSaved.map(s => s.id === editingId ? {
                        ...s,
                        title: finalTitle,
                        content: notes[draftKey]
                    } : s),
                    [draftKey]: ''
                });
                onShowToast?.(`✅ ${label} actualizado/a`);
            } else {
                // This case should ideally not happen if editingId is set correctly
                // but as a fallback, create a new one.
                const newItem: SavedSession = {
                    id: Date.now().toString(),
                    title: finalTitle,
                    date: now.toISOString(),
                    content: notes[draftKey],
                    linkedNpcIds: [] // Assuming new items start with no linked NPCs
                };
                update({
                    [savedKey]: [newItem, ...currentSaved],
                    [draftKey]: ''
                });
                onShowToast?.(`✨ ${label} guardado/a`);
            }
        } else {
            // Create new
            const newItem: SavedSession = {
                id: Date.now().toString(),
                title: finalTitle,
                date: now.toISOString(),
                content: content,
                linkedNpcIds: [] // Assuming new items start with no linked NPCs
            };
            update({
                [savedKey]: [newItem, ...(notes[savedKey] as SavedSession[])],
                [draftKey]: '',
            });
            onShowToast?.(`✨ ${label} guardado/a`);
        }
        setEditingId(null);
        setSessionTitle('');
    };

    const startEditing = (
        id: string,
        draftKey: 'sessionDraft' | 'placesDraft' | 'plotsDraft',
        content: string,
        title?: string
    ) => {
        setEditingId(id);
        update({ [draftKey]: content });
        if (title) setSessionTitle(title);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const cancelEdit = (draftKey: 'sessionDraft' | 'placesDraft' | 'plotsDraft') => {
        setEditingId(null);
        update({ [draftKey]: '' });
        setSessionTitle('');
    };

    const deleteItem = (id: string, savedKey: 'savedSessions' | 'savedPlaces' | 'savedPlots') =>
        update({ [savedKey]: (notes[savedKey] as SavedSession[]).filter(s => s.id !== id) });

    const toggleExpanded = (id: string) =>
        setExpandedSession(prev => prev === id ? null : id);

    const renderNoteCategory = (
        label: string,
        draftKey: 'sessionDraft' | 'placesDraft' | 'plotsDraft',
        savedKey: 'savedSessions' | 'savedPlaces' | 'savedPlots',
        icon: React.ReactNode,
        placeholder: string,
        showTitleInput: boolean = false
    ) => {
        const isEditing = editingId !== null && (notes[savedKey] as SavedSession[]).some(s => s.id === editingId);
        const isMasculine = label === 'Lugar' || label === 'Botín';
        const prefix = isEditing ? 'Editando' : (isMasculine ? 'Nuevo' : 'Nueva');

        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="wood-card" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={sectionHeader}>{icon} {prefix} {label}</div>

                    {showTitleInput && (
                        <input
                            type="text"
                            value={sessionTitle}
                            onChange={e => setSessionTitle(e.target.value)}
                            placeholder="Título (opcional)..."
                            style={{
                                background: 'rgba(0,0,0,0.25)',
                                border: '1px solid var(--color-gold-dim)',
                                borderRadius: '6px',
                                color: 'var(--color-text-gold)',
                                fontFamily: 'var(--font-header)',
                                fontWeight: 700,
                                fontSize: '0.9rem',
                                padding: '8px 12px',
                                outline: 'none',
                                width: '100%',
                                boxSizing: 'border-box',
                            }}
                        />
                    )}

                    <RichNoteEditor
                        value={notes[draftKey]}
                        onChange={val => update({ [draftKey]: val })}
                        onNpcClick={onOpenNpc}
                        placeholder={placeholder}
                    />

                    {/* NPC Selector */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '12px' }}>
                        <div style={{ ...labelStyle, marginBottom: '2px' }}><Link size={10} /> Vincular NPC al texto</div>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <select
                                value=""
                                onChange={(e) => {
                                    if (e.target.value === '__new__') {
                                        setShowNewNpcForm(true);
                                    } else {
                                        const npc = npcs.find(n => n.id === e.target.value);
                                        if (npc) insertNpcChip(npc.id, npc.name);
                                    }
                                }}
                                style={{
                                    background: 'rgba(0,0,0,0.2)',
                                    border: '1px solid var(--color-gold-dim)',
                                    borderRadius: '4px',
                                    color: 'var(--color-text-muted)',
                                    fontSize: '0.75rem',
                                    padding: '2px 6px',
                                    outline: 'none',
                                    maxWidth: '180px',
                                    cursor: 'pointer'
                                }}
                            >
                                <option value="" disabled>Seleccionar NPC existente...</option>
                                <option value="__new__" style={{ fontWeight: 700, color: 'var(--color-gold)' }}>+ Nuevo NPC...</option>
                                {npcs.sort((a, b) => a.name.localeCompare(b.name)).map(npc => (
                                    <option key={npc.id} value={npc.id}>{npc.name}</option>
                                ))}
                            </select>

                            {showNewNpcForm && (
                                <div style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '8px',
                                    background: 'rgba(0,0,0,0.3)',
                                    padding: '10px',
                                    borderRadius: '8px',
                                    border: '1px solid var(--color-gold-dim)',
                                    marginTop: '4px',
                                    width: '100%',
                                    maxWidth: '280px',
                                    boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
                                }}>
                                    <div style={{ ...labelStyle, fontSize: '0.7rem' }}>Nombre del nuevo NPC</div>
                                    <input
                                        style={{ ...tableInput, fontSize: '0.85rem' }}
                                        value={newNpcName}
                                        onChange={e => setNewNpcName(e.target.value)}
                                        placeholder="Nombre..."
                                        autoFocus
                                    />
                                    <div style={{ ...labelStyle, fontSize: '0.7rem' }}>Rol / Tipo</div>
                                    <select
                                        style={{ ...pillStyle('session'), background: 'rgba(0,0,0,0.2)', padding: '4px 8px', fontSize: '0.7rem' }}
                                        value={newNpcRole}
                                        onChange={e => setNewNpcRole(e.target.value as NpcEntry['role'])}
                                    >
                                        <option value="aliado">Aliado</option>
                                        <option value="enemigo">Enemigo</option>
                                        <option value="neutral">Neutral</option>
                                        <option value="desconocido">Desconocido</option>
                                    </select>
                                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                                        <button
                                            style={{ ...smallBtn, color: 'var(--color-text-muted)', borderColor: 'var(--color-gold-dim)' }}
                                            onClick={() => { setShowNewNpcForm(false); setNewNpcName(''); }}
                                        >
                                            <X size={11} /> Cancelar
                                        </button>
                                        <button
                                            style={{ ...saveBtn, opacity: newNpcName.trim() ? 1 : 0.4 }}
                                            disabled={!newNpcName.trim()}
                                            onClick={() => {
                                                const newNpc: NpcEntry = {
                                                    id: Date.now().toString(),
                                                    name: newNpcName.trim(),
                                                    role: newNpcRole,
                                                    location: '',
                                                    personality: '',
                                                    background: '',
                                                    secrets: '',
                                                    notes: '',
                                                };
                                                onAddNpc(newNpc);
                                                insertNpcChip(newNpc.id, newNpc.name);
                                                setShowNewNpcForm(false);
                                                setNewNpcName('');
                                                onShowToast?.(`👤 NPC ${newNpcName} creado`);
                                                setNewNpcRole('desconocido');
                                            }}
                                        >
                                            <UserPlus size={12} /> Crear e Insertar
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '10px' }}>
                        {isEditing && (
                            <button style={dangerBtn} onClick={() => cancelEdit(draftKey)}>
                                <X size={14} /> Cancelar
                            </button>
                        )}
                        <button
                            style={{
                                ...saveBtn,
                                opacity: notes[draftKey].trim() ? 1 : 0.4,
                                cursor: notes[draftKey].trim() ? 'pointer' : 'not-allowed',
                            }}
                            onClick={() => handleSave(draftKey, savedKey, label, showTitleInput ? sessionTitle : undefined)}
                            disabled={!notes[draftKey].trim()}
                        >
                            <Save size={14} /> {isEditing ? 'Actualizar' : 'Guardar'}
                        </button>
                    </div>
                </div>

                {/* List of saved items */}
                {(notes[savedKey] as SavedSession[]).length === 0 ? (
                    <div style={{
                        marginTop: '10px',
                        textAlign: 'center',
                        padding: '40px 20px',
                        color: 'var(--color-text-muted)',
                        background: 'rgba(0,0,0,0.15)',
                        border: '1px dashed var(--color-gold-dim)',
                        borderRadius: '12px',
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        <div style={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            opacity: 0.05,
                            pointerEvents: 'none',
                            color: 'var(--color-gold)'
                        }}>
                            {React.cloneElement(icon as React.ReactElement<any>, { size: 120 })}
                        </div>
                        <div style={{ fontFamily: 'var(--font-header)', color: 'var(--color-text-gold)', marginBottom: '4px' }}>
                            No hay {label === 'Sesión' ? 'sesiones' : label === 'Lugar' ? 'lugares' : 'tramas'} guardadas
                        </div>
                        <div style={{ fontSize: '0.75rem' }}>
                            Escribe arriba y pulsa Guardar para registrar {label === 'Trama' || label === 'Sesión' ? 'una nueva' : 'un nuevo'} {label.toLowerCase()}.
                        </div>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                        <div style={{
                            fontFamily: 'var(--font-header)', fontSize: '0.78rem',
                            color: 'var(--color-text-muted)', letterSpacing: '0.04em',
                            textTransform: 'uppercase', paddingLeft: '4px',
                        }}>
                            {label} Guardados/as ({(notes[savedKey] as SavedSession[]).length})
                        </div>

                        {(notes[savedKey] as SavedSession[]).map(sess => {
                            const isOpen = expandedSession === sess.id;
                            const dateLabel = new Date(sess.date).toLocaleDateString('es-MX', {
                                year: 'numeric', month: 'short', day: 'numeric'
                            });
                            return (
                                <div key={sess.id} className="wood-card" style={{
                                    padding: '0',
                                    overflow: 'hidden',
                                    borderLeft: '3px solid var(--color-gold-dim)',
                                }}>
                                    <div style={{
                                        display: 'flex', alignItems: 'center', gap: '8px',
                                        padding: '10px 14px', cursor: 'pointer',
                                        background: isOpen ? 'rgba(0,0,0,0.2)' : 'transparent',
                                        transition: 'background 0.2s',
                                    }} onClick={() => toggleExpanded(sess.id)}>
                                        {draftKey === 'sessionDraft' ? <StickyNote size={13} style={{ color: 'var(--color-gold)', flexShrink: 0 }} /> :
                                            draftKey === 'placesDraft' ? <MapPin size={13} style={{ color: 'var(--color-gold)', flexShrink: 0 }} /> :
                                                <BookOpen size={13} style={{ color: 'var(--color-gold)', flexShrink: 0 }} />}
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{
                                                fontFamily: 'var(--font-header)',
                                                color: 'var(--color-text-gold)',
                                                fontSize: '0.88rem',
                                                fontWeight: 700,
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                whiteSpace: 'nowrap',
                                            }}>
                                                {sess.title}
                                            </div>
                                            <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', marginTop: '1px' }}>
                                                {dateLabel}
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                                            <button
                                                onClick={e => {
                                                    e.stopPropagation();
                                                    startEditing(sess.id, draftKey, sess.content, showTitleInput ? sess.title : undefined);
                                                }}
                                                style={{ background: 'none', border: 'none', color: 'var(--color-gold)', display: 'flex', padding: '2px', flexShrink: 0, opacity: 0.7 }}
                                                title="Editar"
                                            >
                                                <Pencil size={13} />
                                            </button>
                                            <button
                                                onClick={e => { e.stopPropagation(); deleteItem(sess.id, savedKey); }}
                                                style={{ background: 'none', border: 'none', color: 'var(--color-blood)', display: 'flex', padding: '2px', flexShrink: 0, opacity: 0.7 }}
                                                title="Eliminar"
                                            >
                                                <Trash2 size={13} />
                                            </button>
                                        </div>
                                        {isOpen ? <ChevronUp size={14} style={{ color: 'var(--color-gold-dim)', flexShrink: 0 }} /> : <ChevronDown size={14} style={{ color: 'var(--color-gold-dim)', flexShrink: 0 }} />}
                                    </div>

                                    {isOpen && (
                                        <div style={{
                                            padding: '10px 14px 14px',
                                            borderTop: '1px solid var(--color-gold-dim)',
                                            color: 'var(--color-text-warm)',
                                            fontSize: '0.85rem',
                                            lineHeight: 1.7,
                                            background: 'rgba(0,0,0,0.15)',
                                        }}>
                                            <div
                                                style={{
                                                    whiteSpace: sess.content.includes('<span') ? 'normal' : 'pre-wrap'
                                                }}
                                                dangerouslySetInnerHTML={{ __html: sess.content }}
                                                onClick={(e) => {
                                                    const target = e.target as HTMLElement;
                                                    const chip = target.closest('[data-npc-id]');
                                                    if (chip) {
                                                        const id = chip.getAttribute('data-npc-id');
                                                        if (id) onOpenNpc(id);
                                                    }
                                                }}
                                            />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        );
    };

    // ── Todos ─────────────────────────────────────────────────────────────────
    const addTodo = () => {
        const item: TodoItem = { id: Date.now().toString(), text: '', done: false };
        update({ todos: [...notes.todos, item] });
    };
    const updateTodo = (id: string, patch: Partial<TodoItem>) =>
        update({ todos: notes.todos.map(t => t.id === id ? { ...t, ...patch } : t) });
    const removeTodo = (id: string) =>
        update({ todos: notes.todos.filter(t => t.id !== id) });

    // ── Loot ──────────────────────────────────────────────────────────────────
    const addLoot = () => {
        const item: LootItem = { id: Date.now().toString(), item: '', qty: '1', assignedTo: '', notes: '' };
        update({ loot: [...notes.loot, item] });
    };
    const updateLoot = (id: string, patch: Partial<LootItem>) =>
        update({ loot: notes.loot.map(l => l.id === id ? { ...l, ...patch } : l) });
    const removeLoot = (id: string) =>
        update({ loot: notes.loot.filter(l => l.id !== id) });

    // ── Timeline ──────────────────────────────────────────────────────────────
    const addEvent = () => {
        const item: TimelineEvent = { id: Date.now().toString(), title: '', turn: '', description: '' };
        update({ timeline: [...notes.timeline, item] });
    };
    const updateEvent = (id: string, patch: Partial<TimelineEvent>) =>
        update({ timeline: notes.timeline.map(e => e.id === id ? { ...e, ...patch } : e) });
    const removeEvent = (id: string) =>
        update({ timeline: notes.timeline.filter(e => e.id !== id) });

    // ── Pill style ────────────────────────────────────────────────────────────
    const pillStyle = (id: MainTab): React.CSSProperties => ({
        display: 'flex',
        alignItems: 'center',
        gap: '5px',
        padding: '6px 12px',
        borderRadius: '20px',
        fontSize: '0.72rem',
        fontFamily: 'var(--font-header)',
        fontWeight: 700,
        letterSpacing: '0.04em',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        border: `1px solid ${activeTab === id ? 'var(--color-gold)' : 'var(--color-gold-dim)'}`,
        background: activeTab === id
            ? 'linear-gradient(135deg, var(--color-gold), var(--color-copper))'
            : 'rgba(0,0,0,0.3)',
        color: activeTab === id ? 'var(--color-text-dark)' : 'var(--color-text-muted)',
        transition: 'all 0.2s',
        boxShadow: activeTab === id ? '0 0 8px var(--color-gold-glow)' : 'none',
    });

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <NpcMentionStyles />

            {/* ── Pill Nav ── */}
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {mainTabs.map(tab => (
                    <button key={tab.id} style={pillStyle(tab.id)} onClick={() => setActiveTab(tab.id)}>
                        {tab.icon} {tab.label}
                    </button>
                ))}
            </div>

            {/* ── Sesión ── */}
            {activeTab === 'session' && renderNoteCategory(
                'Sesión',
                'sessionDraft',
                'savedSessions',
                <StickyNote size={16} />,
                '¿Qué pasó hoy? Anotar resumen, momentos épicos, giros narrativos...',
                true
            )}

            {/* ── Lugares ── */}
            {activeTab === 'places' && renderNoteCategory(
                'Lugar',
                'placesDraft',
                'savedPlaces',
                <MapPin size={16} />,
                'Ej: La Cripta de Myrkul – 3 niveles, trampas en sala B2, altar en nivel 3...',
                true
            )}

            {/* ── Tramas ── */}
            {activeTab === 'plots' && renderNoteCategory(
                'Trama',
                'plotsDraft',
                'savedPlots',
                <BookOpen size={16} />,
                'Ej: El traidor dentro del gremio – sospechoso: Captain Brennan. Revelar en sesión 8...',
                true
            )}

            {/* ── Tareas ── */}
            {activeTab === 'todos' && (
                <div className="wood-card" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={sectionHeader}><CheckSquare size={16} /> Lista de Tareas del DM</div>
                        <button style={smallBtn} onClick={addTodo}><Plus size={12} /> Añadir</button>
                    </div>
                    {notes.todos.length === 0 ? (
                        <div style={{
                            textAlign: 'center',
                            padding: '40px 20px',
                            color: 'var(--color-text-muted)',
                            background: 'rgba(0,0,0,0.15)',
                            border: '1px dashed var(--color-gold-dim)',
                            borderRadius: '12px',
                            position: 'relative',
                            overflow: 'hidden'
                        }}>
                            <div style={{
                                position: 'absolute',
                                top: '50%',
                                left: '50%',
                                transform: 'translate(-50%, -50%)',
                                opacity: 0.05,
                                pointerEvents: 'none'
                            }}>
                                <CheckSquare size={120} />
                            </div>
                            <div style={{ fontFamily: 'var(--font-header)', color: 'var(--color-text-gold)', marginBottom: '4px' }}>Lista de tareas vacía</div>
                            <div style={{ fontSize: '0.75rem' }}>No tienes tareas pendientes para hoy.</div>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {notes.todos.map((todo) => (
                                <div key={todo.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(0,0,0,0.15)', padding: '8px 12px', borderRadius: '6px' }}>
                                    <button onClick={() => updateTodo(todo.id, { done: !todo.done })} style={{ background: 'none', border: 'none', color: 'var(--color-gold)', cursor: 'pointer', padding: 0, display: 'flex' }}>
                                        {todo.done ? <CheckSquare size={16} /> : <Square size={16} />}
                                    </button>
                                    <input
                                        type="text"
                                        value={todo.text}
                                        onChange={(e) => updateTodo(todo.id, { text: e.target.value })}
                                        style={{ flex: 1, background: 'none', border: 'none', color: todo.done ? 'var(--color-text-muted)' : 'var(--color-text-warm)', textDecoration: todo.done ? 'line-through' : 'none', fontSize: '0.85rem', outline: 'none' }}
                                    />
                                    <button onClick={() => removeTodo(todo.id)} style={{ background: 'none', border: 'none', color: 'var(--color-blood)', cursor: 'pointer', opacity: 0.6 }}>
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* ── Botín ── */}
            {activeTab === 'loot' && (
                <div className="wood-card" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={sectionHeader}><Package size={16} /> Distribución de Botín</div>
                        <button style={smallBtn} onClick={addLoot}><Plus size={12} /> Añadir Objeto</button>
                    </div>

                    {notes.loot.length === 0 ? (
                        <div style={{
                            textAlign: 'center',
                            padding: '40px 20px',
                            color: 'var(--color-text-muted)',
                            background: 'rgba(0,0,0,0.15)',
                            border: '1px dashed var(--color-gold-dim)',
                            borderRadius: '12px',
                            position: 'relative',
                            overflow: 'hidden'
                        }}>
                            <div style={{
                                position: 'absolute',
                                top: '50%',
                                left: '50%',
                                transform: 'translate(-50%, -50%)',
                                opacity: 0.05,
                                pointerEvents: 'none'
                            }}>
                                <Package size={120} />
                            </div>
                            <div style={{ fontFamily: 'var(--font-header)', color: 'var(--color-text-gold)', marginBottom: '4px' }}>El cofre está vacío</div>
                            <div style={{ fontSize: '0.75rem' }}>Registra el botín que encuentren tus aventureros aquí.</div>
                        </div>
                    ) : (
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                            gap: '12px',
                        }}>
                            {notes.loot.map((row) => (
                                <div key={row.id} style={{
                                    background: 'rgba(20, 12, 5, 0.75)',
                                    border: '1px solid var(--color-gold-dim)',
                                    borderRadius: '10px',
                                    padding: '12px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '8px',
                                    position: 'relative',
                                    boxShadow: '0 4px 16px rgba(0,0,0,0.45), 0 0 0 1px rgba(212,175,55,0.08)',
                                    backdropFilter: 'blur(4px)',
                                    transition: 'transform 0.15s, box-shadow 0.15s',
                                }}>
                                    <button
                                        onClick={() => removeLoot(row.id)}
                                        style={{
                                            position: 'absolute',
                                            top: '6px',
                                            right: '6px',
                                            background: 'rgba(139, 0, 0, 0.2)',
                                            border: 'none',
                                            borderRadius: '4px',
                                            color: 'var(--color-blood)',
                                            cursor: 'pointer',
                                            padding: '4px',
                                            display: 'flex',
                                            opacity: 0.6
                                        }}
                                        title="Eliminar"
                                    >
                                        <Trash2 size={12} />
                                    </button>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', paddingRight: '20px' }}>
                                        <label style={{ ...labelStyle, color: 'var(--color-text-gold)' }}>Objeto</label>
                                        <input
                                            style={{ ...tableInput, fontSize: '0.9rem', fontWeight: 700, color: 'var(--color-text-gold)' }}
                                            value={row.item}
                                            onChange={e => updateLoot(row.id, { item: e.target.value })}
                                            placeholder="Ej: Espada larga +1"
                                        />
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '8px' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                            <label style={labelStyle}>Cant.</label>
                                            <input
                                                style={{ ...tableInput, textAlign: 'center' }}
                                                value={row.qty}
                                                onChange={e => updateLoot(row.id, { qty: e.target.value })}
                                                placeholder="1"
                                            />
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                            <label style={labelStyle}>Para</label>
                                            <input
                                                style={tableInput}
                                                value={row.assignedTo}
                                                onChange={e => updateLoot(row.id, { assignedTo: e.target.value })}
                                                placeholder="Nombre..."
                                            />
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                        <label style={labelStyle}>Notas</label>
                                        <textarea
                                            style={{
                                                ...tableInput,
                                                minHeight: '40px',
                                                maxHeight: '80px',
                                                resize: 'vertical',
                                                fontSize: '0.75rem',
                                                lineHeight: '1.2'
                                            }}
                                            value={row.notes}
                                            onChange={e => updateLoot(row.id, { notes: e.target.value })}
                                            placeholder="Detalles adicionales..."
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* ── Cronología ── */}
            {activeTab === 'timeline' && (
                <div className="wood-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={sectionHeader}><Clock size={16} /> Cronología de la Sesión</div>
                        <button style={smallBtn} onClick={addEvent}><Plus size={12} /> Evento</button>
                    </div>
                    {notes.timeline.length === 0 ? (
                        <div style={{
                            textAlign: 'center',
                            padding: '40px 20px',
                            color: 'var(--color-text-muted)',
                            background: 'rgba(0,0,0,0.15)',
                            border: '1px dashed var(--color-gold-dim)',
                            borderRadius: '12px',
                            position: 'relative',
                            overflow: 'hidden'
                        }}>
                            <div style={{
                                position: 'absolute',
                                top: '50%',
                                left: '50%',
                                transform: 'translate(-50%, -50%)',
                                opacity: 0.05,
                                pointerEvents: 'none'
                            }}>
                                <Clock size={120} />
                            </div>
                            <div style={{ fontFamily: 'var(--font-header)', color: 'var(--color-text-gold)', marginBottom: '4px' }}>Sin eventos registrados</div>
                            <div style={{ fontSize: '0.75rem' }}>Lleva un registro cronológico de los sucesos clave de la partida.</div>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                            {notes.timeline.map((ev, index) => (
                                <div key={ev.id} style={{
                                    display: 'flex',
                                    gap: '15px',
                                    alignItems: 'flex-start',
                                    borderLeft: '2px solid var(--color-gold-dim)',
                                    paddingLeft: '20px',
                                    marginLeft: '10px',
                                    paddingBottom: index === notes.timeline.length - 1 ? '0' : '25px',
                                    position: 'relative'
                                }}>
                                    {/* Timeline Dot */}
                                    <div style={{
                                        position: 'absolute',
                                        left: '-6px',
                                        top: '4px',
                                        width: '10px',
                                        height: '10px',
                                        borderRadius: '50%',
                                        backgroundColor: 'var(--color-wood-dark)',
                                        border: '2px solid var(--color-gold)',
                                        boxShadow: '0 0 8px rgba(212, 175, 55, 0.4)'
                                    }} />

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, background: 'rgba(0,0,0,0.15)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(212, 175, 55, 0.1)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', flex: 1 }}>
                                                <label style={{ ...labelStyle, color: 'var(--color-text-gold)' }}>Nombre del evento</label>
                                                <input
                                                    style={{ ...tableInput, fontWeight: 700, color: 'var(--color-text-gold)', fontSize: '0.88rem' }}
                                                    value={ev.title}
                                                    onChange={e => updateEvent(ev.id, { title: e.target.value })}
                                                    placeholder="Ej: Emboscada en el mercado..."
                                                />
                                            </div>
                                            {/* Note: Turno/Hora input was removed per user request */}
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                            <label style={{ ...labelStyle }}>Descripción</label>
                                            <textarea
                                                style={{ ...tableInput, width: '100%', resize: 'none', minHeight: '50px', fontSize: '0.8rem', lineHeight: '1.4' }}
                                                value={ev.description}
                                                onChange={e => updateEvent(ev.id, { description: e.target.value })}
                                                placeholder="Detalles de lo que sucedió..."
                                            />
                                        </div>
                                    </div>
                                    <button onClick={() => removeEvent(ev.id)} style={{ background: 'none', border: 'none', color: 'var(--color-blood)', opacity: 0.6, marginTop: '8px', cursor: 'pointer', padding: '4px' }} title="Eliminar Evento"><Trash2 size={16} /></button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
