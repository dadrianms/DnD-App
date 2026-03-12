import React, { useState, useEffect } from 'react';
import { Shield, Sparkles, Award, Zap } from 'lucide-react';

interface Props {
    ac: number;
    onAcChange: (val: number) => void;
    initiative: number;
    initiativeManualBonus?: number;
    onInitiativeChange: (val: number) => void;
    inspiration: boolean;
    onInspirationChange: (val: boolean) => void;
    profBonus: number;
    onProfBonusChange: (val: number) => void;
}

/* Reusable input cell with local editing state */
const StatCell = ({ value, onChange, icon: Icon, label, color, readOnly, isModified }: {
    value: number; onChange?: (val: number) => void;
    icon: React.FC<{ size?: number; style?: React.CSSProperties }>;
    label: string; color: string; readOnly?: boolean;
    isModified?: boolean;
}) => {
    const [display, setDisplay] = useState(String(value));
    useEffect(() => { setDisplay(String(value)); }, [value]);

    return (
        <div style={{
            flex: 1,
            background: 'linear-gradient(135deg, var(--color-wood-mid), var(--color-wood-dark))',
            border: '2px solid var(--color-gold-dim)',
            borderRadius: '12px',
            padding: '10px 6px 8px',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.08)',
        }}>
            <Icon size={18} style={{ color }} />
            {readOnly ? (
                <div style={{
                    height: '27px', /* match input height roughly */
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.4rem', fontFamily: 'var(--font-header)',
                    fontWeight: 700, color: 'var(--color-text-warm)',
                }}>
                    {value > 0 ? `+${value}` : value}
                </div>
            ) : (
                <input
                    type="number"
                    value={display}
                    onChange={(e) => {
                        setDisplay(e.target.value);
                        const n = parseInt(e.target.value);
                        if (!isNaN(n) && onChange) onChange(n);
                    }}
                    onBlur={() => {
                        if (display === '' || isNaN(parseInt(display))) {
                            setDisplay(String(value));
                        }
                    }}
                    style={{
                        width: '48px', fontSize: '1.4rem', fontFamily: 'var(--font-header)',
                        fontWeight: 700, background: 'transparent', border: 'none',
                        textAlign: 'center',
                        color: isModified ? 'var(--color-copper-light)' : 'var(--color-text-warm)',
                        outline: 'none', padding: 0,
                        textShadow: isModified ? '0 0 8px rgba(205,127,50,0.4)' : 'none'
                    }}
                />
            )}
            <span style={{
                fontSize: '8px', fontWeight: 700, textTransform: 'uppercase',
                color: 'var(--color-text-muted)', letterSpacing: '0.08em',
            }}>{label}</span>
        </div>
    );
};

export const CombatStatsPanel: React.FC<Props> = ({
    ac, onAcChange,
    initiative, initiativeManualBonus = 0, onInitiativeChange,
    inspiration, onInspirationChange,
    profBonus, onProfBonusChange,
}) => {
    return (
        <div style={{ display: 'flex', gap: '8px' }}>
            {/* Proficiency Bonus */}
            <StatCell
                value={profBonus}
                onChange={onProfBonusChange}
                icon={Award}
                label="Competencia"
                color="var(--color-gold)"
            />

            {/* Armor Class */}
            <StatCell
                value={ac}
                onChange={onAcChange}
                icon={Shield}
                label="Clase Armadura"
                color="var(--color-copper-light)"
            />

            {/* Initiative */}
            <StatCell
                value={initiative}
                onChange={onInitiativeChange}
                icon={Zap}
                label="Iniciativa"
                color="var(--color-gold-bright)"
                isModified={initiativeManualBonus !== 0}
            />

            {/* Inspiration */}
            <div style={{
                flex: 1,
                background: inspiration
                    ? 'linear-gradient(135deg, rgba(212,160,74,0.25), var(--color-wood-dark))'
                    : 'linear-gradient(135deg, var(--color-wood-mid), var(--color-wood-dark))',
                border: `2px solid ${inspiration ? 'var(--color-gold)' : 'var(--color-gold-dim)'}`,
                borderRadius: '12px',
                padding: '10px 6px 8px',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
                boxShadow: inspiration
                    ? '0 0 12px rgba(212,160,74,0.3), inset 0 1px 0 rgba(255,255,255,0.08)'
                    : '0 2px 8px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.08)',
                cursor: 'pointer',
                transition: 'all 0.3s',
            }}
                onClick={() => onInspirationChange(!inspiration)}
            >
                <Sparkles size={18} style={{ color: inspiration ? 'var(--color-gold)' : 'var(--color-text-muted)' }} />
                <div style={{
                    fontSize: '1.4rem', fontFamily: 'var(--font-header)', fontWeight: 700,
                    color: inspiration ? 'var(--color-text-gold)' : 'var(--color-text-muted)',
                }}>
                    {inspiration ? '✦' : '○'}
                </div>
                <span style={{
                    fontSize: '8px', fontWeight: 700, textTransform: 'uppercase',
                    color: 'var(--color-text-muted)', letterSpacing: '0.08em',
                }}>Inspiración</span>
            </div>
        </div>
    );
};
