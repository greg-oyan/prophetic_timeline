import React, { useLayoutEffect, useRef, useState } from 'react';
import { hasStudyContent } from '../data/studyRooms';
import { goToReader, readingEvents, views } from '../reading';
import { noKeyboardHints, ReaderDialog, useReaderTools } from './ReaderTools';

function searchText(value) {
  return value.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
}

function scoreToken(token, value) {
  if (value.includes(token)) return 2;
  if (token.length < 3 || /^\d+$/.test(token)) return 0;
  let start = 0;
  for (const letter of token) {
    const next = value.indexOf(letter, start);
    if (next === -1) return 0;
    start = next + 1;
  }
  return 1;
}

const commands = [
  ...views.map(([view, title]) => ({ key: `view-${view}`, title, meta: 'View', view })),
  { key: 'shortcuts', title: 'Keyboard shortcuts', meta: 'Action', panel: 'shortcuts', shortcut: '?' },
  { key: 'overview', title: 'Timeline overview', meta: 'Action', panel: 'overview' },
  { key: 'print', title: 'Print current view', meta: 'Action', print: true },
  ...readingEvents.map(({ id, title, era, scripture }) => ({
    key: `event-${id}`, title, meta: `${era.name} · ${scripture}`, eventId: id,
  })),
].map((entry) => ({
  ...entry, searchableTitle: searchText(entry.title), searchableMeta: searchText(entry.meta),
}));

function resultsFor(query) {
  const hintless = window.matchMedia(noKeyboardHints).matches;
  const visible = commands.filter((entry) => (entry.panel !== 'overview' || document.querySelector('.timeline-main'))
    && !(entry.panel === 'shortcuts' && hintless) && hasStudyContent(entry.view));
  const tokens = query.trim().split(/\s+/).map(searchText).filter(Boolean);
  if (!tokens.length) return visible;
  return visible.map((entry) => {
    const scores = tokens.map((token) => Math.max(scoreToken(token, entry.searchableTitle) * 2, scoreToken(token, entry.searchableMeta)));
    return [entry, scores.every(Boolean) ? scores.reduce((sum, score) => sum + score, 0) : 0];
  }).filter(([, score]) => score > 0).sort((a, b) => b[1] - a[1]).map(([entry]) => entry);
}

export default function SearchPanel() {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef(null);
  const results = resultsFor(query);
  const selected = Math.min(active, results.length - 1);
  const { open, close } = useReaderTools();

  useLayoutEffect(() => { input.current.focus(); }, []);

  function choose(entry) {
    if (entry.panel) {
      open(entry.panel);
      return;
    }
    close();
    if (entry.print) {
      window.print();
    } else if (entry.eventId) {
      const view = new URLSearchParams(window.location.search).get('view') === 'text' ? 'text' : '';
      goToReader(view, entry.eventId);
    } else {
      goToReader(entry.view);
    }
  }

  function update(value) {
    setQuery(value);
    setActive(0);
    document.getElementById('reader-results')?.scrollTo(0, 0);
  }

  function handleKey(event) {
    if (!results.length) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      choose(results[selected]);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const next = (selected + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
      setActive(next);
      document.getElementById(`reader-result-${results[next].key}`)?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  }

  return (
    <ReaderDialog title="Search the timeline">
      <label className="reader-search-label" htmlFor="reader-query">Search events, views, and actions</label>
      <input
        ref={input}
        id="reader-query"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={results.length > 0}
        aria-controls="reader-results"
        aria-activedescendant={results.length ? `reader-result-${results[selected].key}` : undefined}
        autoComplete="off"
        placeholder="Event, era, or scripture reference"
        value={query}
        onChange={(event) => update(event.target.value)}
        onKeyDown={handleKey}
      />
      <ul id="reader-results" aria-label="Search results" role="listbox" hidden={!results.length}>
        {results.map((entry, index) => (
          <li
            key={entry.key}
            id={`reader-result-${entry.key}`}
            role="option"
            aria-selected={selected === index}
            onClick={() => choose(entry)}
          >
            <span><strong>{entry.title}</strong><small>{entry.meta}</small></span>
            <kbd>{entry.shortcut ?? 'Enter'}</kbd>
          </li>
        ))}
      </ul>
      {!results.length && (
        <div className="reader-no-results">
          <p role="status">No matching events</p>
          <button type="button" className="reader-button" onClick={() => { update(''); input.current.focus(); }}>Reset search</button>
        </div>
      )}
    </ReaderDialog>
  );
}
