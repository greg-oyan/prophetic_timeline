import React, { useState, useEffect, useRef } from 'react';
import { eras } from '../data/timeline';

export default function Navigation({ currentEra, visible, accentColor }) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);
  const expanded = visible && open;

  useEffect(() => {
    const handleClick = (e) => {
      if (!dropdownRef.current?.contains(e.target) && !triggerRef.current?.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  function handleEscape(e) {
    if (e.key === 'Escape' && expanded) {
      setOpen(false);
      triggerRef.current?.focus();
    }
  }

  useEffect(() => {
    if (!expanded) return;
    const dismiss = (event) => {
      if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    window.addEventListener('keydown', dismiss);
    return () => window.removeEventListener('keydown', dismiss);
  }, [expanded]);

  return (
    <>
      <nav className={`sticky-nav${visible ? ' visible' : ''}`}>
        <button
          ref={triggerRef}
          className="current-era-btn"
          style={{ color: accentColor }}
          aria-controls="era-links"
          aria-expanded={expanded}
          onClick={() => setOpen(!expanded)}
          onKeyDown={handleEscape}
        >
          {currentEra}
        </button>
      </nav>
      <div
        id="era-links"
        ref={dropdownRef}
        className={`era-dropdown${expanded ? ' open' : ''}`}
        onKeyDown={handleEscape}
      >
        {eras.map((era) => (
          <a
            key={era.id}
            href={`#${era.id}`}
            onClick={() => setOpen(false)}
          >
            {era.name} <span className="era-date">{era.dateRange}</span>
          </a>
        ))}
      </div>
    </>
  );
}
