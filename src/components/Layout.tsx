import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Menu, Home, Sword, Skull, Scroll, X, Plus, Eye, Trash2, Copy, Bookmark, LogIn, LogOut, User as UserIcon } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { User as SupabaseUser } from '@supabase/supabase-js';

interface LayoutProps {
    children: React.ReactNode;
    title?: string;
    className?: string;
    showTopBar?: boolean;
    showBottomNav?: boolean;
    showLevel?: boolean;
    showName?: boolean;
    characterName?: string;
    onNameChange?: (name: string) => void;
    level?: number;
    onLevelChange?: (level: number) => void;
}

export const Layout: React.FC<LayoutProps> = ({
    children,
    title,
    className,
    showTopBar = true,
    showBottomNav = true,
    showLevel = true,
    showName = true,
    characterName,
    onNameChange,
    level = 1,
    onLevelChange
}) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [toast, setToast] = useState<string | null>(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [language, setLanguage] = useState<'es' | 'en'>('es');
    const [user, setUser] = useState<SupabaseUser | null>(null);
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSignUp, setIsSignUp] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Get initial session
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user ?? null);
        });

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });

        return () => subscription.unsubscribe();
    }, []);

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        let error;

        if (isSignUp) {
            const { error: signUpError } = await supabase.auth.signUp({ email, password });
            error = signUpError;
            if (!error) setToast('¡Cuenta creada! Revisa tu email para confirmar.');
        } else {
            const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
            error = signInError;
        }

        if (error) {
            setToast(`Error: ${error.message}`);
        } else if (!isSignUp) {
            setShowAuthModal(false);
            setToast('¡Sesión iniciada con éxito!');
        }
        setLoading(false);
    };

    const handleLogout = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) setToast(`Error al cerrar sesión: ${error.message}`);
        else setToast('Sesión cerrada');
        setIsMenuOpen(false);
    };

    const showNotImplemented = (feature: string) => {
        setToast(`${feature} — Próximamente`);
        setTimeout(() => setToast(null), 2000);
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            fontFamily: 'var(--font-ui)',
            color: 'var(--color-text-main)',
            position: 'relative',
            overflow: 'hidden',
            background: 'linear-gradient(180deg, #3d2518 0%, #2c1810 40%, #1e110a 100%)',
        }}>

            {/* Top Bar */}
            {showTopBar && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '56px',
                    background: 'linear-gradient(180deg, rgba(44, 24, 16, 0.98) 0%, rgba(44, 24, 16, 0.85) 80%, transparent 100%)',
                    zIndex: 50,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 16px',
                    borderBottom: '2px solid var(--color-gold-dim)',
                }}>
                    {/* Left: Invisible spacer to maintain balance */}
                    <div style={{ width: '40px', flexShrink: 0 }} />

                    {/* Center: Level & Name Group */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        justifyContent: 'center',
                        flex: 1,
                        padding: '0 8px',
                        minWidth: 0,
                    }}>
                        {showLevel && (
                            <div style={{
                                width: '38px',
                                height: '38px',
                                borderRadius: '50%',
                                border: '2px solid var(--color-gold)',
                                background: 'linear-gradient(135deg, var(--color-wood-mid), var(--color-wood-dark))',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 0 10px var(--color-gold-glow)',
                                flexShrink: 0,
                                position: 'relative',
                            }}>
                                {onLevelChange ? (
                                    <input
                                        type="number"
                                        value={level === 0 ? '' : level}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            onLevelChange(val === '' ? 0 : parseInt(val));
                                        }}
                                        min="1"
                                        max="20"
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            background: 'transparent',
                                            border: 'none',
                                            textAlign: 'center',
                                            fontFamily: 'var(--font-display)',
                                            fontWeight: 900,
                                            fontSize: '16px',
                                            color: 'var(--color-gold-bright)',
                                            outline: 'none',
                                            padding: 0,
                                            appearance: 'none',
                                            margin: 0,
                                        }}
                                    />
                                ) : (
                                    <span style={{
                                        fontFamily: 'var(--font-display)',
                                        fontWeight: 900,
                                        fontSize: '16px',
                                        color: 'var(--color-gold-bright)',
                                    }}>{level}</span>
                                )}
                                <div style={{
                                    position: 'absolute',
                                    bottom: '-8px',
                                    fontSize: '8px',
                                    color: 'var(--color-text-muted)',
                                    fontWeight: 700,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.05em',
                                    background: 'black',
                                    padding: '0 4px',
                                    border: '1px solid var(--color-gold-dim)',
                                    borderRadius: '4px',
                                    lineHeight: 1,
                                }}>
                                    LVL
                                </div>
                            </div>
                        )}

                        {showName && (
                            <div style={{ display: 'flex', flexDirection: 'column', minWidth: '0', flex: 1 }}>
                                {onNameChange ? (
                                    <input
                                        type="text"
                                        value={characterName || title || ''}
                                        placeholder={!!onNameChange ? "Nombre del personaje" : ""}
                                        onChange={(e) => onNameChange(e.target.value)}
                                        style={{
                                            background: 'transparent',
                                            border: 'none',
                                            padding: 0,
                                            margin: 0,
                                            fontFamily: 'var(--font-header)',
                                            color: 'var(--color-text-gold)',
                                            fontSize: '16px',
                                            fontWeight: 700,
                                            lineHeight: 1.2,
                                            width: '100%',
                                            textAlign: 'center',
                                            outline: 'none',
                                        }}
                                    />
                                ) : (
                                    <div style={{
                                        fontFamily: 'var(--font-header)',
                                        color: 'var(--color-text-gold)',
                                        fontSize: '16px',
                                        fontWeight: 700,
                                        lineHeight: 1.2,
                                        whiteSpace: 'nowrap',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        textAlign: 'center',
                                    }}>
                                        {characterName || title || (showLevel ? 'Nombre del personaje' : '')}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Right: Menu Action */}
                    <div style={{ width: '40px', display: 'flex', justifyContent: 'flex-end', flexShrink: 0, position: 'relative' }}>
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            style={{
                                width: '30px',
                                height: '30px',
                                borderRadius: '50%',
                                border: '1px solid var(--color-gold-dim)',
                                background: isMenuOpen ? 'var(--color-gold-dim)' : 'rgba(0,0,0,0.3)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: isMenuOpen ? 'var(--color-text-dark)' : 'var(--color-gold-dim)',
                                transition: 'all 0.3s',
                            }}
                        >
                            <Menu size={16} />
                        </button>

                        {/* Dropdown Menu */}
                        {isMenuOpen && (
                            <div style={{
                                position: 'absolute',
                                top: '40px',
                                right: 0,
                                background: 'linear-gradient(135deg, var(--color-wood-mid), var(--color-wood-dark))',
                                border: '2px solid var(--color-gold)',
                                borderRadius: '8px',
                                boxShadow: '0 8px 32px rgba(0,0,0,0.8)',
                                display: 'flex',
                                flexDirection: 'column',
                                minWidth: '160px',
                                zIndex: 100,
                                overflow: 'hidden',
                            }}>
                                <div style={{ padding: '8px 12px', borderBottom: '1px solid rgba(255,215,0,0.2)', fontSize: '10px', color: 'var(--color-gold-dim)', fontWeight: 700, textTransform: 'uppercase' }}>
                                    Idioma / Language
                                </div>
                                <button
                                    onClick={() => { setLanguage('es'); setIsMenuOpen(false); showNotImplemented('Idioma: Español'); }}
                                    style={{ background: 'none', border: 'none', padding: '10px 12px', color: language === 'es' ? 'var(--color-gold-bright)' : 'white', textAlign: 'left', fontSize: '13px', display: 'flex', gap: '8px', alignItems: 'center', cursor: 'pointer' }}
                                >
                                    <span>🇪🇸</span> Español {language === 'es' && '✓'}
                                </button>
                                <button
                                    onClick={() => { setLanguage('en'); setIsMenuOpen(false); showNotImplemented('Language: English'); }}
                                    style={{ background: 'none', border: 'none', padding: '10px 12px', color: language === 'en' ? 'var(--color-gold-bright)' : 'white', textAlign: 'left', fontSize: '13px', display: 'flex', gap: '8px', alignItems: 'center', cursor: 'pointer' }}
                                >
                                    <span>🇺🇸</span> English {language === 'en' && '✓'}
                                </button>

                                <div style={{ padding: '8px 12px', borderBottom: '1px solid rgba(255,215,0,0.2)', fontSize: '10px', color: 'var(--color-gold-dim)', fontWeight: 700, textTransform: 'uppercase', marginTop: '4px' }}>
                                    Cuenta / Account
                                </div>
                                {user ? (
                                    <>
                                        <div style={{ padding: '10px 12px', color: 'var(--color-gold-dim)', fontSize: '11px', overflow: 'hidden', textOverflow: 'ellipsis', background: 'rgba(0,0,0,0.2)' }}>
                                            {user.email}
                                        </div>
                                        <button
                                            onClick={handleLogout}
                                            style={{ background: 'none', border: 'none', padding: '10px 12px', color: 'var(--color-blood-light)', textAlign: 'left', fontSize: '13px', cursor: 'pointer', display: 'flex', gap: '8px', alignItems: 'center' }}
                                        >
                                            <LogOut size={14} /> Cerrar Sesión
                                        </button>
                                    </>
                                ) : (
                                    <button
                                        onClick={() => { setIsMenuOpen(false); setShowAuthModal(true); }}
                                        style={{ background: 'none', border: 'none', padding: '10px 12px', color: 'white', textAlign: 'left', fontSize: '13px', cursor: 'pointer', display: 'flex', gap: '8px', alignItems: 'center' }}
                                    >
                                        <LogIn size={14} /> Iniciar Sesión
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Auth Modal */}
            {showAuthModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.9)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    padding: '20px',
                    backdropFilter: 'blur(8px)',
                }}>
                    <div style={{
                        background: 'linear-gradient(135deg, var(--color-wood-mid), var(--color-wood-dark))',
                        border: '2px solid var(--color-gold)',
                        borderRadius: '12px',
                        width: '100%',
                        maxWidth: '400px',
                        padding: '24px',
                        position: 'relative',
                        boxShadow: '0 20px 50px rgba(0,0,0,0.8)',
                    }}>
                        <button
                            onClick={() => setShowAuthModal(false)}
                            style={{ position: 'absolute', top: '12px', right: '12px', background: 'none', border: 'none', color: 'var(--color-gold-dim)', cursor: 'pointer' }}
                        >
                            <X size={24} />
                        </button>

                        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
                                <UserIcon size={48} color="var(--color-gold)" />
                            </div>
                            <h2 style={{ fontFamily: 'var(--font-header)', color: 'var(--color-gold)', margin: 0 }}>
                                {isSignUp ? 'Crear Cuenta' : 'Bienvenido'}
                            </h2>
                            <p style={{ color: 'var(--color-text-dim)', fontSize: '14px', marginTop: '4px' }}>
                                {isSignUp ? 'Únete a la gran aventura' : 'Identifícate, aventurero'}
                            </p>
                        </div>

                        <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label style={{ color: 'var(--color-gold-dim)', fontSize: '12px', fontWeight: 600 }}>EMAIL</label>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid var(--color-gold-dim)', borderRadius: '6px', padding: '12px', color: 'white', outline: 'none' }}
                                />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label style={{ color: 'var(--color-gold-dim)', fontSize: '12px', fontWeight: 600 }}>CONTRASEÑA</label>
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid var(--color-gold-dim)', borderRadius: '6px', padding: '12px', color: 'white', outline: 'none' }}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                style={{
                                    background: 'linear-gradient(to bottom, var(--color-gold-bright), var(--color-gold))',
                                    color: 'var(--color-text-dark)',
                                    border: 'none',
                                    borderRadius: '6px',
                                    padding: '14px',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    marginTop: '8px',
                                    opacity: loading ? 0.7 : 1,
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    gap: '10px'
                                }}
                            >
                                {loading && <div className="animate-spin" style={{ width: '16px', height: '16px', border: '2px solid rgba(0,0,0,0.1)', borderTopColor: 'black', borderRadius: '50%' }} />}
                                {loading ? 'ESPERANDO...' : (isSignUp ? 'CREAR CUENTA' : 'ENTRAR')}
                            </button>
                        </form>

                        <div style={{ textAlign: 'center', marginTop: '20px' }}>
                            <button
                                onClick={() => setIsSignUp(!isSignUp)}
                                style={{ background: 'none', border: 'none', color: 'var(--color-gold)', fontSize: '13px', cursor: 'pointer', textDecoration: 'underline' }}
                            >
                                {isSignUp ? '¿Ya tienes cuenta? Entra aquí' : '¿No tienes cuenta? Regístrate'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Content */}
            <main style={{
                flex: 1,
                width: '100%',
                maxWidth: '480px',
                margin: '0 auto',
                padding: `${showTopBar ? '72px' : '16px'} 16px ${showBottomNav ? '80px' : '16px'} 16px`,
                position: 'relative',
                zIndex: 10,
            }} className={className}>
                {children}
            </main>

            {/* Bottom Navigation */}
            {showBottomNav && (
                <div style={{
                    position: 'fixed',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: '60px',
                    zIndex: 50,
                }}>
                    {/* Top gold line */}
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        left: '5%',
                        right: '5%',
                        height: '2px',
                        background: 'linear-gradient(90deg, transparent, var(--color-gold), transparent)',
                    }} />

                    <nav style={{
                        height: '100%',
                        background: 'linear-gradient(180deg, rgba(44, 24, 16, 0.98) 0%, #1e110a 100%)',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        padding: '0 8px',
                    }}>
                        <NavButton icon={Home} label="Taberna" active={location.pathname === '/'} onClick={() => navigate('/')} />
                    </nav>
                </div>
            )}

            {/* Toast */}
            {toast && (
                <div style={{
                    position: 'fixed',
                    bottom: '88px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'linear-gradient(135deg, var(--color-wood-mid), var(--color-wood-dark))',
                    border: '2px solid var(--color-gold)',
                    color: 'var(--color-text-gold)',
                    padding: '8px 20px',
                    borderRadius: '24px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.5), 0 0 15px var(--color-gold-glow)',
                    fontFamily: 'var(--font-header)',
                    fontSize: '12px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    zIndex: 100,
                    whiteSpace: 'nowrap',
                }}>
                    {toast}
                </div>
            )}
        </div>
    );
};

/* Nav Button Component */
const NavButton = ({ icon: Icon, label, active, onClick, comingSoon }: {
    icon: any; label: string; active?: boolean; onClick: () => void; comingSoon?: boolean;
}) => (
    <button
        onClick={onClick}
        style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            width: '56px',
            height: '52px',
            transition: 'all 0.3s ease',
            position: 'relative',
            transform: active ? 'translateY(-4px)' : 'none',
            background: 'none',
            border: 'none',
            cursor: comingSoon ? 'not-allowed' : 'pointer',
            padding: 0,
            opacity: comingSoon ? 0.4 : 1,
            filter: comingSoon ? 'grayscale(0.5)' : 'none',
        }}
    >
        {/* Icon circle */}
        <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            border: `2px solid ${active ? 'var(--color-gold-bright)' : 'var(--color-gold-dim)'}`,
            background: active
                ? 'linear-gradient(135deg, var(--color-gold), var(--color-copper))'
                : 'linear-gradient(135deg, var(--color-wood-mid), var(--color-wood-dark))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: active ? '0 0 12px var(--color-gold-glow)' : 'none',
            transition: 'all 0.3s ease',
        }}>
            <Icon
                size={18}
                strokeWidth={2.5}
                style={{
                    color: active ? 'var(--color-text-dark)' : 'var(--color-text-muted)',
                }}
            />
        </div>

        {/* Label */}
        <span style={{
            fontSize: '9px',
            fontWeight: 700,
            textTransform: 'uppercase',
            marginTop: '3px',
            letterSpacing: '0.05em',
            color: active ? 'var(--color-gold-bright)' : 'var(--color-text-muted)',
            fontFamily: 'var(--font-ui)',
            transition: 'color 0.3s',
        }}>
            {label}
        </span>
    </button>
);
