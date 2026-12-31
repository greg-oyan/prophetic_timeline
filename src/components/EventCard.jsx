import React, { useEffect, useRef } from 'react';
import EventTools, { EventLink } from './EventTools';

export default function EventCard({ event, delay, linked }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('revealed');
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      id={`event-${event.id}`}
      className="event-card"
      data-linked={linked}
      tabIndex={0}
      style={{ transitionDelay: `${delay}s` }}
    >
      <span className="event-date">{event.date}</span>
      <div className="event-title"><h3>{event.title}</h3><EventLink event={event} /></div>
      <p className="event-desc">{event.desc}</p>
      <p className="scripture-ref">{event.scripture}</p>
      {event.prophetic && (
        <p className="prophetic-note">{event.prophetic}</p>
      )}
      <EventTools event={event} />
    </div>
  );
}
