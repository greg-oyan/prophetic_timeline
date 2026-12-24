import React from 'react';
import { eras } from '../data/timeline';

export default function TextView({ onBack }) {
  return (
    <main className="text-view">
      <header className="text-view-header">
        <p className="text-view-label">Text View</p>
        <h1>The Prophetic Timeline</h1>
        <div className="text-view-actions">
          <button type="button" onClick={onBack}>Back to Timeline</button>
          <button type="button" onClick={() => window.print()}>Print</button>
        </div>
      </header>
      {eras.map((era) => (
        <section key={era.id} id={era.id} aria-labelledby={`${era.id}-title`} className="text-era">
          <header>
            <p className="text-era-date">Era {era.number} · {era.dateRange}</p>
            <h2 id={`${era.id}-title`}>{era.name}</h2>
          </header>
          {era.events.map((event) => (
            <article className="text-event" key={event.id}>
              <p className="text-event-date">{event.date}</p>
              <h3>{event.title}</h3>
              <p className="text-event-description">{event.desc}</p>
              <p className="text-event-scripture">{event.scripture}</p>
              {event.prophetic && <p className="text-event-note">{event.prophetic}</p>}
            </article>
          ))}
        </section>
      ))}
    </main>
  );
}
