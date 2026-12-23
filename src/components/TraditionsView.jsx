import React from 'react';
import { getVisibleConnections } from '../data/connections';
import { getVisibleStudyEntries } from '../data/studyVisibility';
import { traditions } from '../data/traditions';
import { StudyEmpty, StudyPage, studyHref } from './StudyViews';

function ReadingGroup({ title, readings, search, connections }) {
  return (
    <section className="study-reading-group">
      <h3>{title}</h3>
      <ul className="study-reading-grid">
        {readings.map(({ label, summary, citation, url, connectionId }) => {
          const href = url || (connections.has(connectionId) && studyHref(search, 'passage', connectionId));
          return (
            <li key={citation} className="study-reading">
              <h4>{label}</h4>
              <p>{summary}</p>
              <p className="study-attribution">{href ? <a href={href}>{citation}</a> : citation}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function TraditionsView({ search }) {
  const visible = getVisibleStudyEntries(traditions, search);
  const connections = new Set(getVisibleConnections(search).map(({ id }) => id));

  return (
    <StudyPage title="Traditions" search={search} view="traditions">
      {visible.length ? (
        <>
          <p className="study-intro">
            Compare selected Christian and Jewish readings of the same passages.
            The summaries point to specific sources; no reading stands for an entire tradition.
          </p>
          <div className="study-content">
            {visible.map(({ id, passage, question, christian, jewish }) => (
              <article className="study-panel" key={id} aria-labelledby={id}>
                <h2 id={id}>{passage}</h2>
                <p>{question}</p>
                <ReadingGroup title="Christian readings" readings={christian} search={search} connections={connections} />
                <ReadingGroup title="Jewish readings" readings={jewish} search={search} connections={connections} />
              </article>
            ))}
          </div>
        </>
      ) : <StudyEmpty title="No approved readings yet" search={search} view="traditions" />}
    </StudyPage>
  );
}
