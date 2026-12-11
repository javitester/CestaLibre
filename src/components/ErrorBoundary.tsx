import React from 'react';
import { RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Error inesperado en la aplicación',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('ErrorBoundary caught:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F4F6F5] flex items-center justify-center p-6">
          <div className="surface-card rounded-2xl p-6 max-w-md w-full space-y-4 text-center">
            <h1 className="font-display text-xl font-bold text-zinc-900">
              Algo no ha salido como esperábamos
            </h1>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Tus menús locales siguen seguros. Pulsa el botón para recargar la aplicación.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B6B49] hover:bg-[#074C34] text-white text-xs font-bold transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Recargar CestaLibre</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
