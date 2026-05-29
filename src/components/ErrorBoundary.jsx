import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // Log the error to monitoring service in a real production environment
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '30px', textAlign: 'center', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', background: 'var(--bg-card)', margin: '20px auto', maxWidth: '600px' }}>
          <h2 style={{ color: 'red', marginBottom: '10px' }}>Something went wrong.</h2>
          <p style={{ color: 'var(--text-main)', marginBottom: '20px' }}>The component failed to render. This might be due to unexpected or corrupted data rows.</p>
          <button 
            type="button" 
            onClick={() => window.location.reload()}
            style={{ padding: '10px 20px', backgroundColor: 'var(--primary)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
