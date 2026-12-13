import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import './ErrorBoundary.css';

interface ErrorBoundaryProps {
  children: ReactNode;
  resetKey?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, message: '' });
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('My Tales ErrorBoundary caught:', error, info);
  }

  private handleTryAgain = () => {
    this.setState({ hasError: false, message: '' });
  };

  private handleReturnHome = () => {
    this.setState({ hasError: false, message: '' });
    window.location.assign(import.meta.env.BASE_URL || '/');
  };

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary" role="alert">
          <div className="error-boundary__card">
            <span className="error-boundary__icon" aria-hidden="true">
              <AlertTriangle size={26} strokeWidth={1.6} />
            </span>
            <h1 className="error-boundary__title">Something paused unexpectedly</h1>
            <p className="error-boundary__text">
              Your manuscripts and IndexedDB archive remain untouched on your device. You can retry
              this view, return to the Sanctuary, or reload.
            </p>
            {this.state.message && (
              <p className="error-boundary__detail">{this.state.message}</p>
            )}
            <div className="error-boundary__actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={this.handleTryAgain}
              >
                Try Again
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={this.handleReturnHome}
              >
                Return to Sanctuary
              </button>
              <button type="button" className="btn-primary" onClick={this.handleReload}>
                <RotateCcw size={14} aria-hidden="true" />
                <span>Reload Application</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
