import React from 'react';
import { connections } from '../data/connections';
import { getVisibleStudyEntries } from '../data/studyVisibility';
import { eventsById, readingUrl } from '../reading';

const incoming = new Map();
for (const connection of connections) {
  const entries = incoming.get(connection.targetEventId) ?? [];
  entries.push(connection);
  incoming.set(connection.targetEventId, entries);
}

export default function EventReferences({ eventId, view }) {
  const records = getVisibleStudyEntries(incoming.get(eventId) ?? []);
  if (!records.length) return <p>No approved references yet.</p>;
  return (
    <ul>
      {records.map(({ id, sourceEventId, sourcePassage, laterPassage, note, status }) => (
        <li key={id}>
          <a href={readingUrl(view, sourceEventId).href}>{eventsById.get(sourceEventId).title}</a>
          <p>{sourcePassage} → {laterPassage}</p>
          {status === 'proposed' && <p>Proposed — pending approval</p>}
          <p>{note}</p>
        </li>
      ))}
    </ul>
  );
}
