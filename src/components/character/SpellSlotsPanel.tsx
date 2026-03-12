import React, { useState } from 'react';
import { Sparkles, Moon, Settings2, Check, RefreshCw, ChevronDown } from 'lucide-react';

export interface SpellSlotLevel {
    current: number;
    max: number;
}

export type SpellSlotsState = Record<number, SpellSlotLevel>;

interface Props {
    slots: SpellSlotsState;
    level: number;
    onLevelChange: (level: number) => void;
    onChange: (level: number, current: number, max: number) => void;
    onLongRest: () => void;
}

// Standard Full Caster Progression (SRD) - [Cantrips, Lvl 1, 2, 3, 4, 5, 6, 7, 8, 9]
export const FULL_CASTER_SLOTS: Record<number, number[]> = {
    1: [3, 2],
    2: [3, 3],
    3: [3, 4, 2],
    4: [4, 4, 3],
    5: [4, 4, 3, 2],
    6: [4, 4, 3, 3],
    7: [4, 4, 3, 3, 1],
    8: [4, 4, 3, 3, 2],
    9: [4, 4, 3, 3, 3, 1],
    10: [5, 4, 3, 3, 3, 2],
    11: [5, 4, 3, 3, 3, 2, 1],
    12: [5, 4, 3, 3, 3, 2, 1],
    13: [5, 4, 3, 3, 3, 2, 1, 1],
    14: [5, 4, 3, 3, 3, 2, 1, 1],
    15: [5, 4, 3, 3, 3, 2, 1, 1, 1],
    16: [5, 4, 3, 3, 3, 2, 1, 1, 1],
    17: [5, 4, 3, 3, 3, 2, 1, 1, 1, 1],
    18: [5, 4, 3, 3, 3, 3, 1, 1, 1, 1],
    19: [5, 4, 3, 3, 3, 3, 2, 1, 1, 1],
    20: [5, 4, 3, 3, 3, 3, 2, 2, 1, 1],
};

export const SpellSlotsPanel: React.FC<Props> = ({ slots, level, onLevelChange, onChange, onLongRest }) => {
    const [isConfiguring, setIsConfiguring] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [localLevel, setLocalLevel] = useState(level.toString());

    React.useEffect(() => {
        setLocalLevel(level.toString());
    }, [level]);

    const toggleSlot = (levelNum: number, index: number) => {
        if (levelNum === 0) return; // Cantrips don't consume slots
        const currentLevelData = slots[levelNum];
        const newCurrent = index < currentLevelData.current ? index : index + 1;
        onChange(levelNum, newCurrent, currentLevelData.max);
    };

    const handleMaxChange = (levelNum: number, newMax: number) => {
        const currentLevelData = slots[levelNum];
        onChange(levelNum, Math.min(currentLevelData.current, newMax), newMax);
    };

    const applyStandardSlots = () => {
        const standard = FULL_CASTER_SLOTS[level] || [];
        // Reset all to 0 first, then apply standard
        for (let i = 0; i <= 9; i++) {
            const maxVal = standard[i] || 0;
            onChange(i, maxVal, maxVal);
        }
    };

    const handleLevelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setLocalLevel(value);
        const parsed = parseInt(value);
        if (!isNaN(parsed) && parsed >= 1 && parsed <= 20) {
            onLevelChange(parsed);
        }
    };

    const handleLevelBlur = () => {
        if (localLevel === '' || isNaN(parseInt(localLevel))) {
            setLocalLevel(level.toString());
        }
    };

    return (
        <div className="wood-card" style={{
            padding: '12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            position: 'relative' // Added for absolute positioning of the minimize button
        }}>
            {/* MINIMIZE BUTTON - Top-Right Corner */}
            <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                style={{
                    position: 'absolute',
                    top: '8px',
                    right: '8px',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(212,160,74,0.15)',
                    cursor: 'pointer',
                    color: 'var(--color-gold)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '4px',
                    borderRadius: '4px',
                    zIndex: 10,
                    transition: 'all 0.2s'
                }}
                className="hover-bright"
                title={isCollapsed ? "Expandir" : "Minimizar"}
            >
                <ChevronDown
                    size={14}
                    style={{
                        transform: isCollapsed ? 'rotate(-90deg)' : 'none',
                        transition: 'transform 0.3s'
                    }}
                />
            </button>

            {/* Header with Level and Controls */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '8px',
                paddingRight: '28px' // Space for the minimize button
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <h3 style={{
                        fontSize: '0.9rem', margin: 0, fontWeight: 800,
                        color: 'var(--color-text-gold)', textTransform: 'uppercase',
                        display: 'flex', alignItems: 'center', gap: '6px'
                    }}>
                        <Sparkles size={16} /> Magia
                    </h3>

                    {/* Player Level Input - IMPROVED VISIBILITY */}
                    <div style={{
                        display: 'flex', alignItems: 'center', gap: '8px',
                        background: 'linear-gradient(135deg, var(--color-wood-dark), #1a1510)',
                        padding: '4px 10px', borderRadius: '8px',
                        border: '2px solid var(--color-gold-dim)',
                        boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.5), 0 0 10px rgba(212,160,74,0.1)',
                    }}>
                        <span style={{
                            fontSize: '10px', fontWeight: 900, color: 'var(--color-text-muted)',
                            letterSpacing: '0.1em'
                        }}>NIVEL</span>
                        <input
                            type="number"
                            min="1" max="20"
                            value={localLevel}
                            onChange={handleLevelChange}
                            onBlur={handleLevelBlur}
                            style={{
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(212,160,74,0.3)',
                                color: 'var(--color-gold)',
                                width: '40px',
                                padding: '2px 4px',
                                borderRadius: '4px',
                                fontSize: '1rem',
                                fontWeight: 800,
                                textAlign: 'center',
                                outline: 'none',
                                transition: 'all 0.2s'
                            }}
                        />
                        <button
                            onClick={applyStandardSlots}
                            title="Sugerir según nivel"
                            className="hover-bright"
                            style={{
                                background: 'var(--color-gold)',
                                border: 'none',
                                cursor: 'pointer',
                                color: 'var(--color-text-dark)',
                                padding: '4px',
                                borderRadius: '4px',
                                display: 'flex',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
                                transition: 'all 0.2s'
                            }}
                        >
                            <RefreshCw size={14} />
                        </button>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <button
                        onClick={() => setIsConfiguring(!isConfiguring)}
                        style={{
                            background: 'none', cursor: 'pointer',
                            color: isConfiguring ? 'var(--color-gold)' : 'var(--color-text-muted)',
                            display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px',
                            padding: '6px 8px', borderRadius: '4px',
                            backgroundColor: isConfiguring ? 'rgba(212,160,74,0.15)' : 'rgba(255,255,255,0.03)',
                            border: `1px solid ${isConfiguring ? 'var(--color-gold)' : 'rgba(212,160,74,0.2)'}`
                        }}
                    >
                        {isConfiguring ? <Check size={14} /> : <Settings2 size={14} />}
                        <span style={{ fontWeight: 700 }}>{isConfiguring ? 'LISTO' : 'GESTOR'}</span>
                    </button>
                    <button
                        onClick={onLongRest}
                        className="plaque-btn"
                        style={{ padding: '6px 10px', fontSize: '10px', display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                        <Moon size={12} /> Descanso Largo
                    </button>
                </div>
            </div>

            {/* Slots Grid */}
            {!isCollapsed && (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
                    gap: '8px'
                }}>
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(levelNum => {
                        const data = slots[levelNum] || { current: 0, max: 0 };
                        // Auto-hide levels that are 0 max and not in config mode
                        if (data.max === 0 && !isConfiguring) return null;

                        const isCantrip = levelNum === 0;

                        return (
                            <div key={levelNum} style={{
                                background: isCantrip
                                    ? 'linear-gradient(135deg, rgba(30,35,40,0.8), rgba(10,15,20,0.8))'
                                    : 'linear-gradient(135deg, rgba(30,25,20,0.8), rgba(15,12,10,0.8))',
                                border: `1px solid ${data.current > 0 || isCantrip ? 'var(--color-gold-dim)' : 'rgba(255,255,255,0.1)'}`,
                                borderRadius: '10px',
                                padding: '8px',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '8px',
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                boxShadow: data.current > 0 ? '0 4px 12px rgba(0,0,0,0.4), inset 0 0 10px rgba(212,160,74,0.05)' : '0 2px 4px rgba(0,0,0,0.2)'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(212,160,74,0.1)', paddingBottom: '4px', marginBottom: '2px' }}>
                                    <span style={{
                                        fontSize: '10px', fontWeight: 900,
                                        color: isCantrip ? 'var(--color-accent-teal)' : 'var(--color-text-muted)',
                                        letterSpacing: '0.05em'
                                    }}>{isCantrip ? 'TRUCOS' : `NIVEL ${levelNum}`}</span>
                                    {isConfiguring && (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <button
                                                onClick={() => handleMaxChange(levelNum, Math.max(0, data.max - 1))}
                                                style={miniBtnStyle}
                                            >-</button>
                                            <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-gold)', width: '12px', textAlign: 'center' }}>{data.max}</span>
                                            <button
                                                onClick={() => handleMaxChange(levelNum, Math.min(isCantrip ? 6 : 4, data.max + 1))}
                                                style={miniBtnStyle}
                                            >+</button>
                                        </div>
                                    )}
                                </div>

                                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', minHeight: '16px', justifyContent: 'center' }}>
                                    {Array.from({ length: data.max }).map((_, i) => (
                                        <div
                                            key={i}
                                            onClick={() => toggleSlot(levelNum, i)}
                                            style={{
                                                cursor: isCantrip ? 'default' : 'pointer',
                                                color: isCantrip ? 'var(--color-accent-teal)' : (i < data.current ? 'var(--color-gold)' : 'rgba(255,255,255,0.05)'),
                                                filter: (i < data.current || isCantrip) ? `drop-shadow(0 0 8px ${isCantrip ? 'rgba(45,160,163,0.4)' : 'rgba(212,160,74,0.6)'})` : 'none',
                                                transition: 'all 0.2s transform active:scale-95',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                padding: '2px',
                                                opacity: isCantrip ? 0.8 : 1
                                            }}
                                        >
                                            <Sparkles
                                                size={isCantrip ? 22 : 26}
                                                fill={(i < data.current || isCantrip) ? 'currentColor' : 'transparent'}
                                                strokeWidth={(i < data.current || isCantrip) ? 1.5 : 0.8}
                                            />
                                        </div>
                                    ))}
                                    {data.max === 0 && isConfiguring && (
                                        <span style={{ fontSize: '8px', color: 'var(--color-text-muted)', fontStyle: 'italic', opacity: 0.5 }}>Deshabilitado</span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {!isCollapsed && !Object.values(slots).some(s => s.max > 0) && !isConfiguring && (
                <div style={{
                    textAlign: 'center', padding: '30px', opacity: 0.5, fontSize: '0.85rem', fontStyle: 'italic',
                    background: 'rgba(0,0,0,0.1)', borderRadius: '12px', border: '1px dashed rgba(212,160,74,0.2)'
                }}>
                    No hay espacios de conjuro para el nivel {level}.<br />
                    Pulsa <RefreshCw size={12} style={{ verticalAlign: 'middle', color: 'var(--color-gold)' }} /> para sugerir según tu clase.
                </div>
            )}
        </div>
    );
};

const miniBtnStyle: React.CSSProperties = {
    background: 'var(--color-wood-dark)',
    border: '1px solid var(--color-gold-dim)',
    color: 'var(--color-gold)',
    width: '20px',
    height: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    fontWeight: 900,
    cursor: 'pointer',
    borderRadius: '4px',
    transition: 'all 0.1s',
    boxShadow: '0 2px 4px rgba(0,0,0,0.3)'
};
