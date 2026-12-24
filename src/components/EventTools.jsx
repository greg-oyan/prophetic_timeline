import React, { lazy, Suspense, useState } from 'react';
import { readingUrl } from '../reading';
import { CopyLink } from './ReaderTools';

const EventReferences = lazy(() => import('./EventReferences'));

export default function EventTools({ event, view = '' }) {
  const [opened, setOpened] = useState(false);
  return (
    <div className="event-tools">
      <CopyLink label={`Copy link to ${event.title}`} getLink={() => readingUrl(view, event.id)} />
      <details onToggle={(change) => { if (change.currentTarget.open) setOpened(true); }}>
        <summary>Referenced by</summary>
        {opened && (
          <Suspense fallback={<p role="status">Loading references…</p>}>
            <EventReferences eventId={event.id} view={view} />
          </Suspense>
        )}
      </details>
    </div>
  );
}
