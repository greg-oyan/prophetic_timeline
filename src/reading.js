import { eras } from './data/timeline';

export const readingEvents = eras.flatMap((era) => era.events.map((event) => ({ ...event, era })));
export const eventsById = new Map(readingEvents.map((event) => [event.id, event]));
export const views = [
  ['', 'Timeline'],
  ['text', 'Text View'],
  ['web', 'Web View'],
  ['passage', 'Passage View'],
  ['traditions', 'Traditions'],
  ['dates', 'Date Ranges'],
  ['guided', 'Guided Path'],
];

export function readingUrl(view, eventId) {
  const url = new URL(window.location.href);
  if (view) url.searchParams.set('view', view);
  else url.searchParams.delete('view');
  url.searchParams.delete('event');
  url.searchParams.delete('connection');
  url.hash = eventId ? `event-${eventId}` : '';
  return url;
}

export function currentEventId() {
  const { hash, search } = window.location;
  const id = hash ? /^#event-(\d+)$/.exec(hash)?.[1] : new URLSearchParams(search).get('event');
  return eventsById.has(Number(id)) ? Number(id) : null;
}

let jump;

// The last events cannot reach the reading line on tall screens, so a jump counts until the reader scrolls.
export function jumpedEventId() {
  return jump && Math.abs(window.scrollY - jump.scrollY) < 2 ? jump.id : null;
}

// Web fonts that arrive after a jump reflow the page and move the target, unless the reader has taken over.
function realignAfterFonts(id) {
  const reader = new AbortController();
  const { signal } = reader;
  const page = () => [window.scrollY, document.documentElement.scrollHeight];
  let [y, height] = page();
  // Scrollbar drags send only scroll events. Reflow also scrolls, but it changes the page height.
  window.addEventListener('scroll', () => {
    const [nextY, nextHeight] = page();
    if (nextHeight === height && Math.abs(nextY - y) > 2) reader.abort();
    [y, height] = [nextY, nextHeight];
  }, { signal, passive: true });
  // Deferred so the key press that started this jump does not count.
  setTimeout(() => {
    for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      window.addEventListener(type, () => reader.abort(), { signal, passive: true });
    }
  });
  document.fonts.ready.then(() => {
    if (!reader.signal.aborted) scrollToReadingId(id);
    reader.abort();
  });
}

export function scrollToReadingId(id, focus = false) {
  const target = document.getElementById(id);
  if (!target) return;
  if (target.classList.contains('event-card')) target.classList.add('revealed', 'jump-revealed');
  if (focus) target.focus({ preventScroll: true });
  target.scrollIntoView({ behavior: 'instant' });
  const event = /^event-(\d+)$/.exec(id);
  jump = event && { id: Number(event[1]), scrollY: window.scrollY };
  if (document.fonts.status === 'loading') realignAfterFonts(id);
}

export function goToReader(view, eventId) {
  const current = new URLSearchParams(window.location.search).get('view');
  const url = readingUrl(view, eventId);
  if (eventId && (current ?? '') === view) {
    if (url.href !== window.location.href) window.history.pushState(null, '', url);
    window.dispatchEvent(new Event('hashchange'));
    scrollToReadingId(`event-${eventId}`, true);
  } else {
    window.location.assign(url);
  }
}
