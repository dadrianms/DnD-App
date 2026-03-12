import React, { useState, useEffect, useRef } from 'react';
import { Trash2, Shield, Heart, Copy, ChevronDown, ChevronUp, Bookmark, Sword, RefreshCcw } from 'lucide-react';
import { calculateModifier, formatModifier } from '../../lib/utils';

export interface Combatant {
    id: string;
    name: string;
    type: 'player' | 'monster' | 'npc';
    hpCurrent: number;
    hpMax: number;
    ac: number;
    initiative: number;
    speed?: string;
    sizeTypeAlignment?: string; // New: e.g. "Mediano humanoide, neutral"
    stats?: {
        str: number;
        dex: number;
        con: number;
        int: number;
        wis: number;
        cha: number;
    };
    savingThrows?: string; // New
    senses?: string;
    skills?: string;
    resistances?: string;
    languages?: string;
    cr?: string;
    traits?: string; // New: Special traits like "Multiattack" (if not in actions) or passive traits
    actions?: string;
    reactions?: string; // New
    legendaryActions?: string; // New
}

interface Props {
    data: Combatant;
    onUpdate?: (id: string, updates: Partial<Combatant>) => void;
    onDuplicate?: (id: string) => void;
    onRemove?: (id: string) => void;
    onSaveToBestiary?: (monster: Combatant) => void;
    readOnly?: boolean;
    defaultCollapsed?: boolean;
}

// Shared Styles
const labelStyle: React.CSSProperties = {
    fontWeight: 'bold',
    color: 'var(--color-gold)',
    marginRight: '4px'
};

const rowInputStyle: React.CSSProperties = {
    background: 'transparent',
    border: 'none',
    borderBottom: '1px solid var(--color-gold-dim)',
    color: 'var(--color-text-warm)',
    fontSize: '0.85rem',
    outline: 'none',
    padding: '0 2px',
    width: '100%',
    fontFamily: 'inherit'
};

const hpBtnStyle = (val: number): React.CSSProperties => {
    const isPos = val > 0;
    const baseColor = isPos ? '#2e4d2e' : '#5c1a1a';
    const shadowColor = isPos ? '#1a2e1a' : '#360b0b';

    return {
        background: `linear-gradient(135deg, ${baseColor}, ${shadowColor})`,
        color: isPos ? 'var(--color-gold)' : 'var(--color-parchment)',
        border: `1.5px solid ${isPos ? 'var(--color-gold-dim)' : '#7a2020'}`,
        borderRadius: '4px',
        padding: '2px 0',
        fontSize: '0.7rem',
        fontWeight: 800,
        cursor: 'pointer',
        boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
        fontFamily: 'var(--font-header)',
    };
};

// Helper component for auto-expanding textarea
const AutoExpandingTextarea: React.FC<{
    value: string;
    onChange?: (val: string) => void;
    placeholder?: string;
    style?: React.CSSProperties;
    className?: string;
    readOnly?: boolean;
}> = ({ value, onChange, placeholder, style, className, readOnly }) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const adjustHeight = React.useCallback(() => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = 'auto';
            const nextHeight = Math.max(textarea.scrollHeight + 2, 24);
            textarea.style.height = `${nextHeight}px`;
        }
    }, []);

    React.useLayoutEffect(() => {
        adjustHeight();
        const frame = requestAnimationFrame(adjustHeight);
        const timer = setTimeout(adjustHeight, 300);

        if ('fonts' in document) {
            document.fonts.ready.then(adjustHeight);
        }

        return () => {
            cancelAnimationFrame(frame);
            clearTimeout(timer);
        };
    }, [value, adjustHeight]);

    React.useEffect(() => {
        const textarea = textareaRef.current;
        if (!textarea) return;

        const observer = new ResizeObserver(() => {
            adjustHeight();
        });

        observer.observe(textarea);
        return () => observer.disconnect();
    }, [adjustHeight]);

    return (
        <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            onInput={adjustHeight}
            placeholder={placeholder}
            rows={1}
            readOnly={readOnly}
            style={{
                display: 'block',
                width: '100%',
                overflow: 'hidden',
                resize: 'none',
                minHeight: '1.5em',
                lineHeight: '1.5',
                padding: '4px 0',
                border: 'none',
                borderBottom: '1px solid var(--color-gold-dim)',
                background: 'transparent',
                color: 'var(--color-text-warm)',
                fontFamily: 'inherit',
                transition: 'none',
                boxSizing: 'border-box',
                ...style
            }}
            className={className}
        />
    );
};

const SafeNumericInput: React.FC<{
    value: number;
    onChange: (val: number) => void;
    readOnly?: boolean;
    style?: React.CSSProperties;
    placeholder?: string;
    className?: string;
}> = ({ value, onChange, readOnly, style, placeholder, className }) => {
    const [localValue, setLocalValue] = useState(String(value));

    // Sync when parent value changes (e.g. undo, external update)
    useEffect(() => {
        setLocalValue(String(value));
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const raw = e.target.value.replace(/\D/g, '');
        // Strip leading zeros unless it's just "0"
        const cleaned = raw.length > 1 ? raw.replace(/^0+/, '') : raw;
        setLocalValue(cleaned);

        const parsed = parseInt(cleaned || '0');
        if (!isNaN(parsed) && !readOnly) {
            onChange(parsed);
        }
    };

    return (
        <input
            type="text"
            inputMode="numeric"
            value={localValue}
            onChange={handleChange}
            readOnly={readOnly}
            placeholder={placeholder}
            className={className}
            style={{
                background: 'transparent',
                border: 'none',
                color: 'inherit',
                textAlign: 'inherit',
                fontSize: 'inherit',
                fontWeight: 'inherit',
                fontFamily: 'inherit',
                outline: 'none',
                width: '100%',
                ...style
            }}
        />
    );
};

/* Dedicated Stat Item for better reactivity and cleaner rendering */
const MonsterStatItem: React.FC<{
    label: string;
    value: number;
    onChange: (newVal: number) => void;
    readOnly?: boolean;
    style?: React.CSSProperties;
}> = ({ label, value, onChange, readOnly, style }) => {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', ...style }}>
            <div translate="no" style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--color-text-muted)' }}>{label}</div>
            <div style={{
                width: '100%', background: 'rgba(0,0,0,0.2)',
                border: '1px solid var(--color-gold-dim)', borderRadius: '4px',
                padding: '2px 0'
            }}>
                <SafeNumericInput
                    value={value}
                    onChange={onChange}
                    readOnly={readOnly}
                    style={{ color: 'var(--color-text-gold)', textAlign: 'center', fontSize: '0.75rem' }}
                />
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
                ({formatModifier(calculateModifier(value))})
            </div>
        </div>
    );
};

// Returns a smaller font size for longer numbers so they don't clip
const getHpFontSize = (value: number, baseSize: number): string => {
    const digits = String(Math.abs(value)).length;
    if (digits >= 4) return `${baseSize * 0.55}rem`;
    if (digits === 3) return `${baseSize * 0.72}rem`;
    return `${baseSize}rem`;
};

export const CombatantCard: React.FC<Props> = ({ data, onUpdate, onDuplicate, onRemove, onSaveToBestiary, readOnly, defaultCollapsed = false }) => {
    const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
    const [manualAmount, setManualAmount] = useState<string>('');
    const isMonster = data.type === 'monster';
    const percent = Math.min(100, (data.hpCurrent / data.hpMax) * 100);

    const adjustHp = (amount: number) => {
        onUpdate?.(data.id, { hpCurrent: Math.max(0, data.hpCurrent + amount) });
    };

    const resetHp = () => {
        onUpdate?.(data.id, { hpCurrent: data.hpMax });
    };

    const applyManualAction = (isAdd: boolean) => {
        const val = parseInt(manualAmount);
        if (isNaN(val) || val <= 0) return;
        adjustHp(isAdd ? val : -val);
        setManualAmount('');
    };

    if (isMonster) {
        return (
            <div className="wood-card" style={{
                padding: '12px',
                paddingBottom: '20px',
                marginBottom: '16px',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                borderLeft: '4px solid var(--color-blood)',
            }}>
                {/* Header: Name and Metadata */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <input
                            type="text"
                            value={data.name}
                            onChange={(e) => onUpdate?.(data.id, { name: e.target.value })}
                            placeholder="Nombre del Monstruo"
                            readOnly={readOnly}
                            style={{
                                background: 'transparent', border: 'none',
                                borderBottom: '1px solid transparent',
                                color: 'var(--color-text-gold)',
                                fontFamily: 'var(--font-header)',
                                fontSize: '1.25rem', fontWeight: 'bold',
                                width: '100%', outline: 'none', padding: 0
                            }}
                            onFocus={(e) => !readOnly && (e.target.style.borderBottom = '1px solid var(--color-gold-dim)')}
                            onBlur={(e) => !readOnly && (e.target.style.borderBottom = '1px solid transparent')}
                        />
                        <input
                            type="text"
                            value={data.sizeTypeAlignment || ''}
                            onChange={(e) => onUpdate?.(data.id, { sizeTypeAlignment: e.target.value })}
                            placeholder="Mediano humanoide, neutral"
                            readOnly={readOnly}
                            style={{
                                background: 'transparent', border: 'none',
                                color: 'var(--color-text-muted)',
                                fontSize: '0.75rem', fontStyle: 'italic',
                                width: '100%', outline: 'none', padding: 0
                            }}
                        />
                    </div>
                    <div style={{ display: 'flex', gap: '8px', paddingLeft: '8px', alignItems: 'center' }}>
                        {!readOnly && onSaveToBestiary && (
                            <button
                                onClick={() => onSaveToBestiary(data)}
                                title="Guardar en Bestiario"
                                style={{ color: 'var(--color-gold)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                            >
                                <Bookmark size={14} />
                            </button>
                        )}
                        {!readOnly && onDuplicate && (
                            <button onClick={() => onDuplicate(data.id)} title="Duplicar" style={{ color: 'var(--color-text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}>
                                <Copy size={14} />
                            </button>
                        )}
                        {!readOnly && onRemove && (
                            <button onClick={() => onRemove(data.id)} title="Eliminar" style={{ color: 'var(--color-text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}>
                                <Trash2 size={14} />
                            </button>
                        )}
                        <button
                            onClick={() => setIsCollapsed(!isCollapsed)}
                            title={isCollapsed ? "Expandir" : "Colapsar"}
                            style={{ color: 'var(--color-gold)', background: 'none', border: 'none', cursor: 'pointer' }}
                        >
                            {isCollapsed ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
                        </button>
                    </div>
                </div>

                {/* HP & Vitals Row - Character Sheet Style Parity */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
                    {/* Main HP Bar Container (60px high like VitalityControl) */}
                    <div style={{
                        position: 'relative', height: '60px',
                        background: 'var(--color-charcoal)', borderRadius: '12px',
                        border: '2px solid var(--color-charcoal-light)',
                        overflow: 'hidden', boxShadow: 'inset 0 4px 12px rgba(0,0,0,0.5)',
                        display: 'flex', alignItems: 'center'
                    }}>
                        {/* Fill */}
                        <div
                            style={{
                                position: 'absolute', top: 0, bottom: 0, left: 0,
                                width: `${percent}%`,
                                background: 'linear-gradient(90deg, #7a2020, #b22222, #7a2020)',
                                transition: 'width 0.6s cubic-bezier(0.23, 1, 0.32, 1)',
                                boxShadow: 'inset 0 0 15px rgba(0,0,0,0.5)',
                                borderRight: '1px solid rgba(255,255,255,0.2)',
                                opacity: 0.8
                            }}
                        />

                        {/* Text Overlay */}
                        <div style={{
                            position: 'absolute', inset: 0, display: 'flex',
                            alignItems: 'center', justifyContent: 'center', gap: '8px', zIndex: 10
                        }}>
                            <Heart
                                size={22}
                                style={{
                                    color: percent < 20 ? '#ff4444' : 'var(--color-parchment)',
                                    filter: 'drop-shadow(0 0 4px rgba(0,0,0,0.8))'
                                }}
                                fill={percent < 20 ? '#7a2020' : 'currentColor'}
                            />

                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                                <div style={{ width: '80px' }}>
                                    <SafeNumericInput
                                        value={data.hpCurrent}
                                        onChange={(val) => onUpdate?.(data.id, { hpCurrent: val })}
                                        readOnly={readOnly}
                                        style={{
                                            color: 'var(--color-parchment)',
                                            fontWeight: 'bold',
                                            fontSize: getHpFontSize(data.hpCurrent, 2.5),
                                            textAlign: 'center',
                                            width: '100%',
                                            fontFamily: 'var(--font-header)',
                                            filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))'
                                        }}
                                    />
                                </div>
                                <span style={{ fontSize: '1.2rem', color: 'var(--color-text-muted)', fontWeight: 300, filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))' }}>/</span>
                                <div style={{ width: '60px' }}>
                                    <SafeNumericInput
                                        value={data.hpMax}
                                        onChange={(val) => onUpdate?.(data.id, { hpMax: val })}
                                        readOnly={readOnly}
                                        style={{
                                            color: 'var(--color-text-muted)',
                                            fontSize: getHpFontSize(data.hpMax, 1.5),
                                            textAlign: 'center',
                                            width: '100%',
                                            fontFamily: 'var(--font-header)',
                                            filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.5))'
                                        }}
                                    />
                                </div>
                            </div>

                            {!readOnly && (
                                <button
                                    onClick={resetHp}
                                    title="Reiniciar Vida"
                                    style={{
                                        position: 'absolute', right: '10px',
                                        background: 'none', border: 'none', cursor: 'pointer',
                                        color: 'var(--color-gold-dim)', display: 'flex', alignItems: 'center', opacity: 0.6
                                    }}
                                >
                                    <RefreshCcw size={14} />
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {!readOnly && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px' }}>
                            <button onClick={() => adjustHp(-10)} style={hpBtnStyle(-10)}>-10</button>
                            <button onClick={() => adjustHp(-5)} style={hpBtnStyle(-5)}>-5</button>
                            <button onClick={() => adjustHp(-2)} style={hpBtnStyle(-2)}>-2</button>
                            <button onClick={() => adjustHp(-1)} style={hpBtnStyle(-1)}>-1</button>
                            <button onClick={() => adjustHp(10)} style={hpBtnStyle(10)}>+10</button>
                            <button onClick={() => adjustHp(5)} style={hpBtnStyle(5)}>+5</button>
                            <button onClick={() => adjustHp(2)} style={hpBtnStyle(2)}>+2</button>
                            <button onClick={() => adjustHp(1)} style={hpBtnStyle(1)}>+1</button>
                        </div>

                        {/* Manual Input Section - Parity with VitalityControl */}
                        <div style={{
                            display: 'flex', gap: '8px', alignItems: 'center',
                            background: 'rgba(0,0,0,0.3)', padding: '6px', borderRadius: '8px',
                            border: '1px solid var(--color-gold-dim)', marginTop: '4px'
                        }}>
                            <span style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Personalizado</span>
                            <input
                                type="text"
                                inputMode="numeric"
                                placeholder="Cant"
                                value={manualAmount}
                                onChange={(e) => setManualAmount(e.target.value.replace(/\D/g, ''))}
                                style={{
                                    background: 'rgba(0,0,0,0.4)', border: '1px solid var(--color-gold-dim)',
                                    borderRadius: '4px', width: '60px', padding: '4px',
                                    color: 'var(--color-text-gold)', textAlign: 'center',
                                    fontFamily: 'var(--font-header)', fontWeight: 700,
                                    outline: 'none'
                                }}
                            />
                            <div style={{ display: 'flex', gap: '4px', flex: 1 }}>
                                <button onClick={() => applyManualAction(false)} style={{
                                    background: 'linear-gradient(135deg, #5c1a1a, #360b0b)',
                                    color: 'var(--color-parchment)', border: '1.5px solid #7a2020',
                                    borderRadius: '6px', flex: 1, padding: '4px', fontWeight: 800, cursor: 'pointer'
                                }}>-</button>
                                <button onClick={() => applyManualAction(true)} style={{
                                    background: 'linear-gradient(135deg, #2e4d2e, #1a2e1a)',
                                    color: 'var(--color-gold)', border: '1.5px solid var(--color-gold-dim)',
                                    borderRadius: '6px', flex: 1, padding: '4px', fontWeight: 800, cursor: 'pointer'
                                }}>+</button>
                            </div>
                        </div>
                    </div>
                )}
                {!isCollapsed && (
                    <>
                        <div style={{ height: '1.5px', background: 'var(--color-blood)', margin: '4px 0', opacity: 0.5 }} />

                        {/* Vitals: AC, HP, Speed */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: '0.85rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <Shield size={14} style={{ color: 'var(--color-gold)' }} />
                                <span style={labelStyle} translate="no">CA:</span>
                                <div style={{ width: '45px' }}>
                                    <SafeNumericInput
                                        value={data.ac}
                                        onChange={(val) => onUpdate?.(data.id, { ac: val })}
                                        readOnly={readOnly}
                                        style={rowInputStyle}
                                    />
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <Sword size={14} style={{ color: 'var(--color-blood)' }} />
                                <span style={labelStyle}>Inic:</span>
                                <div style={{ width: '45px' }}>
                                    <SafeNumericInput
                                        value={data.initiative}
                                        onChange={(val) => onUpdate?.(data.id, { initiative: val })}
                                        readOnly={readOnly}
                                        style={rowInputStyle}
                                    />
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <span style={labelStyle}>Vel:</span>
                                <input
                                    type="text"
                                    value={data.speed || ''}
                                    onChange={(e) => onUpdate?.(data.id, { speed: e.target.value })}
                                    placeholder="9m"
                                    readOnly={readOnly}
                                    style={{ ...rowInputStyle, width: '60px' }}
                                />
                            </div>
                        </div>

                        <div style={{ height: '1.5px', background: 'var(--color-blood)', margin: '4px 0', opacity: 0.5 }} />

                        {/* Stats Table */}
                        <div style={{
                            display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '4px',
                            textAlign: 'center', margin: '4px 0'
                        }}>
                            {['FUE', 'DES', 'CON', 'INT', 'SAB', 'CAR'].map((label, idx) => {
                                const keys = ['str', 'dex', 'con', 'int', 'wis', 'cha'] as const;
                                const val = data.stats?.[keys[idx]] ?? 10;
                                return (
                                    <MonsterStatItem
                                        key={`${label}-${idx}`}
                                        label={label}
                                        value={val}
                                        readOnly={readOnly}
                                        onChange={(newVal) => {
                                            const oldDexMod = calculateModifier(data.stats?.dex ?? 10);
                                            const newStats = { ...(data.stats || { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }), [keys[idx]]: newVal };
                                            const updates: Partial<Combatant> = { stats: newStats as any };

                                            // Automate Initiative if Dex changes and initiative was standard dex mod
                                            if (keys[idx] === 'dex') {
                                                const newDexMod = calculateModifier(newVal);
                                                if (data.initiative === oldDexMod) {
                                                    updates.initiative = newDexMod;
                                                }
                                            }

                                            onUpdate?.(data.id, updates);
                                        }}
                                    />
                                );
                            })}
                        </div>

                        <div style={{ height: '1.5px', background: 'var(--color-blood)', margin: '4px 0', opacity: 0.5 }} />

                        {/* Metadata Fields */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.85rem' }}>
                            <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                                <span style={labelStyle}>Salvaciones:</span>
                                <AutoExpandingTextarea value={data.savingThrows || ''} onChange={(val) => onUpdate?.(data.id, { savingThrows: val })} placeholder="Des +3, Sab +4..." style={rowInputStyle} readOnly={readOnly} />
                            </div>
                            <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                                <span style={labelStyle}>Habilidades:</span>
                                <AutoExpandingTextarea value={data.skills || ''} onChange={(val) => onUpdate?.(data.id, { skills: val })} placeholder="Percepción +3..." style={rowInputStyle} readOnly={readOnly} />
                            </div>
                            <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                                <span style={labelStyle}>Resistencias:</span>
                                <AutoExpandingTextarea value={data.resistances || ''} onChange={(val) => onUpdate?.(data.id, { resistances: val })} placeholder="Fuego, Veneno..." style={rowInputStyle} readOnly={readOnly} />
                            </div>
                            <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                                <span style={labelStyle}>Sentidos:</span>
                                <AutoExpandingTextarea value={data.senses || ''} onChange={(val) => onUpdate?.(data.id, { senses: val })} placeholder="Visión en la oscuridad..." style={rowInputStyle} readOnly={readOnly} />
                            </div>
                            <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                                <span style={labelStyle}>Idiomas:</span>
                                <AutoExpandingTextarea value={data.languages || ''} onChange={(val) => onUpdate?.(data.id, { languages: val })} placeholder="Común, Dracónico..." style={rowInputStyle} readOnly={readOnly} />
                            </div>
                            <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                                <span style={labelStyle}>Desafío:</span>
                                <AutoExpandingTextarea value={data.cr || ''} onChange={(val) => onUpdate?.(data.id, { cr: val })} placeholder="1/4 (50 XP)" style={rowInputStyle} readOnly={readOnly} />
                            </div>
                        </div>

                        <div style={{ height: '1px', background: 'var(--color-blood)', margin: '4px 0', opacity: 0.3 }} />

                        {/* Specialized Sections */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {/* Traits / Traits */}
                            {(data.traits || !readOnly) && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                    <span style={{ ...labelStyle, fontSize: '0.9rem', color: 'var(--color-blood)' }}>Rasgos</span>
                                    <AutoExpandingTextarea
                                        value={data.traits || ''}
                                        onChange={(val) => onUpdate?.(data.id, { traits: val })}
                                        placeholder="Sentido del olfato, tácticas de manada..."
                                        readOnly={readOnly}
                                        style={{ ...rowInputStyle, borderBottom: '1px solid rgba(139,0,0,0.2)' }}
                                    />
                                </div>
                            )}

                            {/* Actions */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                <span style={{ ...labelStyle, fontSize: '1rem', borderBottom: '1.5px solid var(--color-blood)', paddingBottom: '2px', marginBottom: '4px' }}>Acciones</span>
                                <AutoExpandingTextarea
                                    value={data.actions || ''}
                                    onChange={(val) => onUpdate?.(data.id, { actions: val })}
                                    placeholder="Mordisco: +4 al ataque, 1d6+2 daño..."
                                    readOnly={readOnly}
                                    style={{ ...rowInputStyle, borderBottom: 'none' }}
                                />
                            </div>

                            {/* Reactions */}
                            {(data.reactions || !readOnly) && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                    <span style={{ ...labelStyle, fontSize: '0.9rem', color: 'var(--color-blood)', borderBottom: '1px solid var(--color-blood)', paddingBottom: '1px' }}>Reacciones</span>
                                    <AutoExpandingTextarea
                                        value={data.reactions || ''}
                                        onChange={(val) => onUpdate?.(data.id, { reactions: val })}
                                        placeholder="Contraataque..."
                                        readOnly={readOnly}
                                        style={{ ...rowInputStyle, borderBottom: 'none' }}
                                    />
                                </div>
                            )}

                            {/* Legendary Actions */}
                            {(data.legendaryActions || !readOnly) && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                    <span style={{ ...labelStyle, fontSize: '0.9rem', color: 'var(--color-blood)', borderBottom: '1px solid var(--color-blood)', paddingBottom: '1px' }}>Acciones Legendarias</span>
                                    <AutoExpandingTextarea
                                        value={data.legendaryActions || ''}
                                        onChange={(val) => onUpdate?.(data.id, { legendaryActions: val })}
                                        placeholder="Detectar, Moverse..."
                                        readOnly={readOnly}
                                        style={{ ...rowInputStyle, borderBottom: 'none' }}
                                    />
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        );
    }

    // Fallback for non-monster (players/npcs)
    return (
        <div className="paper-card" style={{
            padding: '12px', marginBottom: '16px', position: 'relative',
            display: 'flex', flexDirection: 'column', gap: '8px',
            borderLeft: '4px solid var(--color-gold)'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h4 style={{ fontFamily: 'var(--font-header)', color: 'var(--color-text-gold)', margin: 0 }}>{data.name}</h4>
                <div style={{ display: 'flex', gap: '12px', fontSize: '0.85rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Shield size={14} style={{ color: 'var(--color-gold)' }} /> {data.ac}
                    </span>
                    <span>Inic: {data.initiative}</span>
                </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(0,0,0,0.1)', borderRadius: '4px', padding: '4px 8px' }}>
                <Heart size={14} style={{ color: percent < 50 ? 'var(--color-blood)' : 'var(--color-charcoal)' }} />
                <div style={{ width: '40px' }}>
                    <SafeNumericInput
                        value={data.hpCurrent}
                        onChange={(val) => onUpdate?.(data.id, { hpCurrent: val })}
                        style={{ fontWeight: 'bold', textAlign: 'center' }}
                    />
                </div>
                <span style={{ opacity: 0.6 }}>/ {data.hpMax}</span>
            </div>
        </div>
    );
};
