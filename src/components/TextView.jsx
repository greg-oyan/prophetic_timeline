import React, { useEffect, useState } from 'react';
import { eras } from '../data/timeline';
import { currentEventId, scrollToReadingId } from '../reading';
import EventTools, { EventLink } from './EventTools';
import { ReaderButtons, SearchButton } from './ReaderTools';

export default function TextView({ onBack }) {
  const [linkedEvent, setLinkedEvent] = useState(currentEventId);
  useEffect(() => {
    const update = () => {
      const event = currentEventId();
      const hash = window.location.hash.slice(1);
      setLinkedEvent(event);
      if (event || /^era-\d+$/.test(hash)) scrollToReadingId(event ? `event-${event}` : hash);
    };
    update();
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);

  return (
    <main className="text-view">
      <header className="text-view-header">
        <p className="text-view-label">Text View</p>
        <h1>The Prophetic Timeline</h1>
        <div className="text-view-actions">
          <button type="button" onClick={onBack}>Back to Timeline</button>
          <button type="button" onClick={() => window.print()}>Print</button>
          <SearchButton />
        </div>
        <ReaderButtons />
      </header>
      {eras.map((era) => (
        <section key={era.id} id={era.id} aria-labelledby={`${era.id}-title`} className="text-era">
          <header>
            <p className="text-era-date">Era {era.number} · {era.dateRange}</p>
            <h2 id={`${era.id}-title`}>{era.name}</h2>
          </header>
          {era.events.map((event) => (
            <React.Fragment key={event.id}>
              <article className="text-event" id={`event-${event.id}`} tabIndex={-1} data-linked={linkedEvent === event.id}>
                <p className="text-event-date">{event.date}</p>
                <div className="event-title"><h3>{event.title}</h3><EventLink event={event} view="text" /></div>
                <p className="text-event-description">{event.desc}</p>
                <p className="text-event-scripture">{event.scripture}</p>
                {event.prophetic && <p className="text-event-note">{event.prophetic}</p>}
              </article>
              <EventTools event={event} view="text" />
            </React.Fragment>
          ))}
        </section>
      ))}
    </main>
  );
}
