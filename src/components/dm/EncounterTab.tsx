import React from 'react';
import { CombatantCard } from './CombatantCard';
import type { Combatant } from './CombatantCard';
import { Swords, Plus } from 'lucide-react';

interface Props {
    name: string;
    combatants: Combatant[];
    onUpdate: (id: string, updates: Partial<Combatant>) => void;
    onDuplicate: (id: string) => void;
    onRemove: (id: string) => void;
    onAddMonster: () => void;
    onSaveToBestiary?: (monster: Combatant) => void;
}

export const EncounterTab: React.FC<Props> = ({
    name,
    combatants,
    onUpdate,
    onDuplicate,
    onRemove,
    onAddMonster,
    onSaveToBestiary
}) => {
    // Sort by Initiative Descending
    const sorted = [...combatants].sort((a, b) => b.initiative - a.initiative);

    return (
        <div className="flex flex-col gap-4">
            <div className="flex justify-between items-center border-b border-[var(--color-gold-dim)] pb-2">
                <h3 className="flex items-center gap-2 m-0 text-lg"><Swords size={20} /> {name}</h3>
                <button
                    onClick={onAddMonster}
                    className="flex items-center gap-1 text-xs font-bold uppercase bg-[var(--color-blood)] text-[var(--color-gold)] px-3 py-2 rounded-md border border-[var(--color-gold-dim)] hover:bg-[var(--color-gold)] hover:text-[var(--color-blood)] transition-all"
                >
                    <Plus size={14} /> Añadir
                </button>
            </div>

            <div className="flex flex-col gap-4">
                {sorted.length === 0 ? (
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '40px 20px',
                        gap: '20px',
                        minHeight: '200px'
                    }}>
                        <div className="italic text-sm" style={{ opacity: 0.35, letterSpacing: '0.05em' }}>
                            No hay combatientes aún.
                        </div>
                        <button
                            onClick={onAddMonster}
                            className="wood-card"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '12px 24px',
                                cursor: 'pointer',
                                border: '1px solid var(--color-gold-dim)',
                                boxShadow: '0 4px 15px rgba(0,0,0,0.4)',
                                transition: 'all 0.3s ease',
                                background: 'linear-gradient(135deg, var(--color-wood-mid), var(--color-wood-dark))'
                            }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.transform = 'translateY(-2px)';
                                e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.5)';
                                e.currentTarget.style.borderColor = 'var(--color-gold)';
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.4)';
                                e.currentTarget.style.borderColor = 'var(--color-gold-dim)';
                            }}
                        >
                            <Plus size={20} style={{ color: 'var(--color-gold)' }} />
                            <span style={{
                                color: 'var(--color-text-gold)',
                                fontWeight: 'bold',
                                fontFamily: 'var(--font-header)',
                                fontSize: '1.1rem',
                                letterSpacing: '0.05em'
                            }}>
                                AÑADIR MONSTRUO
                            </span>
                        </button>
                    </div>
                ) : (
                    sorted.map(c => (
                        <CombatantCard
                            key={c.id}
                            data={c}
                            onUpdate={onUpdate}
                            onDuplicate={onDuplicate}
                            onRemove={onRemove}
                            onSaveToBestiary={onSaveToBestiary}
                        />
                    ))
                )}
            </div>
        </div>
    );
};
