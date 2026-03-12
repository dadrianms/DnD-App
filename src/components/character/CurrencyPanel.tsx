import React, { useState, useEffect } from 'react';
import { Coins, ChevronDown, ChevronRight } from 'lucide-react';

interface Currency {
    pp: number;
    gp: number;
    ep: number;
    sp: number;
    cp: number;
}

interface Props {
    currency: Currency;
    onChange: (key: keyof Currency, value: number) => void;
}

const COIN_INFO: { key: keyof Currency; label: string; color: string }[] = [
    { key: 'pp', label: 'Platino', color: '#e0e0e0' },
    { key: 'gp', label: 'Oro', color: '#e8b94a' },
    { key: 'ep', label: 'Electrum', color: '#a8c0b0' },
    { key: 'sp', label: 'Plata', color: '#c0c0c0' },
    { key: 'cp', label: 'Cobre', color: '#b87333' },
];

/* Individual coin input with local state for clean editing */
const CoinInput = ({ value, color, label, abbr, onChange }: {
    value: number; color: string; label: string; abbr: string;
    onChange: (val: number) => void;
}) => {
    const [display, setDisplay] = useState(String(value));

    useEffect(() => { setDisplay(String(value)); }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const raw = e.target.value;
        setDisplay(raw);
        const parsed = parseInt(raw);
        if (!isNaN(parsed) && parsed >= 0) onChange(parsed);
    };

    const handleBlur = () => {
        if (display === '' || isNaN(parseInt(display))) {
            setDisplay('0');
            onChange(0);
        }
    };

    return (
        <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
        }}>
            <div style={{
                width: '100%',
                background: 'linear-gradient(135deg, var(--color-wood-mid), var(--color-wood-dark))',
                border: '2px solid var(--color-gold-dim)',
                borderRadius: '10px',
                padding: '8px 4px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '2px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.08)',
            }}>
                {/* Coin icon */}
                <div style={{
                    width: '22px', height: '22px', borderRadius: '50%',
                    background: `radial-gradient(circle at 35% 35%, ${color}, ${color}88)`,
                    border: `1.5px solid ${color}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '9px', fontWeight: 900, color: '#1a0f0a',
                    boxShadow: `0 0 6px ${color}44`,
                }}>
                    {abbr.charAt(0)}
                </div>

                {/* Input */}
                <input
                    type="number"
                    value={display}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    style={{
                        width: '48px',
                        fontSize: '1.1rem',
                        fontFamily: 'var(--font-header)',
                        fontWeight: 700,
                        background: 'transparent',
                        border: 'none',
                        textAlign: 'center',
                        color: 'var(--color-text-warm)',
                        outline: 'none',
                        padding: 0,
                    }}
                />

                {/* Label */}
                <span style={{
                    fontSize: '8px', fontWeight: 700, textTransform: 'uppercase',
                    color: 'var(--color-text-muted)', letterSpacing: '0.05em',
                }}>
                    {label}
                </span>
            </div>
        </div>
    );
};

export const CurrencyPanel: React.FC<Props> = ({ currency, onChange }) => {
    const [showRates, setShowRates] = useState(false);
    const totalGold = (
        currency.pp * 10 +
        currency.gp +
        currency.ep * 0.5 +
        currency.sp * 0.1 +
        currency.cp * 0.01
    ).toFixed(2);

    return (
        <div className="wood-card">
            {/* Header */}
            <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                borderBottom: '1px solid var(--color-gold-dim)', paddingBottom: '8px', marginBottom: '12px',
            }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0, fontSize: '0.95rem' }}>
                    <Coins size={18} style={{ color: 'var(--color-gold)' }} />
                    Bóveda
                </h3>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, opacity: 0.8 }}>
                    Total: {totalGold} <span style={{ color: 'var(--color-gold-dim)' }}>PO</span>
                </div>
            </div>

            {/* Coin Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '6px' }}>
                {COIN_INFO.map(({ key, label, color }) => {
                    const abbrMap: Record<string, string> = {
                        pp: 'PPT',
                        gp: 'PO',
                        ep: 'PE',
                        sp: 'PP',
                        cp: 'PC'
                    };
                    return (
                        <CoinInput
                            key={key}
                            value={currency[key]}
                            color={color}
                            label={label}
                            abbr={abbrMap[key]}
                            onChange={(val) => onChange(key, val)}
                        />
                    );
                })}
            </div>

            {/* Exchange Rate Toggle */}
            <button
                onClick={() => setShowRates(!showRates)}
                style={{
                    marginTop: '12px', width: '100%', padding: '8px',
                    background: 'rgba(255,215,0,0.05)', borderRadius: '8px',
                    border: '1px solid var(--color-gold-dim)',
                    color: 'var(--color-text-gold)', fontSize: '0.75rem', fontWeight: 700,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                    cursor: 'pointer'
                }}
            >
                {showRates ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                Tipos de Cambio
            </button>

            {/* Exchange Rate Legend */}
            {showRates && (
                <div style={{
                    marginTop: '8px',
                    padding: '8px 10px',
                    background: 'rgba(0,0,0,0.2)',
                    borderRadius: '8px',
                    border: '1px solid rgba(255,255,255,0.05)',
                }}>
                    <div style={{
                        fontSize: '9px', fontWeight: 700, textTransform: 'uppercase',
                        color: 'var(--color-text-muted)', marginBottom: '6px', letterSpacing: '0.1em',
                    }}>
                        📜 Conversión estándar
                    </div>
                    <div style={{
                        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3px',
                        fontSize: '0.7rem', color: 'var(--color-text-muted)', lineHeight: 1.5,
                    }}>
                        <span>1 PPT = 10 PO</span>
                        <span>1 PO = 10 PP</span>
                        <span>1 PO = 2 PE</span>
                        <span>1 PE = 5 PP</span>
                        <span>1 PP = 10 PC</span>
                    </div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', marginTop: '4px', fontStyle: 'italic', opacity: 0.7 }}>
                        PPT=Platino · PO=Oro · PE=Electrum · PP=Plata · PC=Cobre
                    </div>
                </div>
            )}
        </div>
    );
};
