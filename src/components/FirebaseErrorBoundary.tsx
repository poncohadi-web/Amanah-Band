import { Component, ErrorInfo, ReactNode } from 'react';

interface FirebaseErrorBoundaryProps {
  children: ReactNode;
}

interface FirebaseErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class FirebaseErrorBoundary extends Component<
  FirebaseErrorBoundaryProps,
  FirebaseErrorBoundaryState
> {
  state: FirebaseErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): FirebaseErrorBoundaryState {
    let friendly = 'Terjadi gangguan sinkronisasi data band. Silakan muat ulang halaman.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed?.error?.toLowerCase().includes('insufficient permissions')) {
        friendly =
          'Akses sinkronisasi ditolak. Pastikan Anda masuk dengan akun Google yang terverifikasi.';
      }
    } catch {
      // keep default localized message
    }
    return { hasError: true, message: friendly };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
          <div className="max-w-md w-full rounded-xl border border-slate-200 dark:border-white/15 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl p-6 shadow-xl space-y-4 text-center">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Sinkronisasi Data Terkendala
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors"
            >
              Muat Ulang Aplikasi
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
