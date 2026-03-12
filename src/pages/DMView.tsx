import { useState, useEffect, useRef } from 'react';
import { Layout } from '../components/Layout';
import { EncounterTab } from '../components/dm/EncounterTab';
import { CombatantCard } from '../components/dm/CombatantCard';
import { NotesTab, defaultNotesData } from '../components/dm/NotesTab';
import type { NotesData } from '../components/dm/NotesTab';
import { Plus, Search, Trash2, Sword, Scroll, X, Copy, Bookmark, Skull, Eye } from 'lucide-react';
import type { Combatant } from '../components/dm/CombatantCard';
import { NpcCard } from '../components/dm/NpcCard';
import type { NpcEntry } from '../components/dm/NpcCard';
import monstersSrdData from '../data/monsters_srd.json';
import { supabase } from '../lib/supabase';
import type { User } from '@supabase/supabase-js';

export default function DMView() {
    const [encounters, setEncounters] = useState<{ id: string, name: string, combatants: Combatant[] }[]>(() => {
        const saved = localStorage.getItem('dm_encounters');
        return saved ? JSON.parse(saved) : [{ id: 'enc1', name: 'Combate 1', combatants: [] }];
    });
    const [customMonsters, setCustomMonsters] = useState<Combatant[]>(() => {
        const saved = localStorage.getItem('dm_custom_monsters');
        return saved ? JSON.parse(saved) : [];
    });
    const [activeTab, setActiveTab] = useState<'combates' | 'bestiary' | 'notes'>('combates');
    const [activeEncounterId, setActiveEncounterId] = useState(() => {
        const saved = localStorage.getItem('dm_encounters');
        if (saved) {
            try { const enc = JSON.parse(saved); if (enc.length > 0) return enc[0].id; } catch { }
        }
        return 'enc1';
    });
    const [bestiarySubTab, setBestiarySubTab] = useState<'srd' | 'custom' | 'npcs'>('srd');
    const [editingTabId, setEditingTabId] = useState<string | null>(null);
    const [bestiarySearch, setBestiarySearch] = useState('');
    const [previewMonster, setPreviewMonster] = useState<Combatant | null>(null);
    const [npcs, setNpcs] = useState<NpcEntry[]>(() => {
        const saved = localStorage.getItem('dm_npcs');
        return saved ? JSON.parse(saved) : [];
    });
    const [viewingNpcId, setViewingNpcId] = useState<string | null>(null);
    const [toast, setToast] = useState<string | null>(null);

    const [user, setUser] = useState<User | null>(null);
    const saveTimeoutRef = useRef<any>(null);

    const showToast = (message: string) => {
        setToast(message);
        setTimeout(() => setToast(null), 3000);
    };

    const [notes, setNotes] = useState<NotesData>(() => {
        const defaults = defaultNotesData();
        try {
            const saved = localStorage.getItem('dm_notes');
            if (!saved) return defaults;
            const parsed = JSON.parse(saved);
            // Migrate old schema: 'session' → 'sessionDraft', drop 'encounterNotes'
            return {
                ...defaults,
                ...parsed,
                sessionDraft: parsed.sessionDraft ?? parsed.session ?? '',
                savedSessions: (parsed.savedSessions ?? []).map((s: any) => ({ ...s, linkedNpcIds: s.linkedNpcIds ?? [] })),
                placesDraft: parsed.placesDraft ?? (typeof parsed.places === 'string' ? parsed.places : ''),
                savedPlaces: parsed.savedPlaces ?? [],
                plotsDraft: parsed.plotsDraft ?? (typeof parsed.plots === 'string' ? parsed.plots : ''),
                savedPlots: parsed.savedPlots ?? [],
                todos: parsed.todos ?? [],
                loot: parsed.loot ?? [],
                timeline: parsed.timeline ?? [],
            };
        } catch {
            return defaults;
        }
    });

    // Auth listener
    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user ?? null);
        });
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });
        return () => subscription.unsubscribe();
    }, []);

    // Load DM data from Supabase
    useEffect(() => {
        if (!user) return;

        const loadDMData = async () => {
            const { data: remoteNotes, error: notesError } = await supabase
                .from('dm_notes')
                .select('data')
                .eq('user_id', user.id)
                .single();

            if (remoteNotes?.data && !notesError) {
                setNotes(prev => ({ ...prev, ...(remoteNotes.data as Partial<NotesData>) }));
            }

            const { data: remoteNpcs, error: npcsError } = await supabase
                .from('dm_npcs')
                .select('data')
                .eq('user_id', user.id);

            if (remoteNpcs && !npcsError) {
                setNpcs(remoteNpcs.map(n => n.data as NpcEntry));
            }

            // For encounters and custom monsters, we use a single 'dm_sessions' or similar?
            // Actually, let's just use the characters table approach or dedicated tables for everything.
            // But to keep it simple, dm_notes and dm_npcs cover most things.
            // We'll use another table or just store the rest in dm_notes if we want.
        };

        loadDMData();
    }, [user]);

    // Save DM data to Supabase (debounced)
    useEffect(() => {
        localStorage.setItem('dm_npcs', JSON.stringify(npcs));
        localStorage.setItem('dm_encounters', JSON.stringify(encounters));
        localStorage.setItem('dm_custom_monsters', JSON.stringify(customMonsters));
        localStorage.setItem('dm_notes', JSON.stringify(notes));

        if (!user) return;

        if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
        saveTimeoutRef.current = setTimeout(async () => {
            await supabase.from('dm_notes').upsert({
                user_id: user.id,
                data: notes,
                updated_at: new Date().toISOString()
            });
        }, 2000);

        return () => {
            if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
        };
    }, [encounters, customMonsters, npcs, notes, user]);

    const addEncounter = () => {
        const id = `enc-${Math.random().toString(36).substr(2, 5)}`;
        const newEnc = { id, name: `Combate ${encounters.length + 1}`, combatants: [] };
        setEncounters([...encounters, newEnc]);
        setActiveEncounterId(id);
    };

    const renameEncounter = (id: string, newName: string) => {
        setEncounters(prev => prev.map(e => e.id === id ? { ...e, name: newName } : e));
    };

    const deleteEncounter = (id: string) => {
        if (encounters.length <= 1) return;
        const remaining = encounters.filter(e => e.id !== id);
        setEncounters(remaining);
        if (activeEncounterId === id) setActiveEncounterId(remaining[0].id);
    };

    const handleUpdateCombatant = (encId: string, combatantId: string, updates: Partial<Combatant>) => {
        setEncounters(prev => prev.map(e => e.id === encId ? {
            ...e,
            combatants: e.combatants.map(c => c.id === combatantId ? { ...c, ...updates } : c)
        } : e));
    };

    const handleDuplicateCombatant = (encId: string, combatantId: string) => {
        setEncounters(prev => prev.map(e => {
            if (e.id !== encId) return e;
            const source = e.combatants.find(c => c.id === combatantId);
            if (!source) return e;
            const newItem = {
                ...source,
                id: Math.random().toString(36).substr(2, 9),
                name: `${source.name} (Copia)`
            };
            return { ...e, combatants: [...e.combatants, newItem] };
        }));
    };

    const handleRemoveCombatant = (encId: string, combatantId: string) => {
        setEncounters(prev => prev.map(e => e.id === encId ? {
            ...e,
            combatants: e.combatants.filter(c => c.id !== combatantId)
        } : e));
    };

    const handleAddMonster = (encId: string, monsterData?: Combatant) => {
        const newMonster: Combatant = monsterData ? {
            ...monsterData,
            id: Math.random().toString(36).substr(2, 9),
            hpCurrent: monsterData.hpMax // Reset HP when adding from bestiary
        } : {
            id: Math.random().toString(36).substr(2, 9),
            name: 'Nuevo Monstruo',
            type: 'monster',
            hpCurrent: 10,
            hpMax: 10,
            ac: 10,
            initiative: 0,
            speed: '9m',
            stats: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
            senses: '', skills: '', resistances: '', languages: '', cr: '', actions: ''
        };
        setEncounters(prev => prev.map(e => e.id === encId ? { ...e, combatants: [...e.combatants, newMonster] } : e));
    };

    const saveToBestiary = (monster: Combatant) => {
        // Prevent duplicates by name (or let them co-exist?)
        if (customMonsters.some(m => m.name.toLowerCase() === monster.name.toLowerCase())) {
            showToast('⚠️ Este monstruo ya existe');
            return;
        }
        setCustomMonsters(prev => [...prev, { ...monster, id: `custom-${Math.random().toString(36).substr(2, 5)}` }]);
        showToast(`✨ ${monster.name} guardado`);
    };

    const deleteCustomMonster = (id: string) => {
        if (confirm('¿Estás seguro de que quieres eliminar este monstruo del bestiario?')) {
            setCustomMonsters(prev => prev.filter(m => m.id !== id));
        }
    };

    const addCustomMonster = () => {
        // Find a unique name
        let nameCount = 1;
        let newName = 'Nueva Criatura 1';
        while (customMonsters.some(m => m.name === newName)) {
            nameCount++;
            newName = `Nueva Criatura ${nameCount}`;
        }

        const newMonster: Combatant = {
            id: `custom-${Math.random().toString(36).substr(2, 5)}`,
            name: newName,
            type: 'monster',
            hpCurrent: 10,
            hpMax: 10,
            ac: 10,
            initiative: 0,
            speed: '9m',
            sizeTypeAlignment: 'Mediano humanoide, neutral',
            stats: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
            senses: '', skills: '', resistances: '', languages: '', cr: '',
            actions: '', traits: '', reactions: '', legendaryActions: '', savingThrows: ''
        };
        setCustomMonsters(prev => [...prev, newMonster]);
        setPreviewMonster(newMonster); // Open editor immediately
        setBestiarySearch('');
    };

    const cloneBestiaryMonster = (monster: Combatant) => {
        const cloned: Combatant = {
            ...monster,
            id: `custom-${Math.random().toString(36).substr(2, 5)}`,
            name: `${monster.name} (Copia)`
        };
        setCustomMonsters(prev => [...prev, cloned]);
        setPreviewMonster(cloned);
        setBestiarySubTab('custom');
    };

    const handleUpdateBestiaryMonster = (monsterId: string, updates: Partial<Combatant>) => {
        if (monsterId.startsWith('srd-')) return; // Cannot edit SRD

        setCustomMonsters(prev => prev.map(m => m.id === monsterId ? { ...m, ...updates } : m));
        // Also update the preview state to reflect changes in real-time
        setPreviewMonster(prev => prev && prev.id === monsterId ? { ...prev, ...updates } : prev);
    };

    // ── NPC Actions ──
    const addNpc = () => {
        const newNpc: NpcEntry = {
            id: `npc-${Date.now()}`,
            name: 'Nuevo NPC',
            role: 'desconocido',
            location: '',
            personality: '',
            background: '',
            secrets: '',
            notes: ''
        };
        setNpcs(prev => [newNpc, ...prev]);
        setBestiarySearch('');
    };

    const updateNpc = (id: string, updates: Partial<NpcEntry>) => {
        setNpcs(prev => prev.map(n => n.id === id ? { ...n, ...updates } : n));
    };

    const deleteNpc = (id: string) => {
        if (confirm('¿Eliminar este NPC definitivamente?')) {
            setNpcs(prev => prev.filter(n => n.id !== id));
            if (viewingNpcId === id) setViewingNpcId(null);
        }
    };

    const allMonsters = bestiarySubTab === 'srd' ? (monstersSrdData as Combatant[]) : customMonsters;
    const filteredMonsters = allMonsters.filter(m =>
        m.name.toLowerCase().includes(bestiarySearch.toLowerCase()) ||
        m.cr?.toLowerCase().includes(bestiarySearch.toLowerCase())
    );

    const tabStyle = (isActive: boolean) => ({
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        padding: '8px 14px',
        borderRadius: '8px',
        fontFamily: 'var(--font-header)',
        fontSize: '0.75rem',
        fontWeight: 700 as const,
        textTransform: 'uppercase' as const,
        letterSpacing: '0.05em',
        whiteSpace: 'nowrap' as const,
        cursor: 'pointer',
        transition: 'all 0.3s',
        border: `1px solid ${isActive ? 'var(--color-gold)' : 'var(--color-gold-dim)'}`,
        background: isActive
            ? 'linear-gradient(135deg, var(--color-gold), var(--color-copper))'
            : 'linear-gradient(135deg, var(--color-wood-mid), var(--color-wood-dark))',
        color: isActive ? 'var(--color-text-dark)' : 'var(--color-text-muted)',
        boxShadow: isActive ? '0 0 10px var(--color-gold-glow)' : 'none',
        position: 'relative' as const,
    });

    return (
        <Layout title="Panel del DM" showLevel={false}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* ── Fixed Top Nav ── */}
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <button onClick={() => setActiveTab('combates')} style={tabStyle(activeTab === 'combates')}>
                        <Sword size={14} /> Combates
                        {activeTab === 'combates' && (
                            <span style={{
                                marginLeft: '6px',
                                background: 'rgba(0,0,0,0.25)',
                                borderRadius: '10px',
                                padding: '1px 7px',
                                fontSize: '0.65rem',
                                fontWeight: 700,
                            }}>{encounters.length}</span>
                        )}
                    </button>
                    <button onClick={() => setActiveTab('bestiary')} style={tabStyle(activeTab === 'bestiary')}>
                        <Skull size={14} /> Criaturas
                    </button>
                    <button onClick={() => setActiveTab('notes')} style={tabStyle(activeTab === 'notes')}>
                        <Scroll size={14} /> Notas
                    </button>
                </div>

                <div className="ornate-divider" />

                {/* Content Area */}
                <div style={{ minHeight: '400px' }}>
                    {/* ── Combates Panel ── */}
                    {activeTab === 'combates' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {/* Encounter Sub-Tabs */}
                            <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                                {encounters.map(enc => (
                                    <div key={enc.id} style={{ position: 'relative' }}>
                                        <button
                                            onClick={() => setActiveEncounterId(enc.id)}
                                            style={{
                                                display: 'flex', alignItems: 'center', gap: '6px',
                                                padding: '5px 12px',
                                                borderRadius: '6px',
                                                fontFamily: 'var(--font-header)',
                                                fontSize: '0.72rem',
                                                fontWeight: 700,
                                                cursor: 'pointer',
                                                whiteSpace: 'nowrap',
                                                transition: 'all 0.2s',
                                                border: `1px solid ${activeEncounterId === enc.id ? 'var(--color-gold)' : 'var(--color-gold-dim)'}`,
                                                background: activeEncounterId === enc.id
                                                    ? 'linear-gradient(135deg, var(--color-gold), var(--color-copper))'
                                                    : 'rgba(0,0,0,0.3)',
                                                color: activeEncounterId === enc.id ? 'var(--color-text-dark)' : 'var(--color-text-muted)',
                                                boxShadow: activeEncounterId === enc.id ? '0 0 8px var(--color-gold-glow)' : 'none',
                                            }}
                                        >
                                            <Sword size={11} />
                                            {editingTabId === enc.id ? (
                                                <input
                                                    autoFocus
                                                    value={enc.name}
                                                    onChange={(e) => renameEncounter(enc.id, e.target.value)}
                                                    onBlur={() => setEditingTabId(null)}
                                                    onKeyDown={(e) => e.key === 'Enter' && setEditingTabId(null)}
                                                    style={{ background: 'transparent', border: 'none', color: 'inherit', fontFamily: 'inherit', fontSize: 'inherit', fontWeight: 'inherit', width: '80px', outline: 'none', padding: 0 }}
                                                />
                                            ) : (
                                                <span onDoubleClick={() => setEditingTabId(enc.id)}>{enc.name}</span>
                                            )}
                                            {encounters.length > 1 && activeEncounterId === enc.id && (
                                                <X
                                                    size={11}
                                                    onClick={(e: React.MouseEvent) => { e.stopPropagation(); deleteEncounter(enc.id); }}
                                                    style={{ marginLeft: '2px', opacity: 0.7 }}
                                                />
                                            )}
                                        </button>
                                    </div>
                                ))}
                                <button
                                    onClick={addEncounter}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '4px',
                                        padding: '5px 10px',
                                        borderRadius: '6px',
                                        fontSize: '0.72rem',
                                        fontFamily: 'var(--font-header)',
                                        fontWeight: 700,
                                        cursor: 'pointer',
                                        border: '1px dashed var(--color-gold-dim)',
                                        background: 'transparent',
                                        color: 'var(--color-text-muted)',
                                        transition: 'all 0.2s',
                                    }}
                                    title="Nuevo combate"
                                >
                                    <Plus size={12} /> Nuevo
                                </button>
                            </div>

                            {/* Active Encounter Content */}
                            {encounters.map(enc => (
                                <div key={enc.id} style={{ display: activeEncounterId === enc.id ? 'block' : 'none' }}>
                                    <EncounterTab
                                        name={enc.name}
                                        combatants={enc.combatants}
                                        onUpdate={(id, up) => handleUpdateCombatant(enc.id, id, up)}
                                        onDuplicate={(id) => handleDuplicateCombatant(enc.id, id)}
                                        onRemove={(id) => handleRemoveCombatant(enc.id, id)}
                                        onAddMonster={() => handleAddMonster(enc.id)}
                                        onSaveToBestiary={saveToBestiary}
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                    {activeTab === 'bestiary' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {/* Bestiary Sub-Tabs */}
                            <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--color-gold-dim)', paddingBottom: '8px' }}>
                                <button
                                    onClick={() => setBestiarySubTab('srd')}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        color: bestiarySubTab === 'srd' ? 'var(--color-gold)' : 'var(--color-text-muted)',
                                        fontFamily: 'var(--font-header)',
                                        fontSize: '0.9rem',
                                        fontWeight: bestiarySubTab === 'srd' ? 'bold' : 'normal',
                                        cursor: 'pointer',
                                        padding: '4px 8px',
                                        borderBottom: bestiarySubTab === 'srd' ? '2px solid var(--color-gold)' : 'none'
                                    }}
                                >
                                    Catálogo (SRD)
                                </button>
                                <button
                                    onClick={() => setBestiarySubTab('custom')}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        color: bestiarySubTab === 'custom' ? 'var(--color-gold)' : 'var(--color-text-muted)',
                                        fontFamily: 'var(--font-header)',
                                        fontSize: '0.9rem',
                                        fontWeight: bestiarySubTab === 'custom' ? 'bold' : 'normal',
                                        cursor: 'pointer',
                                        padding: '4px 8px',
                                        borderBottom: bestiarySubTab === 'custom' ? '2px solid var(--color-gold)' : 'none'
                                    }}
                                >
                                    Mis Monstruos
                                </button>
                                <button
                                    onClick={() => setBestiarySubTab('npcs')}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        color: bestiarySubTab === 'npcs' ? 'var(--color-gold)' : 'var(--color-text-muted)',
                                        fontFamily: 'var(--font-header)',
                                        fontSize: '0.9rem',
                                        fontWeight: bestiarySubTab === 'npcs' ? 'bold' : 'normal',
                                        cursor: 'pointer',
                                        padding: '4px 8px',
                                        borderBottom: bestiarySubTab === 'npcs' ? '2px solid var(--color-gold)' : 'none'
                                    }}
                                >
                                    NPCs
                                </button>
                            </div>

                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                <div style={{ position: 'relative', flex: 1 }}>
                                    <input
                                        type="text"
                                        placeholder={`Buscar en ${bestiarySubTab === 'srd' ? 'catálogo' : bestiarySubTab === 'custom' ? 'mis monstruos' : 'mis NPCs'}...`}
                                        value={bestiarySearch}
                                        onChange={(e) => setBestiarySearch(e.target.value)}
                                        style={{ paddingLeft: '32px', width: '100%' }}
                                    />
                                    <Search style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-gold-dim)' }} size={16} />
                                </div>
                                {bestiarySubTab === 'custom' && (
                                    <button
                                        onClick={addCustomMonster}
                                        className="plaque-btn"
                                        style={{ width: 'auto', padding: '8px 12px', fontSize: '0.75rem', whiteSpace: 'nowrap' }}
                                    >
                                        <Plus size={14} /> Nuevo Monstruo
                                    </button>
                                )}
                                {bestiarySubTab === 'npcs' && (
                                    <button
                                        onClick={addNpc}
                                        className="plaque-btn"
                                        style={{ width: 'auto', padding: '8px 12px', fontSize: '0.75rem', whiteSpace: 'nowrap', background: 'var(--color-gold)', color: 'black' }}
                                    >
                                        <Plus size={14} /> Nuevo NPC
                                    </button>
                                )}
                            </div>

                            <div style={{ display: 'grid', gap: '12px' }}>
                                {bestiarySubTab === 'npcs' ? (
                                    npcs.filter(n => n.name.toLowerCase().includes(bestiarySearch.toLowerCase())).length > 0 ? (
                                        npcs.filter(n => n.name.toLowerCase().includes(bestiarySearch.toLowerCase())).map(npc => (
                                            <NpcCard
                                                key={npc.id}
                                                npc={npc}
                                                onUpdate={updateNpc}
                                                onDelete={deleteNpc}
                                            />
                                        ))
                                    ) : (
                                        <div className="wood-card" style={{ opacity: 0.6, textAlign: 'center', fontStyle: 'italic', fontSize: '0.85rem', padding: '20px' }}>
                                            No se encontraron NPCs.
                                        </div>
                                    )
                                ) : filteredMonsters.length > 0 ? (
                                    filteredMonsters.map(monster => (
                                        <div key={monster.id} className="wood-card" style={{
                                            padding: '12px',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            borderLeft: monster.id.startsWith('srd-') ? '3px solid var(--color-gold-dim)' : '3px solid var(--color-copper)'
                                        }}>
                                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                    <span style={{ fontFamily: 'var(--font-header)', fontWeight: 'bold', color: 'var(--color-text-gold)' }}>{monster.name}</span>
                                                    {monster.id.startsWith('custom-') && <Bookmark size={10} style={{ color: 'var(--color-copper)' }} />}
                                                </div>
                                                <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
                                                    CR {monster.cr} · CA {monster.ac} · HP {monster.hpMax}
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                                <button
                                                    onClick={() => setPreviewMonster(monster)}
                                                    title="Vista Previa"
                                                    style={{ background: 'none', border: 'none', color: 'var(--color-gold)', cursor: 'pointer', padding: '4px' }}
                                                >
                                                    <Eye size={16} />
                                                </button>
                                                {bestiarySubTab === 'custom' && (
                                                    <button
                                                        onClick={() => deleteCustomMonster(monster.id)}
                                                        title="Eliminar del Bestiario"
                                                        style={{ background: 'none', border: 'none', color: 'var(--color-blood)', cursor: 'pointer', padding: '4px' }}
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => {
                                                        const firstEnc = encounters[0].id;
                                                        const targetEnc = encounters.find(e => e.id === activeTab) ? activeTab : firstEnc;
                                                        handleAddMonster(targetEnc, monster);
                                                        alert(`Añadido a ${encounters.find(e => e.id === targetEnc)?.name}`);
                                                    }}
                                                    className="plaque-btn"
                                                    style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.7rem', padding: '6px 10px' }}
                                                >
                                                    <Plus size={12} /> Añadir
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="wood-card" style={{ opacity: 0.6, textAlign: 'center', fontStyle: 'italic', fontSize: '0.85rem', padding: '20px' }}>
                                        {bestiarySubTab === 'custom' && bestiarySearch === ''
                                            ? 'Aún no has guardado ningún monstruo personalizado.'
                                            : 'No se encontraron monstruos.'}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'notes' && (
                        <NotesTab
                            notes={notes}
                            onChange={setNotes}
                            npcs={npcs}
                            onOpenNpc={(id) => setViewingNpcId(id)}
                            onAddNpc={(npc) => setNpcs(prev => [...prev, npc])}
                            onShowToast={showToast}
                        />
                    )}

                    {/* Toast Notification */}
                    {toast && (
                        <div style={{
                            position: 'fixed',
                            bottom: '80px',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            background: 'linear-gradient(135deg, var(--color-wood-mid), var(--color-wood-dark))',
                            border: '2px solid var(--color-gold)',
                            color: 'var(--color-text-gold)',
                            padding: '10px 24px',
                            borderRadius: '30px',
                            boxShadow: '0 8px 32px rgba(0,0,0,0.6), 0 0 15px var(--color-gold-glow)',
                            fontFamily: 'var(--font-header)',
                            fontSize: '0.9rem',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                            zIndex: 2000,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            animation: 'toast-in 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
                        }}>
                            <style>{`
                                @keyframes toast-in {
                                    from { transform: translate(-50%, 20px); opacity: 0; }
                                    to { transform: translate(-50%, 0); opacity: 1; }
                                }
                            `}</style>
                            {toast}
                        </div>
                    )}
                </div>

                {/* Monster Preview Modal */}
                {previewMonster && (
                    <div style={{
                        position: 'fixed',
                        top: 0, left: 0, right: 0, bottom: 0,
                        backgroundColor: 'rgba(0,0,0,0.85)',
                        zIndex: 1000,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '20px'
                    }}>
                        <div className="wood-card" style={{
                            maxWidth: '500px',
                            width: '100%',
                            maxHeight: '90vh',
                            overflowY: 'auto',
                            padding: '20px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '16px',
                            boxShadow: '0 0 30px rgba(0,0,0,0.5)',
                            border: '2px solid var(--color-gold-dim)'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h3 style={{ fontFamily: 'var(--font-header)', color: 'var(--color-gold)', margin: 0 }}>
                                    {previewMonster.id.startsWith('srd-') ? 'Vista Previa de Criatura' : 'Editor de Criatura Personalizada'}
                                </h3>
                                <button
                                    onClick={() => setPreviewMonster(null)}
                                    style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            <div style={{ maxHeight: '600px', overflowY: 'auto', padding: '4px' }}>
                                <CombatantCard
                                    data={previewMonster}
                                    onUpdate={(id, up) => handleUpdateBestiaryMonster(id, up)}
                                    readOnly={previewMonster.id.startsWith('srd-')}
                                    defaultCollapsed={false}
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', flexWrap: 'wrap', marginTop: '8px' }}>
                                {previewMonster.id.startsWith('srd-') ? (
                                    <>
                                        <button
                                            onClick={() => {
                                                const firstEnc = encounters[0].id;
                                                const targetEnc = encounters.find(e => e.id === activeTab) ? activeTab : firstEnc;
                                                handleAddMonster(targetEnc, previewMonster);
                                                setPreviewMonster(null);
                                            }}
                                            className="plaque-btn"
                                            style={{ background: 'var(--color-blood)', borderColor: 'var(--color-blood)' }}
                                        >
                                            <Sword size={14} /> Añadir a Combate
                                        </button>
                                        <button
                                            onClick={() => cloneBestiaryMonster(previewMonster)}
                                            className="plaque-btn"
                                            style={{ background: 'var(--color-wood-mid)' }}
                                        >
                                            <Copy size={14} /> Clonar y Editar
                                        </button>
                                    </>
                                ) : (
                                    <button
                                        onClick={() => {
                                            const firstEnc = encounters[0].id;
                                            const targetEnc = encounters.find(e => e.id === activeTab) ? activeTab : firstEnc;
                                            handleAddMonster(targetEnc, previewMonster);
                                            setPreviewMonster(null);
                                        }}
                                        className="plaque-btn"
                                        style={{ background: 'var(--color-blood)', borderColor: 'var(--color-blood)' }}
                                    >
                                        <Sword size={14} /> Añadir a Combate
                                    </button>
                                )}
                                <button
                                    onClick={() => setPreviewMonster(null)}
                                    className="plaque-btn"
                                    style={{ background: 'var(--color-charcoal)', borderColor: 'var(--color-charcoal-light)' }}
                                >
                                    Cerrar
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* NPC Detail Modal */}
                {viewingNpcId && (
                    <div style={{
                        position: 'fixed',
                        top: 0, left: 0, right: 0, bottom: 0,
                        backgroundColor: 'rgba(0,0,0,0.85)',
                        zIndex: 1001,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '20px'
                    }}>
                        <div style={{ maxWidth: '500px', width: '100%', position: 'relative' }}>
                            <button
                                onClick={() => setViewingNpcId(null)}
                                style={{
                                    position: 'absolute', top: '-40px', right: '0',
                                    background: 'none', border: 'none', color: 'white', cursor: 'pointer'
                                }}
                            >
                                <X size={24} />
                            </button>
                            {npcs.find(n => n.id === viewingNpcId) ? (
                                <NpcCard
                                    npc={npcs.find(n => n.id === viewingNpcId)!}
                                    onUpdate={updateNpc}
                                    onDelete={deleteNpc}
                                    readOnly={activeTab === 'notes'} // Read only when viewing from notes for focus
                                />
                            ) : (
                                <div className="wood-card" style={{ color: 'white' }}>NPC no encontrado.</div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
}
