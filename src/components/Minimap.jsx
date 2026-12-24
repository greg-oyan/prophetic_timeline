import React, { useState } from 'react';
import { eras } from '../data/timeline';
import { readingEvents } from '../reading';

export default function Minimap({ currentEra, activeIndex, visibleEvents, onScrub }) {
  const [zoom, setZoom] = useState(false);
  const groups = zoom ? [currentEra] : eras;
  const events = groups.flatMap((era) => era.events);
  const current = readingEvents[activeIndex];
  const selectedIndex = Math.max(0, events.findIndex(({ id }) => id === current.id));

  return (
    <div className="minimap">
      <p id="minimap-hint">Drag or use the arrow keys to jump between events.</p>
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
          aria-valuetext={events[selectedIndex].title}
          min={0}
          max={events.length - 1}
          value={selectedIndex}
          onChange={(event) => onScrub(events[event.currentTarget.valueAsNumber].id)}
        />
      </div>
      <p className="minimap-caption">{zoom ? currentEra.name : 'All eras'} · {events[selectedIndex].title}</p>
    </div>
  );
}
