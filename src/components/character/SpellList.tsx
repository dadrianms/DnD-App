import React, { useState, useMemo } from 'react';
import { Flame, Star, Shield, Zap, Wind, Sparkles, Eye, Heart, X, Plus, Trash2, Search, BookOpen } from 'lucide-react';
import srdSpellsData from '../../data/srd-spells.json';
import type { Spell } from '../../hooks/useCharacterData';

interface SrdSpell {
    name: string;
    nameEn: string;
    level: number;
    school: string;
    castingTime: string;
    range: string;
    duration: string;
    components: string;
    ritual: boolean;
    concentration: boolean;
    description: string;
    classes: string[];
}

const srdSpells: SrdSpell[] = srdSpellsData as SrdSpell[];

const EMPTY_SPELL: Omit<Spell, 'id'> = {
    name: '',
    level: 0,
    school: 'Evocación',
    castingTime: '1 acción',
    range: '36 m',
    duration: 'Instantáneo',
    components: 'V, S',
    description: '',
    prepared: false,
};

const SCHOOLS = [
    'Abjuración', 'Conjuración', 'Adivinación', 'Encantamiento',
    'Evocación', 'Ilusión', 'Nigromancia', 'Transmutación',
];

const CLASSES = [
    'Bardo', 'Brujo', 'Clérigo', 'Druida', 'Explorador',
    'Hechicero', 'Mago', 'Paladín',
];

const getSchoolIcon = (school: string) => {
    switch (school) {
        case 'Evocación': return Flame;
        case 'Abjuración': return Shield;
        case 'Conjuración': return Sparkles;
        case 'Adivinación': return Eye;
        case 'Encantamiento': return Heart;
        case 'Transmutación': return Zap;
        case 'Ilusión': return Wind;
        case 'Nigromancia': return Star;
        default: return Star;
    }
};

interface Props {
    spells: Spell[];
    setSpells: (spells: Spell[]) => void;
}

export const SpellList: React.FC<Props> = ({ spells, setSpells }) => {
    const [filterLevel, setFilterLevel] = useState<number | 'all'>('all');
    const [showModal, setShowModal] = useState(false);
    const [showCatalog, setShowCatalog] = useState(false);
    const [newSpell, setNewSpell] = useState<Omit<Spell, 'id'>>(EMPTY_SPELL);
    const [expandedId, setExpandedId] = useState<string | null>(null);

    // Catalog state
    const [catalogSearch, setCatalogSearch] = useState('');
    const [catalogLevel, setCatalogLevel] = useState<number | 'all'>('all');
    const [catalogSchool, setCatalogSchool] = useState<string>('all');
    const [catalogClass, setCatalogClass] = useState<string>('all');
    const [catalogExpanded, setCatalogExpanded] = useState<string | null>(null);

    const togglePrepared = (id: string) => {
        setSpells(spells.map(s => s.id === id ? { ...s, prepared: !s.prepared } : s));
    };

    const removeSpell = (id: string) => {
        setSpells(spells.filter(s => s.id !== id));
    };

    const handleAddSpell = () => {
        if (!newSpell.name.trim()) return;
        const spell: Spell = {
            ...newSpell,
            id: Math.random().toString(36).substr(2, 9),
        };
        setSpells([...spells, spell]);
        setNewSpell(EMPTY_SPELL);
        setShowModal(false);
    };

    const addFromCatalog = (srd: SrdSpell) => {
        const alreadyAdded = spells.some(s => s.name === srd.name);
        if (alreadyAdded) return;

        const spell: Spell = {
            id: Math.random().toString(36).substr(2, 9),
            name: srd.name,
            level: srd.level,
            school: srd.school,
            castingTime: srd.castingTime,
            range: srd.range,
            duration: srd.duration,
            components: srd.components,
            description: srd.description,
            classes: srd.classes,
            prepared: false,
        };
        setSpells([...spells, spell]);
    };

    const filteredCatalog = useMemo(() => {
        return srdSpells.filter(s => {
            if (catalogLevel !== 'all' && s.level !== catalogLevel) return false;
            if (catalogSchool !== 'all' && s.school !== catalogSchool) return false;
            if (catalogClass !== 'all' && !s.classes.includes(catalogClass)) return false;
            if (catalogSearch.trim() && !s.name.toLowerCase().includes(catalogSearch.toLowerCase())) return false;
            return true;
        }).sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
    }, [catalogSearch, catalogLevel, catalogSchool, catalogClass]);

    const filtered = spells.filter(s => filterLevel === 'all' || s.level === filterLevel);

    const filterBtnStyle = (isActive: boolean): React.CSSProperties => ({
        padding: '6px 12px',
        borderRadius: '20px',
        fontSize: '0.7rem',
        fontWeight: 700,
        fontFamily: 'var(--font-header)',
        whiteSpace: 'nowrap',
        cursor: 'pointer',
        transition: 'all 0.3s',
        border: `1px solid ${isActive ? 'var(--color-gold)' : 'var(--color-gold-dim)'}`,
        background: isActive
            ? 'linear-gradient(135deg, var(--color-gold), var(--color-copper))'
            : 'transparent',
        color: isActive ? 'var(--color-text-dark)' : 'var(--color-text-muted)',
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
    });

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

            {/* Level Filters */}
            <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                padding: '4px 2px'
            }}>
                <button onClick={() => setFilterLevel('all')} style={filterBtnStyle(filterLevel === 'all')}>
                    Todos
                </button>
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(lvl => (
                    <button key={lvl} onClick={() => setFilterLevel(lvl)} style={filterBtnStyle(filterLevel === lvl)}>
                        {lvl === 0 ? 'Trucos' : `Niv ${lvl}`}
                    </button>
                ))}
            </div>

            {/* Spell Cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {filtered.length === 0 && (
                    <div style={{
                        textAlign: 'center', fontStyle: 'italic', opacity: 0.5,
                        padding: '32px 0', fontSize: '0.85rem',
                    }}>
                        {spells.length === 0
                            ? 'No tienes hechizos. ¡Busca en el catálogo o crea uno!'
                            : 'Sin hechizos en este nivel.'
                        }
                    </div>
                )}

                {filtered.map(spell => {
                    const SchoolIcon = getSchoolIcon(spell.school);
                    const isExpanded = expandedId === spell.id;

                    return (
                        <div key={spell.id} className="wood-card" style={{ padding: '10px 12px', cursor: 'pointer' }}>
                            <div
                                onClick={() => setExpandedId(isExpanded ? null : spell.id)}
                                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <div style={{
                                        width: '32px', height: '32px', borderRadius: '8px',
                                        border: '1px solid var(--color-gold-dim)',
                                        background: 'rgba(0,0,0,0.25)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    }}>
                                        <SchoolIcon size={16} style={{ color: 'var(--color-copper-light)' }} />
                                    </div>
                                    <div>
                                        <h4 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-text-gold)' }}>
                                            {spell.name}
                                        </h4>
                                        <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                                            {spell.school} • {spell.level === 0 ? 'Truco' : `Nivel ${spell.level}`}
                                        </div>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    {spell.level > 0 && (
                                        <label onClick={(e) => e.stopPropagation()} style={{
                                            display: 'flex', flexDirection: 'column', alignItems: 'center',
                                            gap: '2px', cursor: 'pointer',
                                        }}>
                                            <span style={{ fontSize: '7px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Prep</span>
                                            <input
                                                type="checkbox"
                                                checked={spell.prepared}
                                                onChange={() => togglePrepared(spell.id)}
                                                style={{ width: '16px', height: '16px', accentColor: 'var(--color-gold)' }}
                                            />
                                        </label>
                                    )}
                                    <button
                                        onClick={(e) => { e.stopPropagation(); removeSpell(spell.id); }}
                                        style={{ padding: '4px', color: 'var(--color-text-muted)', cursor: 'pointer', background: 'none', border: 'none' }}
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>

                            {isExpanded && (
                                <div style={{
                                    marginTop: '10px', paddingTop: '10px',
                                    borderTop: '1px solid var(--color-gold-dim)',
                                    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px',
                                    fontSize: '0.75rem',
                                }}>
                                    <div><strong style={{ color: 'var(--color-text-muted)' }}>Lanzamiento:</strong> {spell.castingTime}</div>
                                    <div><strong style={{ color: 'var(--color-text-muted)' }}>Alcance:</strong> {spell.range}</div>
                                    <div><strong style={{ color: 'var(--color-text-muted)' }}>Duración:</strong> {spell.duration}</div>
                                    <div><strong style={{ color: 'var(--color-text-muted)' }}>Componentes:</strong> {spell.components}</div>
                                    <div style={{ gridColumn: '1 / -1', marginTop: '4px' }}>
                                        <strong style={{ color: 'var(--color-text-muted)' }}>Descripción:</strong>
                                        <p style={{ margin: '4px 0 0 0', lineHeight: 1.4, opacity: 0.9 }}>{spell.description || 'Sin descripción.'}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '8px' }}>
                <button
                    onClick={() => setShowCatalog(true)}
                    className="plaque-btn"
                    style={{ flex: 2, fontSize: '0.75rem', padding: '10px' }}
                >
                    < BookOpen size={16} /> Catálogo SRD
                </button>
                <button
                    onClick={() => setShowModal(true)}
                    className="plaque-btn"
                    style={{ flex: 1, fontSize: '0.75rem', padding: '10px' }}
                >
                    <Plus size={16} /> Crear
                </button>
            </div>

            {/* CATALOG MODAL */}
            {showCatalog && (
                <div style={{
                    position: 'fixed', inset: 0, zIndex: 200,
                    background: 'rgba(0,0,0,0.8)',
                    display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
                    padding: '16px', paddingTop: '40px',
                }}>
                    <div className="ornate-frame" style={{
                        width: '100%', maxWidth: '460px', maxHeight: '85vh',
                        display: 'flex', flexDirection: 'column', position: 'relative',
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                            <h3 style={{ fontSize: '1rem', margin: 0 }}>📜 Catálogo de Hechizos</h3>
                            <button onClick={() => setShowCatalog(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', padding: '4px' }}>
                                <X size={20} />
                            </button>
                        </div>

                        <div style={{ position: 'relative', marginBottom: '10px' }}>
                            <input type="text" value={catalogSearch} onChange={(e) => setCatalogSearch(e.target.value)} placeholder="Buscar hechizo por nombre..." style={{ paddingLeft: '32px' }} />
                            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-gold-dim)' }} />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginBottom: '10px' }}>
                            <select value={catalogLevel === 'all' ? 'all' : catalogLevel} onChange={(e) => setCatalogLevel(e.target.value === 'all' ? 'all' : parseInt(e.target.value))} style={selectStyle}>
                                <option value="all">Nivel</option>
                                <option value={0}>Trucos</option>
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => <option key={n} value={n}>Niv {n}</option>)}
                            </select>
                            <select value={catalogSchool} onChange={(e) => setCatalogSchool(e.target.value)} style={selectStyle}>
                                <option value="all">Escuela</option>
                                {SCHOOLS.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                            <select value={catalogClass} onChange={(e) => setCatalogClass(e.target.value)} style={selectStyle}>
                                <option value="all">Clase</option>
                                {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>

                        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px', paddingRight: '4px' }}>
                            {filteredCatalog.map((srd) => {
                                const SchoolIcon = getSchoolIcon(srd.school);
                                const alreadyAdded = spells.some(s => s.name === srd.name);
                                const isExpanded = catalogExpanded === srd.name;

                                return (
                                    <div key={srd.name} style={{
                                        background: 'rgba(0,0,0,0.2)',
                                        border: `1px solid ${alreadyAdded ? 'var(--color-accent-teal)' : 'var(--color-gold-dim)'}`,
                                        borderRadius: '10px',
                                        padding: '8px 10px',
                                        opacity: alreadyAdded ? 0.6 : 1,
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }} onClick={() => setCatalogExpanded(isExpanded ? null : srd.name)}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <SchoolIcon size={14} style={{ color: 'var(--color-copper-light)' }} />
                                                <div>
                                                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-text-gold)' }}>{srd.name}</div>
                                                    <div style={{ fontSize: '9px', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                                                        {srd.school} • {srd.level === 0 ? 'Truco' : `Niv ${srd.level}`}
                                                    </div>
                                                </div>
                                            </div>
                                            <button onClick={(e) => { e.stopPropagation(); addFromCatalog(srd); }} disabled={alreadyAdded} style={{
                                                padding: '4px 8px', borderRadius: '6px', fontSize: '10px', fontWeight: 700, border: `1px solid ${alreadyAdded ? 'var(--color-accent-teal)' : 'var(--color-gold)'}`,
                                                background: alreadyAdded ? 'var(--color-accent-teal)' : 'transparent', color: alreadyAdded ? 'white' : 'var(--color-gold)', cursor: alreadyAdded ? 'default' : 'pointer',
                                            }}>
                                                {alreadyAdded ? '✓' : '+ Añadir'}
                                            </button>
                                        </div>
                                        {isExpanded && (
                                            <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.1)', fontSize: '0.7rem' }}>
                                                <p style={{ margin: 0, opacity: 0.85 }}>{srd.description}</p>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {/* CREATE MODAL */}
            {showModal && (
                <div style={{
                    position: 'fixed', inset: 0, zIndex: 200,
                    background: 'rgba(0,0,0,0.7)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    padding: '16px',
                }}>
                    <div className="ornate-frame" style={{ width: '100%', maxWidth: '420px', maxHeight: '85vh', overflowY: 'auto', position: 'relative' }}>
                        <button onClick={() => setShowModal(false)} style={{ position: 'absolute', top: '10px', right: '10px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)' }}>
                            <X size={20} />
                        </button>
                        <h3 style={{ fontSize: '1rem', marginBottom: '16px', textAlign: 'center' }}>Hechizo Personalizado</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <input type="text" value={newSpell.name} onChange={(e) => setNewSpell(p => ({ ...p, name: e.target.value }))} placeholder="Nombre" />
                            <select value={newSpell.level} onChange={(e) => setNewSpell(p => ({ ...p, level: parseInt(e.target.value) }))} style={selectStyle}>
                                <option value={0}>Truco</option>
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => <option key={n} value={n}>Nivel {n}</option>)}
                            </select>
                            <select value={newSpell.school} onChange={(e) => setNewSpell(p => ({ ...p, school: e.target.value }))} style={selectStyle}>
                                {SCHOOLS.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                            <textarea value={newSpell.description} onChange={(e) => setNewSpell(p => ({ ...p, description: e.target.value }))} placeholder="Descripción" style={{ height: '80px' }} />
                            <button onClick={handleAddSpell} className="plaque-btn">Guardar Hechizo</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const selectStyle: React.CSSProperties = {
    width: '100%', padding: '8px 10px', backgroundColor: 'rgba(0,0,0,0.25)',
    border: '1px solid var(--color-gold-dim)', borderRadius: '6px', color: 'var(--color-text-warm)',
    fontFamily: 'var(--font-ui)', fontSize: '0.8rem', outline: 'none', cursor: 'pointer',
};
