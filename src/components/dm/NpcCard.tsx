import React, { useState } from 'react';
import { Brain, History, Lock, StickyNote, Trash2, ChevronDown, ChevronRight } from 'lucide-react';

export interface NpcEntry {
    id: string;
    name: string;
    role: 'aliado' | 'neutral' | 'enemigo' | 'desconocido';
    location: string;
    personality: string;
    background: string;
    secrets: string;
    notes: string;
}

interface Props {
    npc: NpcEntry;
    onUpdate?: (id: string, updates: Partial<NpcEntry>) => void;
    onDelete?: (id: string) => void;
    readOnly?: boolean;
}

const fieldStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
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

const inputStyle: React.CSSProperties = {
    background: 'rgba(0,0,0,0.2)',
    border: '1px solid var(--color-gold-dim)',
    borderRadius: '4px',
    color: 'var(--color-text-warm)',
    padding: '6px 8px',
    fontSize: '0.85rem',
    fontFamily: 'inherit',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
};

const textareaStyle: React.CSSProperties = {
    ...inputStyle,
    minHeight: '60px',
    resize: 'vertical',
};

export const NpcCard: React.FC<Props> = ({ npc, onUpdate, onDelete, readOnly = false }) => {
    const [isExpanded, setIsExpanded] = useState(npc.name === 'Nuevo NPC');

    const handleChange = (field: keyof NpcEntry, value: string) => {
        if (onUpdate) onUpdate(npc.id, { [field]: value });
    };

    const roleColors = {
        aliado: '#2e4d2e',
        neutral: '#4d4d2e',
        enemigo: '#5c1a1a',
        desconocido: '#2e2e2e',
    };

    const roleLabels = {
        aliado: 'Aliado',
        neutral: 'Neutral',
        enemigo: 'Enemigo',
        desconocido: 'Desconocido',
    };

    return (
        <div className="wood-card" style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            borderLeft: `4px solid ${roleColors[npc.role]}`
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {readOnly ? (
                        <div style={{ fontFamily: 'var(--font-header)', color: 'var(--color-gold)', fontSize: '1.1rem', fontWeight: 700 }}>
                            {npc.name}
                        </div>
                    ) : (
                        <input
                            value={npc.name}
                            onChange={(e) => handleChange('name', e.target.value)}
                            placeholder="Nombre del NPC..."
                            style={{
                                ...inputStyle,
                                fontSize: '1.1rem',
                                fontFamily: 'var(--font-header)',
                                fontWeight: 700,
                                color: 'var(--color-gold)',
                                border: 'none',
                                background: 'transparent',
                                padding: '0'
                            }}
                        />
                    )}
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        {readOnly ? (
                            <span style={{
                                fontSize: '0.7rem',
                                background: roleColors[npc.role],
                                color: 'white',
                                padding: '2px 8px',
                                borderRadius: '10px',
                                textTransform: 'uppercase',
                                fontWeight: 700
                            }}>
                                {roleLabels[npc.role]}
                            </span>
                        ) : (
                            <select
                                value={npc.role}
                                onChange={(e) => handleChange('role', e.target.value as any)}
                                style={{
                                    background: roleColors[npc.role],
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '10px',
                                    padding: '2px 8px',
                                    fontSize: '0.7rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    outline: 'none'
                                }}
                            >
                                <option value="aliado">Aliado</option>
                                <option value="neutral">Neutral</option>
                                <option value="enemigo">Enemigo</option>
                                <option value="desconocido">Desconocido</option>
                            </select>
                        )}
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {!readOnly && onDelete && (
                        <button
                            onClick={() => onDelete(npc.id)}
                            style={{ background: 'none', border: 'none', color: 'var(--color-blood)', cursor: 'pointer', opacity: 0.6 }}
                        >
                            <Trash2 size={16} />
                        </button>
                    )}
                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        style={{ background: 'none', border: 'none', color: 'var(--color-gold)', cursor: 'pointer', padding: '0', display: 'flex', outline: 'none' }}
                        title={isExpanded ? "Minimizar" : "Expandir"}
                    >
                        {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                    </button>
                </div>
            </div>

            {isExpanded && (
                <>
                    <div style={fieldStyle}>
                        <label style={labelStyle}><Brain size={10} /> Personalidad</label>
                        {readOnly ? <div style={{ fontSize: '0.85rem' }}>{npc.personality || '—'}</div> : (
                            <input
                                value={npc.personality}
                                onChange={(e) => handleChange('personality', e.target.value)}
                                placeholder="Ej: Gruñón..."
                                style={inputStyle}
                            />
                        )}
                    </div>

                    <div style={fieldStyle}>
                        <label style={labelStyle}><History size={10} /> Trasfondo</label>
                        {readOnly ? <div style={{ fontSize: '0.85rem', whiteSpace: 'pre-wrap' }}>{npc.background || '—'}</div> : (
                            <textarea
                                value={npc.background}
                                onChange={(e) => handleChange('background', e.target.value)}
                                placeholder="Historia breve..."
                                style={textareaStyle}
                            />
                        )}
                    </div>

                    <div style={fieldStyle}>
                        <label style={labelStyle}><Lock size={10} /> Secretos / Info Oculta</label>
                        {readOnly ? <div style={{ fontSize: '0.85rem', color: 'var(--color-copper)', fontStyle: 'italic', whiteSpace: 'pre-wrap' }}>{npc.secrets || '—'}</div> : (
                            <textarea
                                value={npc.secrets}
                                onChange={(e) => handleChange('secrets', e.target.value)}
                                placeholder="Solo para el DM..."
                                style={{ ...textareaStyle, color: 'var(--color-copper)' }}
                            />
                        )}
                    </div>

                    <div style={fieldStyle}>
                        <label style={labelStyle}><StickyNote size={10} /> Notas Adicionales</label>
                        {readOnly ? <div style={{ fontSize: '0.85rem', whiteSpace: 'pre-wrap' }}>{npc.notes || '—'}</div> : (
                            <textarea
                                value={npc.notes}
                                onChange={(e) => handleChange('notes', e.target.value)}
                                placeholder="Cualquier otro detalle..."
                                style={textareaStyle}
                            />
                        )}
                    </div>
                </>
            )}
        </div>
    );
};
