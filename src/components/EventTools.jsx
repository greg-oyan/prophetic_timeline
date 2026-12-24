import React, { Component, lazy, Suspense, useState } from 'react';
import { readingUrl } from '../reading';
import { CopyLink } from './ReaderTools';

const EventReferences = lazy(() => import('./EventReferences'));

class ReferencesBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert">
        <p>Could not load references.</p>
        <button type="button" className="reader-button" onClick={() => window.location.reload()}>Reload page</button>
      </div>
    );
  }
}

export default function EventTools({ event, view = '' }) {
  const [opened, setOpened] = useState(false);
  return (
    <div className="event-tools">
      <CopyLink label={`Copy link to ${event.title}`} getLink={() => readingUrl(view, event.id)} />
      <details onToggle={(change) => { if (change.currentTarget.open) setOpened(true); }}>
        <summary>Referenced by</summary>
        {opened && (
          <ReferencesBoundary>
            <Suspense fallback={<p role="status">Loading references…</p>}>
              <EventReferences eventId={event.id} view={view} />
            </Suspense>
          </ReferencesBoundary>
        )}
      </details>
    </div>
  );
}
