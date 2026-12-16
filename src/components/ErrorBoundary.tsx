import { Component, type ErrorInfo, type ReactNode } from 'react';
type Props = { children: ReactNode };
type State = { failed: boolean };
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };
  static getDerivedStateFromError(): State { return { failed: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error('OFFCUT application error:', error, info.componentStack); }
  render() {
    if (this.state.failed) return <main className="page-wrap empty-results" role="alert"><h1>Something went <em>off-cut.</em></h1><p>The page could not be displayed. Try reloading or return to the collection.</p><button className="button dark" onClick={() => window.location.reload()}>RELOAD PAGE</button></main>;
    return this.props.children;
  }
}
