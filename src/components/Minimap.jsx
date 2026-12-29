import React, { useState } from 'react';
import { eras } from '../data/timeline';
import { readingEvents } from '../reading';

export default function Minimap({ activeIndex, visibleEvents, onScrub, onJump }) {
  const [zoom, setZoom] = useState(false);
  const current = readingEvents[activeIndex];
  const groups = zoom ? [current.era] : eras;
  const events = groups.flatMap((era) => era.events);
  const selectedIndex = Math.max(0, events.findIndex(({ id }) => id === current.id));
  const selected = events[selectedIndex];

  return (
    <div className="minimap">
      <p id="minimap-hint">
        Drag<span className="key-hint"> or use the arrow keys</span> to choose an event.
        <span className="key-hint"> Press Enter to jump to it.</span>
      </p>
      <button className="reader-button" type="button" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>
        Zoom to current era
      </button>
      <div className="minimap-track">
        <div className="minimap-groups" aria-hidden="true">
          {groups.map((era) => (
            <div className="minimap-era" key={era.id} style={{ flex: era.events.length, '--map-accent': era.accent }}>
              {era.events.map(({ id }) => (
                <span key={id} className="minimap-event" data-in-view={visibleEvents.includes(id)} />
              ))}
            </div>
          ))}
        </div>
        <input
          className="minimap-range"
          type="range"
          aria-label="Scrub timeline events"
          aria-describedby="minimap-hint"
          aria-valuetext={selected.title}
          min={0}
          max={events.length - 1}
          value={selectedIndex}
          onChange={(event) => onScrub(events[event.currentTarget.valueAsNumber].id)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            onJump(selected.id);
          }}
        />
      </div>
      <p className="minimap-caption">{zoom ? current.era.name : 'All eras'} · {selected.title}</p>
      <button className="reader-button" type="button" onClick={() => onJump(selected.id)}>Jump to selected event</button>
    </div>
  );
}
