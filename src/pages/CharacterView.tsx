import { useState } from 'react';
import { Layout } from '../components/Layout';
import { AttributesPanel } from '../components/character/AttributesPanel';
import { CombatStatsPanel } from '../components/character/CombatStatsPanel';
import { SkillsPanel } from '../components/character/SkillsPanel';
import { VitalityControl } from '../components/character/VitalityControl';
import { CurrencyPanel } from '../components/character/CurrencyPanel';
import { SpellList } from '../components/character/SpellList';
import { InventoryPanel } from '../components/character/InventoryPanel';
import { SpellSlotsPanel } from '../components/character/SpellSlotsPanel';

import { useCharacterData } from '../hooks/useCharacterData';
import { calculateModifier } from '../lib/utils';

export default function CharacterView() {
    const {
        data,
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
    } = useCharacterData();

    const [activeTab, setActiveTab] = useState<'stats' | 'spells' | 'inventory'>('stats');
    const [inventorySubTab, setInventorySubTab] = useState<'vault' | 'backpack'>('backpack');

    const dexMod = calculateModifier(data.attributes.dex);
    const initiativeTotal = dexMod + (data.initiativeManualBonus || 0);

    const handleInitiativeChange = (newTotal: number) => {
        setInitiativeManualBonus(newTotal - dexMod);
    };

    const tabStyle = (isActive: boolean) => ({
        flex: 1,
        padding: '10px 8px',
        fontFamily: 'var(--font-header)',
        fontWeight: 700 as const,
        fontSize: '0.8rem',
        textTransform: 'uppercase' as const,
        letterSpacing: '0.05em',
        borderRadius: '8px 8px 0 0',
        cursor: 'pointer',
        transition: 'all 0.3s',
        border: 'none',
        borderBottom: isActive ? '2px solid var(--color-gold)' : '2px solid transparent',
        background: isActive
            ? 'linear-gradient(180deg, var(--color-wood-mid), var(--color-wood-dark))'
            : 'transparent',
        color: isActive ? 'var(--color-text-gold)' : 'var(--color-text-muted)',
        boxShadow: isActive ? '0 -2px 8px rgba(212,160,74,0.2)' : 'none',
    });

    return (
        <Layout
            characterName={data.name}
            onNameChange={setName}
            level={data.level}
            onLevelChange={setLevel}
        >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                {/* Vitals */}
                <VitalityControl
                    current={data.hp}
                    max={data.maxHp}
                    onChange={setHp}
                    onMaxChange={setMaxHp}
                />

                {/* Tabs */}
                <div style={{ display: 'flex', gap: '4px', borderBottom: '2px solid var(--color-gold-dim)' }}>
                    <button onClick={() => setActiveTab('stats')} style={tabStyle(activeTab === 'stats')}>
                        Estadísticas
                    </button>
                    <button onClick={() => setActiveTab('spells')} style={tabStyle(activeTab === 'spells')}>
                        Hechizos
                    </button>
                    <button onClick={() => setActiveTab('inventory')} style={tabStyle(activeTab === 'inventory')}>
                        Inventario
                    </button>
                </div>

                {/* Content */}
                <div style={{ minHeight: '250px' }}>
                    {activeTab === 'stats' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <CombatStatsPanel
                                ac={data.ac}
                                onAcChange={setAc}
                                initiative={initiativeTotal}
                                initiativeManualBonus={data.initiativeManualBonus}
                                onInitiativeChange={handleInitiativeChange}
                                inspiration={data.inspiration}
                                onInspirationChange={setInspiration}
                                profBonus={data.profBonus}
                                onProfBonusChange={setProfBonus}
                            />
                            <AttributesPanel attributes={data.attributes} onChange={handleStatChange} />
                            <SkillsPanel
                                attributes={data.attributes}
                                profBonus={data.profBonus}
                                skillProficiencies={data.skillProficiencies}
                                skillExpertise={data.skillExpertise}
                                saveProficiencies={data.saveProficiencies}
                                skillManualBonuses={data.skillManualBonuses}
                                saveManualBonuses={data.saveManualBonuses}
                                onToggleSkillProf={toggleSkillProficiency}
                                onToggleSkillExpertise={toggleSkillExpertise}
                                onToggleSaveProf={toggleSaveProficiency}
                                onSetManualBonus={setSkillManualBonus}
                                onSetSaveManualBonus={setSaveManualBonus}
                            />
                        </div>
                    )}

                    {activeTab === 'spells' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <SpellSlotsPanel
                                slots={data.spellSlots}
                                level={data.spellcasterLevel}
                                onLevelChange={setSpellcasterLevel}
                                onChange={handleSlotChange}
                                onLongRest={handleLongRest}
                            />
                            <SpellList
                                spells={data.customSpells}
                                setSpells={setSpells}
                            />
                        </div>
                    )}

                    {activeTab === 'inventory' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {/* Inventory Sub-Tabs */}
                            <div style={{ display: 'flex', gap: '8px', padding: '4px', background: 'rgba(0,0,0,0.2)', borderRadius: '10px' }}>
                                <button
                                    onClick={() => setInventorySubTab('backpack')}
                                    style={{
                                        flex: 1, padding: '6px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 700,
                                        background: inventorySubTab === 'backpack' ? 'var(--color-copper-light)' : 'transparent',
                                        color: inventorySubTab === 'backpack' ? '#1a0d06' : 'var(--color-text-muted)',
                                        border: 'none', cursor: 'pointer', transition: 'all 0.2s'
                                    }}
                                >
                                    Mochila
                                </button>
                                <button
                                    onClick={() => setInventorySubTab('vault')}
                                    style={{
                                        flex: 1, padding: '6px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 700,
                                        background: inventorySubTab === 'vault' ? 'var(--color-gold)' : 'transparent',
                                        color: inventorySubTab === 'vault' ? '#1a0d06' : 'var(--color-text-muted)',
                                        border: 'none', cursor: 'pointer', transition: 'all 0.2s'
                                    }}
                                >
                                    Bóveda
                                </button>
                            </div>

                            {inventorySubTab === 'vault' ? (
                                <CurrencyPanel currency={data.currency} onChange={handleCurrencyChange} />
                            ) : (
                                <InventoryPanel
                                    items={data.inventory}
                                    setItems={setInventory}
                                />
                            )}
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
}
