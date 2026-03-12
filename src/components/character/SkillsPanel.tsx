import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface Attributes {
    str: number; dex: number; con: number; int: number; wis: number; cha: number;
}

interface Props {
    attributes: Attributes;
    profBonus: number;
    skillProficiencies: string[];
    skillExpertise: string[];
    saveProficiencies: string[];
    skillManualBonuses: Record<string, number>;
    saveManualBonuses: Record<string, number>;
    onToggleSkillProf: (skill: string) => void;
    onToggleSkillExpertise: (skill: string) => void;
    onToggleSaveProf: (save: string) => void;
    onSetManualBonus: (skill: string, bonus: number) => void;
    onSetSaveManualBonus: (save: string, bonus: number) => void;
}

type AbilityKey = keyof Attributes;

interface SkillDef {
    name: string;
    ability: AbilityKey;
    abilityLabel: string;
}

const SKILLS: SkillDef[] = [
    { name: 'Acrobacias', ability: 'dex', abilityLabel: 'DES' },
    { name: 'Trato con Animales', ability: 'wis', abilityLabel: 'SAB' },
    { name: 'Arcanos', ability: 'int', abilityLabel: 'INT' },
    { name: 'Atletismo', ability: 'str', abilityLabel: 'FUE' },
    { name: 'Engaño', ability: 'cha', abilityLabel: 'CAR' },
    { name: 'Historia', ability: 'int', abilityLabel: 'INT' },
    { name: 'Perspicacia', ability: 'wis', abilityLabel: 'SAB' },
    { name: 'Intimidación', ability: 'cha', abilityLabel: 'CAR' },
    { name: 'Investigación', ability: 'int', abilityLabel: 'INT' },
    { name: 'Medicina', ability: 'wis', abilityLabel: 'SAB' },
    { name: 'Naturaleza', ability: 'int', abilityLabel: 'INT' },
    { name: 'Percepción', ability: 'wis', abilityLabel: 'SAB' },
    { name: 'Actuación', ability: 'cha', abilityLabel: 'CAR' },
    { name: 'Persuasión', ability: 'cha', abilityLabel: 'CAR' },
    { name: 'Religión', ability: 'int', abilityLabel: 'INT' },
    { name: 'Juego de Manos', ability: 'dex', abilityLabel: 'DES' },
    { name: 'Sigilo', ability: 'dex', abilityLabel: 'DES' },
    { name: 'Supervivencia', ability: 'wis', abilityLabel: 'SAB' },
];

const SAVING_THROWS: { name: string; key: AbilityKey; label: string }[] = [
    { name: 'Fuerza', key: 'str', label: 'FUE' },
    { name: 'Destreza', key: 'dex', label: 'DES' },
    { name: 'Constitución', key: 'con', label: 'CON' },
    { name: 'Inteligencia', key: 'int', label: 'INT' },
    { name: 'Sabiduría', key: 'wis', label: 'SAB' },
    { name: 'Carisma', key: 'cha', label: 'CAR' },
];

const getMod = (score: number) => Math.floor((score - 10) / 2);
const formatMod = (mod: number) => (mod >= 0 ? `+${mod}` : `${mod}`);

export const SkillsPanel: React.FC<Props> = ({
    attributes,
    profBonus,
    skillProficiencies,
    skillExpertise,
    saveProficiencies,
    skillManualBonuses,
    saveManualBonuses,
    onToggleSkillProf,
    onToggleSkillExpertise,
    onToggleSaveProf,
    onSetManualBonus,
    onSetSaveManualBonus
}) => {
    /* unifying editing state */
    const [editingField, setEditingField] = useState<string | null>(null);

    /* collapse states remain local */
    const [savesCollapsed, setSavesCollapsed] = useState(false);
    const [skillsCollapsed, setSkillsCollapsed] = useState(false);

    const getBaseSkillTotal = (skill: SkillDef) => {
        const abilityMod = getMod(attributes[skill.ability]);
        const isProf = skillProficiencies.includes(skill.name);
        const isExpert = skillExpertise.includes(skill.name);
        return abilityMod + (isProf ? (isExpert ? profBonus * 2 : profBonus) : 0);
    };

    const getBaseSaveTotal = (key: AbilityKey) => {
        const mod = getMod(attributes[key]);
        const isProf = saveProficiencies.includes(key);
        return mod + (isProf ? profBonus : 0);
    };

    /* Proficiency dot styles */
    const dotStyle = (active: boolean, isExpertise?: boolean): React.CSSProperties => ({
        width: '14px', height: '14px', borderRadius: '50%',
        border: `2px solid ${active ? 'var(--color-gold)' : 'var(--color-gold-dim)'}`,
        background: active
            ? (isExpertise ? 'var(--color-gold)' : 'var(--color-gold)')
            : 'transparent',
        cursor: 'pointer',
        transition: 'all 0.2s',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
    });

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

            {/* ===== SAVING THROWS ===== */}
            <div className="wood-card">
                <h3
                    onClick={() => setSavesCollapsed(!savesCollapsed)}
                    style={{
                        fontSize: '0.85rem', margin: 0,
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        cursor: 'pointer',
                        paddingBottom: savesCollapsed ? 0 : '10px',
                        borderBottom: savesCollapsed ? 'none' : '1px solid var(--color-gold-dim)',
                        marginBottom: savesCollapsed ? 0 : '12px',
                    }}
                >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        🛡️ Tiradas de Salvación
                    </span>
                    <ChevronDown
                        size={14}
                        style={{
                            transform: savesCollapsed ? 'rotate(-90deg)' : 'none',
                            transition: 'transform 0.3s ease',
                            opacity: 0.6
                        }}
                    />
                </h3>
                {!savesCollapsed && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
                        {SAVING_THROWS.map(save => {
                            const isProf = saveProficiencies.includes(save.key);
                            const base = getBaseSaveTotal(save.key);
                            const total = base + (saveManualBonuses[save.key] || 0);
                            const isEditing = editingField === `save_${save.key}`;

                            return (
                                <div key={save.key} style={{
                                    display: 'flex', alignItems: 'center', gap: '6px',
                                    padding: '5px 6px',
                                    background: 'rgba(0,0,0,0.12)',
                                    borderRadius: '6px',
                                }}>
                                    <div onClick={() => onToggleSaveProf(save.key)} style={dotStyle(isProf)} />
                                    <span translate="no" style={{ fontSize: '0.75rem', flex: 1, color: isProf ? 'var(--color-text-warm)' : 'var(--color-text-muted)' }}>
                                        {save.label}
                                    </span>
                                    {isEditing ? (
                                        <input
                                            type="number"
                                            autoFocus
                                            defaultValue={total}
                                            onBlur={(e) => {
                                                const val = parseInt(e.target.value);
                                                if (!isNaN(val)) onSetSaveManualBonus(save.key, val - base);
                                                setEditingField(null);
                                            }}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    const val = parseInt(e.currentTarget.value);
                                                    if (!isNaN(val)) onSetSaveManualBonus(save.key, val - base);
                                                    setEditingField(null);
                                                }
                                            }}
                                            style={{
                                                width: '32px', fontSize: '0.8rem', fontWeight: 700, fontFamily: 'var(--font-header)',
                                                textAlign: 'right', background: 'transparent', color: 'var(--color-text-gold)',
                                                outline: 'none', border: 'none', borderBottom: '1px solid var(--color-gold-dim)', padding: 0
                                            }}
                                        />
                                    ) : (
                                        <span
                                            onClick={() => setEditingField(`save_${save.key}`)}
                                            style={{
                                                fontSize: '0.8rem', fontWeight: 700, fontFamily: 'var(--font-header)',
                                                color: total >= 0 ? (saveManualBonuses[save.key] ? 'var(--color-copper-light)' : 'var(--color-text-gold)') : '#c55',
                                                minWidth: '24px', textAlign: 'right', cursor: 'pointer',
                                                borderBottom: '1px dashed rgba(255,255,255,0.1)'
                                            }}
                                            title={saveManualBonuses[save.key] ? "Modificado manualmente" : "Editar total"}
                                        >
                                            {formatMod(total)}
                                        </span>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* ===== SKILLS ===== */}
            <div className="wood-card">
                <h3
                    onClick={() => setSkillsCollapsed(!skillsCollapsed)}
                    style={{
                        fontSize: '0.85rem', margin: 0,
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        cursor: 'pointer',
                        paddingBottom: skillsCollapsed ? 0 : '8px',
                        borderBottom: skillsCollapsed ? 'none' : '1px solid var(--color-gold-dim)',
                        marginBottom: skillsCollapsed ? 0 : '12px',
                    }}
                >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        ⚔️ Habilidades
                    </span>
                    <ChevronDown
                        size={14}
                        style={{
                            transform: skillsCollapsed ? 'rotate(-90deg)' : 'none',
                            transition: 'transform 0.3s ease',
                            opacity: 0.6
                        }}
                    />
                </h3>

                {!skillsCollapsed && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <div style={{ fontSize: '9px', color: 'var(--color-text-muted)', fontWeight: 400, fontStyle: 'italic', marginBottom: '8px' }}>
                            Toca ● para competencia · Toca el total para editar manual
                        </div>
                        {SKILLS.map(skill => {
                            const isProf = skillProficiencies.includes(skill.name);
                            const isExpert = skillExpertise.includes(skill.name);
                            const base = getBaseSkillTotal(skill);
                            const manual = skillManualBonuses[skill.name] || 0;
                            const total = base + manual;
                            const isEditing = editingField === `skill_${skill.name}`;

                            return (
                                <div key={skill.name} style={{
                                    display: 'flex', alignItems: 'center', gap: '6px',
                                    padding: '5px 6px',
                                    background: isProf ? 'rgba(212,160,74,0.06)' : 'rgba(0,0,0,0.08)',
                                    borderRadius: '6px',
                                    borderLeft: isProf ? '2px solid var(--color-gold)' : '2px solid transparent',
                                    transition: 'all 0.15s',
                                }}>
                                    {/* Proficiency dot */}
                                    <div onClick={() => onToggleSkillProf(skill.name)} style={dotStyle(isProf)} />

                                    {/* Expertise dot (half-size) */}
                                    <div
                                        onClick={() => onToggleSkillExpertise(skill.name)}
                                        style={{
                                            width: '10px', height: '10px', borderRadius: '50%',
                                            border: `1.5px solid ${isExpert ? 'var(--color-copper-light)' : isProf ? 'var(--color-gold-dim)' : 'rgba(255,255,255,0.12)'}`,
                                            background: isExpert ? 'var(--color-copper-light)' : 'transparent',
                                            cursor: isProf ? 'pointer' : 'default',
                                            opacity: isProf ? 1 : 0.3,
                                            transition: 'all 0.2s',
                                            flexShrink: 0,
                                        }}
                                        title={isProf ? 'Pericia (doble competencia)' : 'Requiere competencia'}
                                    />

                                    {/* Skill Name + Ability */}
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <span translate="no" style={{
                                            fontSize: '0.78rem',
                                            fontWeight: isProf ? 600 : 400,
                                            color: isProf ? 'var(--color-text-warm)' : 'var(--color-text-muted)',
                                        }}>
                                            {skill.name}
                                        </span>
                                        <span translate="no" style={{
                                            fontSize: '9px', color: 'var(--color-text-muted)',
                                            marginLeft: '4px', opacity: 0.7,
                                        }}>
                                            {skill.abilityLabel}
                                        </span>
                                    </div>

                                    {/* Total Editable */}
                                    {isEditing ? (
                                        <input
                                            type="number"
                                            autoFocus
                                            defaultValue={total}
                                            onBlur={(e) => {
                                                const val = parseInt(e.target.value);
                                                if (!isNaN(val)) onSetManualBonus(skill.name, val - base);
                                                setEditingField(null);
                                            }}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    const val = parseInt(e.currentTarget.value);
                                                    if (!isNaN(val)) onSetManualBonus(skill.name, val - base);
                                                    setEditingField(null);
                                                }
                                            }}
                                            style={{
                                                width: '36px', fontSize: '0.9rem', fontWeight: 700, fontFamily: 'var(--font-header)',
                                                textAlign: 'right', background: 'transparent', color: 'var(--color-text-gold)',
                                                outline: 'none', border: 'none', borderBottom: '1px solid var(--color-gold-dim)', padding: 0
                                            }}
                                        />
                                    ) : (
                                        <span
                                            onClick={() => setEditingField(`skill_${skill.name}`)}
                                            style={{
                                                fontSize: '0.9rem', fontWeight: 700, fontFamily: 'var(--font-header)',
                                                color: total >= 0 ? (manual !== 0 ? 'var(--color-copper-light)' : 'var(--color-text-gold)') : '#c55',
                                                minWidth: '28px', textAlign: 'right', cursor: 'pointer',
                                                borderBottom: '1px dashed rgba(255,255,255,0.1)'
                                            }}
                                            title={manual !== 0 ? "Modificado manualmente" : "Editar total"}
                                        >
                                            {formatMod(total)}
                                        </span>
                                    )}
                                </div>
                            );
                        })}
                        {/* Legend */}
                        <div style={{
                            marginTop: '8px', paddingTop: '6px',
                            borderTop: '1px solid rgba(255,255,255,0.06)',
                            display: 'flex', gap: '12px', flexWrap: 'wrap', fontSize: '9px', color: 'var(--color-text-muted)',
                        }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <div style={{ width: '10px', height: '10px', borderRadius: '50%', border: '2px solid var(--color-gold)', background: 'var(--color-gold)' }} />
                                Competente
                            </span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', border: '1.5px solid var(--color-copper-light)', background: 'var(--color-copper-light)' }} />
                                Pericia (×2)
                            </span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <span style={{ fontWeight: 700, color: 'var(--color-copper-light)' }}>13</span>
                                Editado manual
                            </span>
                        </div>
                    </div>
                )}
            </div>

        </div>
    );
};
