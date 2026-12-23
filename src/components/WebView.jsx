import React, { useRef, useState } from 'react';
import { getVisibleConnections, threads } from '../data/connections';
import { eras } from '../data/timeline';
import { ConnectionLabels, StudyPage, studyEvents, studyHref } from './StudyViews';

const eventIds = [...studyEvents.keys()];
const graphX = new Map(eventIds.map((id, index) => [id, 25 + index * 770 / (eventIds.length - 1)]));

function distanceToArc(path, x, y) {
  const matrix = path.getScreenCTM();
  const length = path.getTotalLength();
  const segments = Math.max(1, Math.ceil(length * Math.hypot(matrix.a, matrix.b) * 2));
  let start = path.getPointAtLength(0).matrixTransform(matrix);
  let nearest = Infinity;

  for (let i = 1; i <= segments; i++) {
    const end = path.getPointAtLength(length * i / segments).matrixTransform(matrix);
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const projection = ((x - start.x) * dx + (y - start.y) * dy) / (dx * dx + dy * dy);
    const fraction = Math.max(0, Math.min(1, projection));
    nearest = Math.min(nearest, Math.hypot(x - start.x - fraction * dx, y - start.y - fraction * dy));
    start = end;
  }

  return nearest;
}

function followNearestArc(event, pointer) {
  if (!event.target.matches('.study-arc-hitbox') || !event.detail ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

  const { clientX, clientY } = pointer ?? event;
  const hitboxes = document.elementsFromPoint(clientX, clientY)
    .filter((element) => element.matches('.study-arc-hitbox') && event.currentTarget.contains(element));
  if (hitboxes.length < 2) return;

  let nearest = event.target;
  let distance = distanceToArc(nearest, clientX, clientY);
  for (const hitbox of hitboxes) {
    const candidate = distanceToArc(hitbox, clientX, clientY);
    if (candidate < distance) {
      nearest = hitbox;
      distance = candidate;
    }
  }

  if (nearest !== event.target) {
    event.preventDefault();
    window.location.assign(nearest.closest('a').getAttribute('href'));
  }
}

function ConnectionGraph({ connections, matches, search }) {
  const pointer = useRef(null);
  const connectedIds = new Set(connections.flatMap(({ sourceEventId, targetEventId }) => [sourceEventId, targetEventId]));
  const highlightedIds = new Set(connections.filter(matches).flatMap(({ sourceEventId, targetEventId }) => [sourceEventId, targetEventId]));

  function trackPointer({ clientX, clientY }) {
    pointer.current = { clientX, clientY };
  }

  function activateArc(event) {
    followNearestArc(event, pointer.current);
    pointer.current = null;
  }

  return (
    <figure className="study-graph">
      <figcaption>Earlier events are on the left. Each arc opens a passage pair.</figcaption>
      <svg
        viewBox="0 0 820 167"
        aria-label="Interactive map of timeline connections"
        onPointerUp={trackPointer}
        onClick={activateArc}
      >
        <line className="study-graph-axis" x1="25" x2="795" y1="133" y2="133" />
        {[...connections].sort((a, b) => Number(matches(a)) - Number(matches(b))).map((connection) => {
          const { id, sourceEventId, targetEventId, sourcePassage, laterPassage } = connection;
          const start = graphX.get(sourceEventId);
          const end = graphX.get(targetEventId);
          const height = 23 + Math.abs(end - start) * 0.16;
          const curve = `M ${start} 133 Q ${(start + end) / 2} ${133 - height * 1.8}, ${end} 133`;
          return (
            <a
              key={id}
              className={`study-arc${matches(connection) ? '' : ' faded'}`}
              href={studyHref(search, 'passage', id)}
              aria-label={`${sourcePassage} to ${laterPassage}`}
            >
              <path className="study-arc-hitbox" d={curve} />
              <path className="study-arc-line" d={curve} />
            </a>
          );
        })}
        {[...connectedIds].map((id) => (
          <circle key={id} className={highlightedIds.has(id) ? '' : 'faded'} cx={graphX.get(id)} cy="133" r="2.8" />
        ))}
        {eras.map(({ id, events }, index) => (
          <text key={id} x={(graphX.get(events[0].id) + graphX.get(events.at(-1).id)) / 2} y="158">
            {index + 1}
          </text>
        ))}
      </svg>
      <ol className="study-era-key">
        {eras.map(({ id, name }) => <li key={id}>{name}</li>)}
      </ol>
    </figure>
  );
}

export default function WebView({ search }) {
  const [thread, setThread] = useState('all');
  const connections = getVisibleConnections(search);
  const matches = (connection) => thread === 'all' || connection.threads.includes(thread);
  const matchCount = connections.filter(matches).length;

  return (
    <StudyPage title="Connections Web" search={search} view="web">
      {connections.length ? (
        <>
          <p className="study-intro">
            Explore where passages quote, echo, or invite comparison with one another.
            Choose a thread to highlight it without hiding the others.
          </p>
          <div className="study-threads" role="group" aria-label="Highlight a thread">
            {['all', ...threads].map((name) => (
              <button key={name} type="button" aria-pressed={thread === name} onClick={() => setThread(name)}>
                {name[0].toUpperCase() + name.slice(1)}
              </button>
            ))}
          </div>
          <ConnectionGraph connections={connections} matches={matches} search={search} />
          <section aria-labelledby="study-connection-list">
            <h2 id="study-connection-list">Passage pairs</h2>
            <p className="study-count" role="status">
              {thread === 'all' ? `Showing all ${connections.length} connections` : `${matchCount} of ${connections.length} connections highlighted`}
            </p>
            <ul className="study-cards">
              {connections.map((connection) => {
                const { id, sourceEventId, targetEventId, sourcePassage, laterPassage } = connection;
                return (
                  <li key={id} className={`study-card${matches(connection) ? '' : ' faded'}`}>
                    <p className="study-event-pair">
                      {studyEvents.get(sourceEventId).title} <span aria-hidden="true">→</span> {studyEvents.get(targetEventId).title}
                    </p>
                    <a href={studyHref(search, 'passage', id)}>{sourcePassage} <span aria-hidden="true">→</span> {laterPassage}</a>
                    <ConnectionLabels connection={connection} />
                  </li>
                );
              })}
            </ul>
          </section>
        </>
      ) : (
        <section className="study-panel">
          <h2>No approved connections yet</h2>
          <p>Proposed connections are pending Greg’s approval and are not shown by default.</p>
          <a href={studyHref(search, 'web', undefined, true)}>Preview proposed connections</a>
        </section>
      )}
    </StudyPage>
  );
}
