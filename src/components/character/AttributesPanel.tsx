import React, { useState, useEffect } from 'react';
import { calculateModifier, formatModifier } from '../../lib/utils';

interface Attributes {
    str: number;
    dex: number;
    con: number;
    int: number;
    wis: number;
    cha: number;
}

interface Props {
    attributes: Attributes;
    onChange?: (attr: keyof Attributes, value: number) => void;
}

// Orden oficial de la hoja de personaje D&D 5e
const STAT_ORDER: { key: keyof Attributes; label: string; abbr: string }[] = [
    { key: 'str', label: 'Fuerza', abbr: 'FUE' },
    { key: 'dex', label: 'Destreza', abbr: 'DES' },
    { key: 'con', label: 'Constitución', abbr: 'CON' },
    { key: 'int', label: 'Inteligencia', abbr: 'INT' },
    { key: 'wis', label: 'Sabiduría', abbr: 'SAB' },
    { key: 'cha', label: 'Carisma', abbr: 'CAR' },
];

import { ChevronDown } from 'lucide-react';

export const AttributesPanel: React.FC<Props> = ({ attributes, onChange }) => {
    const [isCollapsed, setIsCollapsed] = useState(false);

    return (
        <div className="wood-card">
            <h3
                onClick={() => setIsCollapsed(!isCollapsed)}
                style={{
                    fontSize: '0.95rem',
                    margin: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    paddingBottom: isCollapsed ? 0 : '8px',
                    borderBottom: isCollapsed ? 'none' : '1px solid var(--color-gold-dim)',
                    marginBottom: isCollapsed ? 0 : '12px',
                }}
            >
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    📊 Características
                </span>
                <ChevronDown
                    size={16}
                    style={{
                        transform: isCollapsed ? 'rotate(-90deg)' : 'none',
                        transition: 'transform 0.3s ease',
                        opacity: 0.6
                    }}
                />
            </h3>

            {!isCollapsed && (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '12px',
                    paddingTop: '4px',
                }}>
                    {STAT_ORDER.map(({ key, label, abbr }) => {
                        const value = attributes[key];
                        const mod = calculateModifier(value);
                        const modStr = formatModifier(mod);

                        return (
                            <StatSquare
                                key={key}
                                abbr={abbr}
                                label={label}
                                value={value}
                                modStr={modStr}
                                onChange={(newVal) => onChange?.(key, newVal)}
                            />
                        );
                    })}
                </div>
            )}
        </div>
    );
};

/* Individual Stat Square with local string state for clean editing */
const StatSquare = ({ abbr, label, value, modStr, onChange }: {
    abbr: string; label: string; value: number; modStr: string;
    onChange: (val: number) => void;
}) => {
    const [display, setDisplay] = useState(String(value));

    // Sync when parent value changes externally
    useEffect(() => {
        setDisplay(String(value));
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const raw = e.target.value;
        setDisplay(raw); // Allow empty string visually
        const parsed = parseInt(raw);
        if (!isNaN(parsed)) {
            onChange(parsed);
        }
    };

    const handleBlur = () => {
        // If left empty, reset to 0
        if (display === '' || isNaN(parseInt(display))) {
            setDisplay('0');
            onChange(0);
        }
    };

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            position: 'relative',
        }}>
            <div style={{
                width: '100%',
                aspectRatio: '1',
                background: 'linear-gradient(135deg, var(--color-wood-mid) 0%, var(--color-wood-dark) 100%)',
                border: '2px solid var(--color-gold-dim)',
                borderRadius: '12px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                overflow: 'visible',
                boxShadow: '0 4px 12px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.08)',
                transition: 'all 0.3s ease',
            }}>
                <span translate="no" style={{
                    position: 'absolute',
                    top: '6px',
                    fontSize: '10px',
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    color: 'var(--color-text-muted)',
                    textTransform: 'uppercase',
                    fontFamily: 'var(--font-ui)',
                }}>
                    {abbr}
                </span>

                <input
                    type="number"
                    value={display}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    style={{
                        width: '60px',
                        fontSize: '1.8rem',
                        fontFamily: 'var(--font-header)',
                        fontWeight: 700,
                        background: 'transparent',
                        border: 'none',
                        textAlign: 'center',
                        color: 'var(--color-text-warm)',
                        outline: 'none',
                        padding: 0,
                        marginTop: '4px',
                    }}
                />

                <span translate="no" style={{
                    position: 'absolute',
                    bottom: '6px',
                    fontSize: '8px',
                    fontFamily: 'var(--font-ui)',
                    color: 'var(--color-text-muted)',
                    letterSpacing: '0.05em',
                    opacity: 0.8,
                }}>
                    {label}
                </span>
            </div>

            {/* Modifier Badge */}
            <div style={{
                position: 'absolute',
                bottom: '-10px',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, var(--color-bg-deep), var(--color-bg-main))',
                border: '2px solid var(--color-gold)',
                color: 'var(--color-gold-bright)',
                fontFamily: 'var(--font-header)',
                fontWeight: 700,
                fontSize: '0.8rem',
                boxShadow: '0 2px 8px rgba(0,0,0,0.4), 0 0 6px var(--color-gold-glow)',
                zIndex: 10,
            }}>
                {modStr}
            </div>
        </div>
    );
};
