import React from 'react';
import { hasStudyContent } from '../data/studyRooms';
import { isProposedVisible } from '../data/studyVisibility';
import { eras } from '../data/timeline';
import { ReaderButtons, SearchButton } from './ReaderTools';

export const studyEvents = new Map(eras.flatMap(({ events }) => events.map((event) => [event.id, event])));

const studyLinks = [
  ['web', 'Web View'],
  ['passage', 'Passage View'],
  ['traditions', 'Traditions'],
  ['dates', 'Date Ranges'],
  ['guided', 'Guided Path'],
];

export function StudyLinks() {
  const links = studyLinks.filter(([view]) => hasStudyContent(view, ''));
  if (!links.length) return null;
  return (
    <aside className="study-nav" aria-label="Study views">
      {links.map(([view, name]) => <a key={view} href={studyHref('', view)}>{name}</a>)}
    </aside>
  );
}

export function studyHref(search, view, connection, preview = isProposedVisible(search)) {
  const params = new URLSearchParams(search);
  if (view) params.set('view', view);
  else params.delete('view');
  if (connection) params.set('connection', connection);
  else params.delete('connection');
  if (view && preview) params.set('preview', 'proposed');
  else params.delete('preview');
  return params.size ? `?${params}` : './';
}

export function StudyPage({ title, search, view, children }) {
  return (
    <main className="study-page">
      <div className="study-top">
        <nav className="study-nav" aria-label="Study views">
          <a href={studyHref(search)}>Timeline</a>
          {view === 'passage' && <a href={studyHref(search, 'web')}>Web View</a>}
          {isProposedVisible(search) && <a href={studyHref(search, view, undefined, false)}>Exit preview</a>}
        </nav>
        <SearchButton />
      </div>
      <header className="study-header">
        <p className="study-kicker">The Prophetic Timeline · Study views</p>
        <h1>{title}</h1>
        {isProposedVisible(search) && <p className="study-preview">Preview — pending Greg’s approval</p>}
        <ReaderButtons />
      </header>
      {children}
    </main>
  );
}

export function StudyEmpty({ title, search, view }) {
  return (
    <section className="study-panel">
      <h2>{title}</h2>
      <p>Proposed material is pending Greg’s approval and is not shown by default.</p>
      <a href={studyHref(search, view, undefined, true)}>Preview proposed material</a>
    </section>
  );
}

export function ConnectionLabels({ connection }) {
  return (
    <ul className="study-labels" aria-label="Connection details">
      <li className="study-label-type">{connection.linkType}</li>
      {connection.threads.map((thread) => <li key={thread}>{thread}</li>)}
      <li className="study-label-status">
        {connection.status === 'proposed' ? 'Proposed — pending approval' : 'Approved'}
      </li>
    </ul>
  );
}
