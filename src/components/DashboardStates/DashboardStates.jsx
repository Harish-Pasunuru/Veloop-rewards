
import { Component, useEffect, useState } from 'react';
import { AlertCircle, RefreshCw, Zap } from 'lucide-react';
import s from './DashboardStates.module.css';

const SECTIONS = [
  'Current level and XP',
  'Next reward',
  'Level roadmap',
  'Play & Earn',
  'Earning opportunities'
];

const MODES = ['ready', 'loading', 'error', 'empty'];

const LOADING_DURATION = 200;

export function LoadingState() {
  return (
    <section
      className={s.wrap}
      aria-busy="true"
      aria-label="Loading level dashboard"
    >
      <div className={s.heading} role="status">
        <Zap size={22} aria-hidden="true" />
        Loading your rewards experience…
      </div>

      <div className={s.grid} aria-hidden="true">
        {SECTIONS.map((name, i) => (
          <article
            key={name}
            className={`${s.card} ${i === 2 ? s.wide : ''}`}
          >
            <span>{name}</span>
            <div className={s.art} />
            <div className={s.line} />
            <div className={s.short} />
          </article>
        ))}
      </div>
    </section>
  );
}

export function ErrorState({ onRetry }) {
  return (
    <section
      className={`${s.error} text-center`}
      role="alert"
    >
      <AlertCircle size={42} aria-hidden="true" />

      <h1>Unable to load level progress</h1>

      <p>
        We couldn't load your progress right now.
        Please try again.
      </p>

      <button
        type="button"
        className={s.button}
        onClick={onRetry}
      >
        <RefreshCw size={17} aria-hidden="true" />
        Try Again
      </button>
    </section>
  );
}

export class DashboardBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? (
      <ErrorState
        onRetry={() => this.setState({ failed: false })}
      />
    ) : (
      this.props.children
    );
  }
}

export default function DashboardStates({ children }) {
  const [mode, setMode] = useState('loading');

  const isDemo = new URLSearchParams(
    window.location.search
  ).has('demo');

  useEffect(() => {
    if (mode !== 'loading') return;

    const timer = setTimeout(() => {
      setMode('ready');
    }, LOADING_DURATION);

    return () => clearTimeout(timer);
  }, [mode]);

  return (
    <>
      {isDemo && (
        <div
          className={s.tools}
          aria-label="Demo state previews"
        >
          <span>Demo UI preview</span>

          {MODES.map(m => (
            <button
              type="button"
              key={m}
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
            >
              {m === 'ready'
                ? 'Normal'
                : m[0].toUpperCase() + m.slice(1)}
            </button>
          ))}
        </div>
      )}

      {mode === 'loading' ? (
        <LoadingState />
      ) : mode === 'error' ? (
        <ErrorState
          onRetry={() => setMode('loading')}
        />
      ) : (
        <DashboardBoundary>
          {children(mode === 'empty')}
        </DashboardBoundary>
      )}
    </>
  );
}
