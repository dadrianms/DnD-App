import React, { useState } from 'react';
import { Package, Plus, X, Trash2, ChevronDown, Weight } from 'lucide-react';
import type { InventoryItem } from '../../hooks/useCharacterData';

interface Props {
    items: InventoryItem[];
    setItems: (items: InventoryItem[]) => void;
}

const ITEM_TYPES = [
    'Arma', 'Armadura', 'Poción', 'Pergamino', 'Herramienta',
    'Equipo de aventurero', 'Objeto mágico', 'Munición', 'Otro',
];

const EMPTY_ITEM: Omit<InventoryItem, 'id'> = {
    name: '',
    quantity: 1,
    weight: 0,
    type: 'Equipo de aventurero',
    description: '',
};

export const InventoryPanel: React.FC<Props> = ({ items, setItems }) => {
    const [showModal, setShowModal] = useState(false);
    const [newItem, setNewItem] = useState<Omit<InventoryItem, 'id'>>(EMPTY_ITEM);
    const [expandedId, setExpandedId] = useState<string | null>(null);

    const addItem = () => {
        if (!newItem.name.trim()) return;
        setItems([...items, { ...newItem, id: Math.random().toString(36).substr(2, 9) }]);
        setNewItem(EMPTY_ITEM);
        setShowModal(false);
    };

    const removeItem = (id: string) => {
        setItems(items.filter(i => i.id !== id));
    };

    const updateQty = (id: string, delta: number) => {
        setItems(items.map(i => {
            if (i.id !== id) return i;
            const newQty = Math.max(0, i.quantity + delta);
            return { ...i, quantity: newQty };
        }));
    };

    const totalWeight = items.reduce((sum, i) => sum + (i.weight * i.quantity), 0);

    return (
        <div className="wood-card">
            {/* Header */}
            <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                borderBottom: '1px solid var(--color-gold-dim)', paddingBottom: '8px', marginBottom: '12px',
            }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0, fontSize: '0.95rem' }}>
                    <Package size={18} style={{ color: 'var(--color-copper-light)' }} />
                    Mochila
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                    <Weight size={12} />
                    {totalWeight.toFixed(1)} lb
                </div>
            </div>

            {/* Item List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' }}>
                {items.length === 0 && (
                    <div style={{
                        textAlign: 'center', fontStyle: 'italic', opacity: 0.5,
                        padding: '20px 0', fontSize: '0.8rem',
                    }}>
                        Tu mochila está vacía. ¡Añade objetos!
                    </div>
                )}

                {items.map(item => {
                    const isExpanded = expandedId === item.id;
                    return (
                        <div key={item.id} style={{
                            background: 'rgba(0,0,0,0.15)',
                            border: '1px solid var(--color-gold-dim)',
                            borderRadius: '8px',
                            padding: '8px 10px',
                            transition: 'all 0.2s',
                        }}>
                            <div
                                onClick={() => setExpandedId(isExpanded ? null : item.id)}
                                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
                            >
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-text-gold)' }}>
                                        {item.name}
                                    </div>
                                    <div style={{ fontSize: '9px', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                                        {item.type} {item.weight > 0 && `• ${item.weight} lb`}
                                    </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <div onClick={(e) => e.stopPropagation()} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <button onClick={() => updateQty(item.id, -1)} style={miniBtnStyle}>−</button>
                                        <span style={{ fontSize: '0.85rem', fontWeight: 700, minWidth: '20px', textAlign: 'center' }}>{item.quantity}</span>
                                        <button onClick={() => updateQty(item.id, 1)} style={miniBtnStyle}>+</button>
                                    </div>
                                    <button onClick={(e) => { e.stopPropagation(); removeItem(item.id); }} style={{ padding: '4px', color: 'var(--color-text-muted)', cursor: 'pointer', background: 'none', border: 'none' }}>
                                        <Trash2 size={13} />
                                    </button>
                                    <ChevronDown size={13} style={{ color: 'var(--color-text-muted)', transform: isExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                                </div>
                            </div>
                            {isExpanded && item.description && (
                                <div style={{ marginTop: '6px', paddingTop: '6px', borderTop: '1px solid rgba(255,255,255,0.1)', fontSize: '0.75rem', color: 'var(--color-text-muted)', lineHeight: 1.4 }}>
                                    {item.description}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <button onClick={() => setShowModal(true)} className="plaque-btn" style={{ fontSize: '0.75rem', padding: '8px' }}>
                <Plus size={14} /> Añadir Objeto
            </button>

            {showModal && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
                    <div className="ornate-frame" style={{ width: '100%', maxWidth: '400px', maxHeight: '85vh', overflowY: 'auto', position: 'relative' }}>
                        <button onClick={() => { setShowModal(false); setNewItem(EMPTY_ITEM); }} style={{ position: 'absolute', top: '10px', right: '10px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)' }}>
                            <X size={20} />
                        </button>
                        <h3 style={{ fontSize: '1rem', marginBottom: '16px', textAlign: 'center' }}>Nuevo Objeto</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <input type="text" value={newItem.name} onChange={(e) => setNewItem(p => ({ ...p, name: e.target.value }))} placeholder="Nombre" />
                            <select value={newItem.type} onChange={(e) => setNewItem(p => ({ ...p, type: e.target.value }))} style={selectStyle}>
                                {ITEM_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    <label style={{ fontSize: '9px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Cantidad</label>
                                    <input type="number" value={newItem.quantity} onChange={(e) => setNewItem(p => ({ ...p, quantity: Math.max(0, parseInt(e.target.value) || 0) }))} placeholder="Cant." />
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    <label style={{ fontSize: '9px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Peso (lb)</label>
                                    <input type="number" value={newItem.weight} onChange={(e) => setNewItem(p => ({ ...p, weight: Math.max(0, parseFloat(e.target.value) || 0) }))} placeholder="Peso" />
                                </div>
                            </div>
                            <textarea value={newItem.description} onChange={(e) => setNewItem(p => ({ ...p, description: e.target.value }))} placeholder="Descripción" style={{ height: '60px' }} />
                            <button onClick={addItem} className="plaque-btn">Guardar Objeto</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const miniBtnStyle: React.CSSProperties = {
    width: '22px', height: '22px', borderRadius: '4px', border: '1px solid var(--color-gold-dim)',
    background: 'rgba(0,0,0,0.2)', color: 'var(--color-text-muted)', display: 'flex',
    alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: '12px', fontWeight: 700,
};

const selectStyle: React.CSSProperties = {
    width: '100%', padding: '8px 10px', backgroundColor: 'rgba(0,0,0,0.25)',
    border: '1px solid var(--color-gold-dim)', borderRadius: '6px', color: 'var(--color-text-warm)',
    fontFamily: 'var(--font-ui)', fontSize: '0.85rem', outline: 'none', cursor: 'pointer',
};
