import React from 'react';
import { getVisibleConnections } from '../data/connections';
import passages from '../data/scripture/passages.json';
import { ConnectionLabels, StudyPage, studyEvents, studyHref } from './StudyViews';

function Passage({ label, reference, eventId }) {
  const passage = passages[reference];
  return (
    <section className="study-panel study-passage" aria-labelledby={label}>
      <p className="study-kicker">{label} passage · {studyEvents.get(eventId).title}</p>
      <h2 id={label}>{reference}</h2>
      {passage ? (
        <>
          <blockquote>
            {passage.verses.map(({ ref, text }) => (
              <p key={ref}><sup aria-label={ref}>{ref.split(':').at(-1)}</sup> {text}</p>
            ))}
          </blockquote>
          <p className="study-attribution">
            <a href={passage.sourceUrl}>{passage.translation}</a> · {passage.license}
          </p>
        </>
      ) : <p>Text unavailable for this passage.</p>}
    </section>
  );
}

export default function PassageView({ search }) {
  const id = new URLSearchParams(search).get('connection');
  const connections = getVisibleConnections(search);
  const index = connections.findIndex((connection) => connection.id === id);
  const connection = connections[index];
  const previous = connections[index - 1];
  const next = connections[index + 1];

  return (
    <StudyPage title="Passage View" search={search} view="passage">
      {connection ? (
        <>
          <div className="study-passages">
            <Passage label="Source" reference={connection.sourcePassage} eventId={connection.sourceEventId} />
            <Passage label="Later" reference={connection.laterPassage} eventId={connection.targetEventId} />
          </div>
          <section className="study-panel study-note">
            <h2>Connection note</h2>
            <ConnectionLabels connection={connection} />
            <p>{connection.note}</p>
          </section>
          <nav className="study-nav study-pager" aria-label="Passage pairs">
            {previous && <a href={studyHref(search, 'passage', previous.id)}>← Previous pair</a>}
            <p>Pair {index + 1} of {connections.length}</p>
            {next && <a href={studyHref(search, 'passage', next.id)}>Next pair →</a>}
          </nav>
        </>
      ) : (
        <section className="study-panel">
          <h2>{id ? 'Connection not found' : 'No passage pair selected'}</h2>
          <p>{id ? 'This connection does not exist or is not visible in this view.' : 'Choose a visible connection from the Connections Web to read both passages.'}</p>
          <a href={studyHref(search, 'web')}>Browse visible connections</a>
        </section>
      )}
    </StudyPage>
  );
}
