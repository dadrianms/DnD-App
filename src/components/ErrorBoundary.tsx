import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
    errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null,
        errorInfo: null
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error, errorInfo: null };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("Uncaught error:", error, errorInfo);
    }

    public render() {
        if (this.state.hasError) {
            return (
                <div style={{ padding: '20px', background: '#331111', color: '#ffaaaa', fontFamily: 'monospace', height: '100vh', overflow: 'auto' }}>
                    <h2>¡Ha ocurrido un error inesperado en la aplicación!</h2>
                    <p>Por favor toma una captura de pantalla de este mensaje (completo) y compártela para que el problema pueda ser solucionado de inmediato:</p>
                    <pre style={{ whiteSpace: 'pre-wrap', background: '#000', padding: '15px', borderRadius: '8px', border: '1px solid #ff5555' }}>
                        <strong style={{ color: '#ff5555', fontSize: '1.1em' }}>{this.state.error?.toString()}</strong>
                        {'\n'}
                        {this.state.errorInfo?.componentStack}
                    </pre>
                    <button
                        onClick={() => window.location.reload()}
                        style={{ marginTop: '20px', padding: '10px 20px', background: '#552222', color: 'white', border: '1px solid #ffaaaa', cursor: 'pointer', borderRadius: '4px' }}
                    >
                        Recargar Aplicación
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}
