import React from 'react';
import { RefreshCw, Home, Phone } from 'lucide-react';
import { Astronaut } from './zeno/Art';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
    this.setState({
      error,
      errorInfo,
    });

    // Log to analytics or error reporting service if available
    if (window.gtag) {
      window.gtag('event', 'exception', {
        description: error.toString(),
        fatal: true,
      });
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.href = '/';
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh w-full flex flex-col items-center px-4 sm:px-6 pt-[calc(2.5rem+env(safe-area-inset-top))] pb-[calc(2.5rem+env(safe-area-inset-bottom))]">
          <div className="w-full max-w-md min-w-0 my-auto text-center">
            <div className="zeno-bob inline-block max-w-full mx-auto mb-4" aria-hidden="true">
              <Astronaut size={120} />
            </div>

            <p className="text-cyan-400 text-[11px] font-extrabold uppercase tracking-wider mb-1">Signal lost</p>
            <h1 className="text-2xl font-black text-white mb-2 break-words">We drifted off course</h1>
            <p className="text-gray-400 text-sm mb-6">
              Something glitched aboard — not your fault. Your data is safe in your account and on this device. Let's steer back.
            </p>

            {process.env.NODE_ENV === 'development' && this.state.error && (
              <div className="bg-gray-900 border border-gray-800 rounded-[24px] p-4 mb-6 text-left min-w-0 max-w-full overflow-hidden">
                <p className="text-red-400 text-xs font-mono mb-2 break-all">
                  {this.state.error.toString()}
                </p>
                {this.state.errorInfo && (
                  <details className="text-gray-400 text-xs font-mono">
                    <summary className="cursor-pointer mb-2 min-h-[44px] flex items-center">Stack trace</summary>
                    <pre className="whitespace-pre-wrap break-all max-w-full overflow-x-auto">
                      {this.state.errorInfo.componentStack}
                    </pre>
                  </details>
                )}
              </div>
            )}

            <div className="flex flex-col gap-3">
              <button
                onClick={this.handleReset}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-3.5 min-h-[52px] rounded-full font-extrabold flex items-center justify-center gap-2"
              >
                <Home className="w-4 h-4" />
                Return to Journey
              </button>

              <button
                onClick={this.handleReload}
                className="w-full bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white px-4 py-3.5 min-h-[52px] rounded-full font-extrabold flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Re-establish signal (reload)
              </button>
            </div>

            <p className="text-gray-400 text-xs mt-6">
              If this keeps happening, try clearing your browser cache. And if you need a human right now — not tech support, real support — ground control is free, 24/7:
            </p>
            <a href="tel:988" className="mt-3 flex items-center justify-center gap-2 min-h-[56px] bg-red-700 hover:bg-red-600 text-white rounded-full px-4 py-3 font-extrabold text-sm text-center transition-all">
              <Phone className="w-4 h-4" aria-hidden="true" /> Call or text 988 — Suicide &amp; Crisis Lifeline
            </a>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
