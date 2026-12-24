import React from 'react';
import { getVisibleConnections } from '../data/connections';
import { getGuidedMinutes, guidedPath } from '../data/guidedPath';
import { getVisibleStudyEntries } from '../data/studyVisibility';
import { StudyEmpty, StudyPage, studyEvents, studyHref } from './StudyViews';

export default function GuidedPathView({ search }) {
  const [path] = getVisibleStudyEntries([guidedPath], search);
  const connections = new Map(getVisibleConnections(search).map((connection) => [connection.id, connection]));

  return (
    <StudyPage title="Guided Path" search={search} view="guided">
      {path ? (
        <>
          <header className="study-panel study-path-intro">
            <p className="study-kicker">{getGuidedMinutes(path)} minutes total · {path.stops.length} stops</p>
            <h2>{path.title}</h2>
            <p>{path.description}</p>
          </header>
          <ol className="study-content study-stops" aria-label="Guided path stops">
            {path.stops.map(({ title, connectionId, eventIds, minutes, questions }, index) => {
              const connection = connections.get(connectionId);
              return (
                <li className="study-panel" key={connectionId}>
                  <p className="study-kicker">Stop {index + 1} · {minutes} minutes</p>
                  <h3>{title}</h3>
                  <p className="study-event-pair">{eventIds.map((id) => studyEvents.get(id).title).join(' → ')}</p>
                  {connection ? (
                    <a href={studyHref(search, 'passage', connectionId)}>
                      Read {connection.sourcePassage} and {connection.laterPassage}
                    </a>
                  ) : <p>Passage pair not yet available in this view.</p>}
                  <h4 className="study-small-heading">Discussion questions</h4>
                  <ul className="study-questions">
                    {questions.map((question) => <li key={question}>{question}</li>)}
                  </ul>
                </li>
              );
            })}
          </ol>
        </>
      ) : <StudyEmpty title="No approved guided path yet" search={search} view="guided" />}
    </StudyPage>
  );
}
