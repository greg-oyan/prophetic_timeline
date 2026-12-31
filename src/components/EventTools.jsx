import React, { Component, lazy, Suspense, useState } from 'react';
import { connections } from '../data/connections';
import { getVisibleStudyEntries } from '../data/studyVisibility';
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

export function EventLink({ event, view = '' }) {
  return <CopyLink quiet label={`Copy link to ${event.title}`} getLink={() => readingUrl(view, event.id)} />;
}

export default function EventTools({ event, view = '' }) {
  const [opened, setOpened] = useState(false);
  // Nothing to open means nothing to click.
  const referenced = getVisibleStudyEntries(connections.filter((item) => item.targetEventId === event.id)).length > 0;
  if (!referenced) return null;
  return (
    <div className="event-tools">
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
