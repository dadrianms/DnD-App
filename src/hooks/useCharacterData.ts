import { useState, useEffect, useRef } from 'react';
import { type SpellSlotsState, FULL_CASTER_SLOTS } from '../components/character/SpellSlotsPanel';
import { supabase } from '../lib/supabase';
import type { User } from '@supabase/supabase-js';

const STORAGE_KEY = 'dnd_character_data_v1';

export interface Spell {
    id: string;
    name: string;
    level: number;
    school: string;
    castingTime: string;
    range: string;
    duration: string;
    components: string;
    description: string;
    prepared: boolean;
    classes?: string[];
}

export interface InventoryItem {
    id: string;
    name: string;
    quantity: number;
    weight: number;
    type: string;
    description: string;
}

const INITIAL_STATS = {
    str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10
};

const INITIAL_CURRENCY = {
    pp: 0, gp: 50, ep: 0, sp: 25, cp: 100
};

const INITIAL_SLOTS: SpellSlotsState = {
    0: { current: 3, max: 3 }, // Cantrips
    1: { current: 4, max: 4 },
    2: { current: 3, max: 3 },
    3: { current: 3, max: 3 },
    4: { current: 0, max: 0 },
    5: { current: 0, max: 0 },
    6: { current: 0, max: 0 },
    7: { current: 0, max: 0 },
    8: { current: 0, max: 0 },
    9: { current: 0, max: 0 },
};

export interface CharacterData {
    name: string;
    level: number;
    spellcasterLevel: number;
    hp: number;
    maxHp: number;
    attributes: typeof INITIAL_STATS;
    currency: typeof INITIAL_CURRENCY;
    ac: number;
    inspiration: boolean;
    profBonus: number;
    spellSlots: SpellSlotsState;
    customSpells: Spell[];
    inventory: InventoryItem[];
    // Persistence for skills and saves
    skillProficiencies: string[];
    skillExpertise: string[];
    saveProficiencies: string[];
    saveManualBonuses: Record<string, number>;
    skillManualBonuses: Record<string, number>;
    initiativeManualBonus: number;
}

const INITIAL_DATA: CharacterData = {
    name: '',
    level: 1,
    spellcasterLevel: 1,
    hp: 24,
    maxHp: 32,
    attributes: INITIAL_STATS,
    currency: INITIAL_CURRENCY,
    ac: 10,
    inspiration: false,
    profBonus: 2,
    spellSlots: INITIAL_SLOTS,
    customSpells: [],
    inventory: [],
    skillProficiencies: [],
    skillExpertise: [],
    saveProficiencies: [],
    saveManualBonuses: {},
    skillManualBonuses: {},
    initiativeManualBonus: 0,
};

export function useCharacterData() {
    const [data, setData] = useState<CharacterData>(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                // Migrate older saves that don't have spellcasterLevel
                if (parsed.spellcasterLevel === undefined) {
                    parsed.spellcasterLevel = parsed.level || 1;
                }
                return { ...INITIAL_DATA, ...parsed };
            } catch (e) {
                console.error("Failed to parse character data", e);
            }
        }
        return INITIAL_DATA;
    });

    const [user, setUser] = useState<User | null>(null);
    const saveTimeoutRef = useRef<any>(null);

    // Initial auth check
    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user ?? null);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });

        return () => subscription.unsubscribe();
    }, []);

    // Load from Supabase when user logs in
    useEffect(() => {
        if (!user) return;

        const loadCharacter = async () => {
            const { data: remoteData, error } = await supabase
                .from('characters')
                .select('data')
                .eq('user_id', user.id)
                .order('updated_at', { ascending: false })
                .limit(1)
                .single();

            if (remoteData?.data && !error) {
                // Merge remote data but keep anything newer in local storage if needed?
                // For now, let's trust the cloud or merge.
                setData(prev => ({ ...prev, ...(remoteData.data as Partial<CharacterData>) }));
            }
        };

        loadCharacter();
    }, [user]);

    // Save to LocalStorage AND Supabase (debounced)
    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

        if (!user) return;

        if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

        saveTimeoutRef.current = setTimeout(async () => {
            await supabase.from('characters').upsert({
                user_id: user.id,
                name: data.name || 'Sin Nombre',
                level: data.level,
                data: data,
                updated_at: new Date().toISOString()
            }, {
                onConflict: 'user_id, name' // We'll need a unique constraint for this to work well
            });
        }, 2000); // 2 second debounce

        return () => {
            if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
        };
    }, [data, user]);

    const updateData = (patch: Partial<CharacterData>) => {
        setData(prev => ({ ...prev, ...patch }));
    };

    const handleStatChange = (key: keyof typeof INITIAL_STATS, val: number) => {
        setData(prev => ({
            ...prev,
            attributes: { ...prev.attributes, [key]: val }
        }));
    };

    const handleCurrencyChange = (key: keyof typeof INITIAL_CURRENCY, val: number) => {
        setData(prev => ({
            ...prev,
            currency: { ...prev.currency, [key]: val }
        }));
    };

    const handleSlotChange = (level: number, current: number, max: number) => {
        setData(prev => ({
            ...prev,
            spellSlots: {
                ...prev.spellSlots,
                [level]: { current, max }
            }
        }));
    };

    const handleLongRest = () => {
        setData(prev => {
            const nextSlots = { ...prev.spellSlots };
            Object.keys(nextSlots).forEach(lvl => {
                const l = parseInt(lvl);
                nextSlots[l] = { ...nextSlots[l], current: nextSlots[l].max };
            });
            return {
                ...prev,
                hp: prev.maxHp,
                spellSlots: nextSlots
            };
        });
    };

    const setHp = (hp: number) => updateData({ hp });
    const setMaxHp = (maxHp: number) => updateData({ maxHp });
    const setAc = (ac: number) => updateData({ ac });
    const setInspiration = (inspiration: boolean) => updateData({ inspiration });
    const setProfBonus = (profBonus: number) => updateData({ profBonus });
    const setName = (name: string) => updateData({ name });

    const updateSlotsForNewLevel = (newLevel: number, currentSlots: SpellSlotsState): SpellSlotsState => {
        const standard = FULL_CASTER_SLOTS[newLevel] || [];
        const nextSlots = { ...currentSlots };
        for (let i = 0; i <= 9; i++) {
            const maxVal = standard[i] || 0;
            const oldMax = currentSlots[i]?.max || 0;
            const oldCurrent = currentSlots[i]?.current || 0;
            const diff = maxVal - oldMax;
            nextSlots[i] = {
                max: maxVal,
                current: diff > 0 ? oldCurrent + diff : Math.min(oldCurrent, maxVal)
            };
        }
        return nextSlots;
    };

    // When changing character level, also update spellcaster level to match (but not vice versa)
    const setLevel = (level: number) => {
        setData(prev => ({
            ...prev,
            level,
            spellcasterLevel: level,
            spellSlots: updateSlotsForNewLevel(level, prev.spellSlots)
        }));
    };

    const setSpellcasterLevel = (spellcasterLevel: number) => {
        setData(prev => ({
            ...prev,
            spellcasterLevel,
            spellSlots: updateSlotsForNewLevel(spellcasterLevel, prev.spellSlots)
        }));
    };

    const setSpells = (spells: Spell[]) => updateData({ customSpells: spells });
    const setInventory = (items: InventoryItem[]) => updateData({ inventory: items });

    const toggleSkillProficiency = (skill: string) => {
        setData(prev => {
            const isProf = prev.skillProficiencies.includes(skill);
            const nextProf = isProf
                ? prev.skillProficiencies.filter(s => s !== skill)
                : [...prev.skillProficiencies, skill];

            // If removing proficiency, also remove expertise
            const nextExpertise = isProf
                ? prev.skillExpertise.filter(s => s !== skill)
                : prev.skillExpertise;

            return { ...prev, skillProficiencies: nextProf, skillExpertise: nextExpertise };
        });
    };

    const toggleSkillExpertise = (skill: string) => {
        setData(prev => {
            if (!prev.skillProficiencies.includes(skill)) return prev;
            const isExpert = prev.skillExpertise.includes(skill);
            const nextExpertise = isExpert
                ? prev.skillExpertise.filter(s => s !== skill)
                : [...prev.skillExpertise, skill];
            return { ...prev, skillExpertise: nextExpertise };
        });
    };

    const toggleSaveProficiency = (save: string) => {
        setData(prev => {
            const isProf = prev.saveProficiencies.includes(save);
            const nextProf = isProf
                ? prev.saveProficiencies.filter(s => s !== save)
                : [...prev.saveProficiencies, save];
            return { ...prev, saveProficiencies: nextProf };
        });
    };

    const setSkillManualBonus = (skill: string, bonus: number) => {
        setData(prev => ({
            ...prev,
            skillManualBonuses: { ...prev.skillManualBonuses, [skill]: bonus }
        }));
    };

    const setSaveManualBonus = (save: string, bonus: number) => {
        setData(prev => ({
            ...prev,
            saveManualBonuses: { ...prev.saveManualBonuses, [save]: bonus }
        }));
    };

    const setInitiativeManualBonus = (bonus: number) => {
        setData(prev => ({
            ...prev,
            initiativeManualBonus: bonus
        }));
    };

    return {
        data,
        updateData,
        handleStatChange,
        handleCurrencyChange,
        handleSlotChange,
        handleLongRest,
        setHp,
        setMaxHp,
        setAc,
        setInspiration,
        setProfBonus,
        setName,
        setLevel,
        setSpellcasterLevel,
        setSpells,
        setInventory,
        toggleSkillProficiency,
        toggleSkillExpertise,
        toggleSaveProficiency,
        setSkillManualBonus,
        setSaveManualBonus,
        setInitiativeManualBonus
    };
}
