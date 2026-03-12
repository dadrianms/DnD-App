import React, { useState, useEffect } from 'react';
import { Heart, RefreshCcw } from 'lucide-react';

interface Props {
    current: number;
    max: number;
    temp?: number;
    onChange: (newCurrent: number) => void;
    onMaxChange: (newMax: number) => void;
}

export const VitalityControl: React.FC<Props> = ({ current, max, temp: _temp = 0, onChange, onMaxChange }) => {
    const percent = Math.min(100, Math.max(0, (current / max) * 100));

    // Local state for smooth input editing
    const [localCurrent, setLocalCurrent] = useState(String(current));
    const [localMax, setLocalMax] = useState(String(max));
    const [manualAmount, setManualAmount] = useState<string>('');

    useEffect(() => { setLocalCurrent(String(current)); }, [current]);
    useEffect(() => { setLocalMax(String(max)); }, [max]);

    const handleCurrentChange = (val: string) => {
        setLocalCurrent(val);
        const parsed = parseInt(val);
        if (!isNaN(parsed)) onChange(parsed);
    };

    const handleMaxChange = (val: string) => {
        setLocalMax(val);
        const parsed = parseInt(val);
        if (!isNaN(parsed) && parsed > 0) onMaxChange(parsed);
    };

    const adjustHp = (amount: number) => {
        // Removed Math.min(max, ...) to allow exceeding max HP
        onChange(Math.max(0, current + amount));
    };

    const applyManualAction = (isAdd: boolean) => {
        const val = parseInt(manualAmount);
        if (isNaN(val) || val <= 0) return;
        adjustHp(isAdd ? val : -val);
        setManualAmount('');
    };

    const btnStyle = (val: number, isManual?: boolean, manualColor?: 'green' | 'red') => {
        const isPos = isManual ? manualColor === 'green' : val > 0;
        const baseColor = isPos ? '#2e4d2e' : '#5c1a1a';
        const shadowColor = isPos ? '#1a2e1a' : '#360b0b';

        return {
            background: `linear-gradient(135deg, ${baseColor}, ${shadowColor})`,
            color: isPos ? 'var(--color-gold)' : 'var(--color-parchment)',
            border: `1.5px solid ${isPos ? 'var(--color-gold-dim)' : '#7a2020'}`,
            borderRadius: '6px',
            padding: isManual ? '6px 12px' : '10px 4px',
            fontSize: isManual ? '1.1rem' : '0.95rem',
            fontWeight: 800,
            cursor: 'pointer',
            transition: 'all 0.2s',
            boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'var(--font-header)',
            minWidth: isManual ? '45px' : 'auto',
            margin: '2px', // Added a bit of margin to separate them more
        };
    };

    const inputStyle: React.CSSProperties = {
        background: 'transparent',
        border: 'none',
        color: 'var(--color-parchment)',
        fontFamily: 'var(--font-header)',
        fontWeight: 700,
        textAlign: 'center',
        outline: 'none',
        padding: 0,
        margin: 0,
    };

    return (
        <div style={{ padding: '4px 8px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyItems: 'start' }}>
                <span style={{
                    fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-text-muted)',
                    textTransform: 'uppercase', letterSpacing: '0.05em'
                }}>
                    ♥️ Puntos de Golpe
                </span>
            </div>

            {/* Main HP Bar Container */}
            <div style={{
                position: 'relative', height: '60px',
                background: 'var(--color-charcoal)', borderRadius: '12px',
                border: '2px solid var(--color-charcoal-light)',
                overflow: 'hidden', boxShadow: 'inset 0 4px 12px rgba(0,0,0,0.5)'
            }}>
                {/* Fill */}
                <div
                    style={{
                        position: 'absolute', top: 0, bottom: 0, left: 0,
                        width: `${Math.min(100, percent)}%`,
                        background: percent > 100
                            ? 'linear-gradient(90deg, #b22222, #ff4d4d, #b22222)' // Brighter for overflow
                            : 'linear-gradient(90deg, #7a2020, #b22222, #7a2020)',
                        transition: 'width 0.6s cubic-bezier(0.23, 1, 0.32, 1)',
                        boxShadow: 'inset 0 0 15px rgba(0,0,0,0.5)',
                        borderRight: '1px solid rgba(255,255,255,0.2)'
                    }}
                />

                {/* Text Overlay */}
                <div style={{
                    position: 'absolute', inset: 0, display: 'flex',
                    alignItems: 'center', justifyContent: 'center', gap: '6px', zIndex: 10
                }}>
                    <Heart
                        size={22}
                        style={{
                            color: percent < 20 ? '#ff4444' : percent > 100 ? 'var(--color-gold)' : 'var(--color-parchment)',
                            filter: 'drop-shadow(0 0 4px rgba(0,0,0,0.8))'
                        }}
                        fill={percent < 20 ? '#7a2020' : percent > 100 ? 'var(--color-gold-dim)' : 'currentColor'}
                    />

                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                        <input
                            type="number"
                            value={localCurrent}
                            onChange={(e) => handleCurrentChange(e.target.value)}
                            style={{
                                ...inputStyle, fontSize: '2.5rem', width: '70px',
                                color: current > max ? 'var(--color-gold)' : 'var(--color-parchment)'
                            }}
                        />
                        <span style={{ fontSize: '1.2rem', color: 'var(--color-text-muted)', fontWeight: 300 }}>/</span>
                        <input
                            type="number"
                            value={localMax}
                            onChange={(e) => handleMaxChange(e.target.value)}
                            style={{ ...inputStyle, fontSize: '1.5rem', width: '45px', color: 'var(--color-text-muted)' }}
                        />
                    </div>

                    {/* Reset HP Button */}
                    <button
                        onClick={() => onChange(max)}
                        title="Reiniciar Vida al Máximo"
                        style={{
                            position: 'absolute', right: '12px',
                            background: 'none', border: 'none', cursor: 'pointer',
                            color: 'var(--color-gold-dim)', display: 'flex', alignItems: 'center', opacity: 0.8,
                            padding: '4px', borderRadius: '4px'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-gold)'}
                        onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-gold-dim)'}
                    >
                        <RefreshCcw size={16} />
                    </button>
                </div>
            </div>

            {/* Quick Actions Grid */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
                    {/* Damage constants */}
                    <button onClick={() => adjustHp(-10)} style={btnStyle(-10)}>-10</button>
                    <button onClick={() => adjustHp(-5)} style={btnStyle(-5)}>-5</button>
                    <button onClick={() => adjustHp(-2)} style={btnStyle(-2)}>-2</button>
                    <button onClick={() => adjustHp(-1)} style={btnStyle(-1)}>-1</button>

                    {/* Heal constants */}
                    <button onClick={() => adjustHp(10)} style={btnStyle(10)}>+10</button>
                    <button onClick={() => adjustHp(5)} style={btnStyle(5)}>+5</button>
                    <button onClick={() => adjustHp(2)} style={btnStyle(2)}>+2</button>
                    <button onClick={() => adjustHp(1)} style={btnStyle(1)}>+1</button>
                </div>

                {/* Manual Input Section */}
                <div style={{
                    display: 'flex', gap: '8px', alignItems: 'center',
                    background: 'rgba(0,0,0,0.2)', padding: '6px', borderRadius: '8px',
                    border: '1px solid var(--color-gold-dim)'
                }}>
                    <span style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Personalizado</span>
                    <input
                        type="number"
                        placeholder="Amt"
                        value={manualAmount}
                        onChange={(e) => setManualAmount(e.target.value)}
                        style={{
                            background: 'rgba(0,0,0,0.4)', border: '1px solid var(--color-gold-dim)',
                            borderRadius: '4px', width: '60px', padding: '4px',
                            color: 'var(--color-text-gold)', textAlign: 'center',
                            fontFamily: 'var(--font-header)', fontWeight: 700,
                            outline: 'none'
                        }}
                    />
                    <div style={{ display: 'flex', gap: '4px', flex: 1 }}>
                        <button onClick={() => applyManualAction(false)} style={{ ...btnStyle(0, true, 'red'), flex: 1 }}>-</button>
                        <button onClick={() => applyManualAction(true)} style={{ ...btnStyle(0, true, 'green'), flex: 1 }}>+</button>
                    </div>
                </div>
            </div>
        </div>
    );
};
