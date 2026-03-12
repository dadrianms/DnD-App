import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { Sword, Scroll, BookOpen, Users } from 'lucide-react';

export default function Home() {
    const navigate = useNavigate();

    return (
        <Layout title="" showLevel={false} showName={false}>
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                paddingTop: '24px',
            }}>
                {/* Title */}
                <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                    <h1 style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: '2rem',
                        color: 'var(--color-gold-bright)',
                        margin: 0,
                        letterSpacing: '0.15em',
                        textShadow: '0 3px 8px rgba(0,0,0,0.7)',
                    }}>
                        D&D
                    </h1>
                    <p style={{
                        fontFamily: 'var(--font-body)',
                        fontSize: '1rem',
                        color: 'var(--color-text-muted)',
                        fontStyle: 'italic',
                        margin: '4px 0 0 0',
                    }}>
                        Gestor de Campañas
                    </p>
                    <div className="ornate-divider" style={{ margin: '16px auto', width: '60%' }} />
                </div>

                {/* Main Action Buttons */}
                <button
                    onClick={() => navigate('/character/new')}
                    className="plaque-btn"
                    style={{ justifyContent: 'flex-start', padding: '14px 16px' }}
                >
                    <div style={{
                        width: '40px', height: '40px', borderRadius: '50%',
                        border: '2px solid var(--color-gold)',
                        background: 'linear-gradient(135deg, var(--color-surface), var(--color-wood-dark))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0,
                    }}>
                        <Sword size={20} style={{ color: 'var(--color-gold-bright)' }} />
                    </div>
                    <div style={{ textAlign: 'left', flex: 1 }}>
                        <div style={{ fontSize: '0.9rem', fontWeight: 700 }}>Jugador</div>
                        <div style={{ fontSize: '0.7rem', opacity: 0.7, fontFamily: 'var(--font-body)', textTransform: 'none', letterSpacing: 'normal', fontStyle: 'italic' }}>Accede a tu hoja de personaje</div>
                    </div>
                    <span style={{ color: 'var(--color-gold-dim)', fontSize: '14px' }}>▸</span>
                </button>

                <button
                    onClick={() => navigate('/dm')}
                    className="plaque-btn"
                    style={{ justifyContent: 'flex-start', padding: '14px 16px' }}
                >
                    <div style={{
                        width: '40px', height: '40px', borderRadius: '50%',
                        border: '2px solid var(--color-gold)',
                        background: 'linear-gradient(135deg, var(--color-blood), var(--color-blood-dim))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0,
                    }}>
                        <Scroll size={20} style={{ color: 'var(--color-gold-bright)' }} />
                    </div>
                    <div style={{ textAlign: 'left', flex: 1 }}>
                        <div style={{ fontSize: '0.9rem', fontWeight: 700 }}>Dungeon Master</div>
                        <div style={{ fontSize: '0.7rem', opacity: 0.7, fontFamily: 'var(--font-body)', textTransform: 'none', letterSpacing: 'normal', fontStyle: 'italic' }}>Gestiona tus campañas</div>
                    </div>
                    <span style={{ color: 'var(--color-gold-dim)', fontSize: '14px' }}>▸</span>
                </button>

                {/* Secondary Buttons Row */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '8px' }}>
                    <button
                        className="plaque-btn"
                        style={{
                            flexDirection: 'column', padding: '12px 8px', gap: '6px',
                            opacity: 0.5, cursor: 'not-allowed', filter: 'grayscale(0.5)'
                        }}
                        title="Próximamente"
                    >
                        <BookOpen size={22} style={{ color: 'var(--color-copper-light)' }} />
                        <span style={{ fontSize: '0.7rem' }}>Compendio</span>
                    </button>
                    <button
                        className="plaque-btn"
                        style={{
                            flexDirection: 'column', padding: '12px 8px', gap: '6px',
                            opacity: 0.5, cursor: 'not-allowed', filter: 'grayscale(0.5)'
                        }}
                        title="Próximamente"
                    >
                        <Users size={22} style={{ color: 'var(--color-copper-light)' }} />
                        <span style={{ fontSize: '0.7rem' }}>Mi Grupo</span>
                    </button>
                </div>
            </div>
        </Layout>
    );
}
