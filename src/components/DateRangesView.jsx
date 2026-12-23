import React from 'react';
import { dateRanges } from '../data/dateRanges';
import { getVisibleStudyEntries } from '../data/studyVisibility';
import { eras } from '../data/timeline';
import { StudyEmpty, StudyPage, studyEvents, studyHref } from './StudyViews';

export default function DateRangesView({ search }) {
  const visible = getVisibleStudyEntries(dateRanges, search);
  const textView = studyHref(search, 'text', undefined, false);

  return (
    <StudyPage title="Date Ranges" search={search} view="dates">
      {visible.length ? (
        <>
          <p className="study-intro">
            A date for an event is not necessarily a date for the text that describes it.
            These ranges show where the evidence is uncertain or depends on a particular reconstruction.
          </p>
          <div className="study-content study-reading-grid">
            {visible.map(({ id, title, eraId, eventIds, range, explanation, sources }) => (
              <article className="study-panel" key={id} aria-labelledby={id}>
                <p className="study-kicker"><a href={`${textView}#${eraId}`}>{eras.find(({ id }) => id === eraId).name}</a></p>
                <h2 id={id}>{title}</h2>
                <p className="study-range">{range}</p>
                <p>{explanation}</p>
                <h3 className="study-small-heading">Related timeline events</h3>
                <ul className="study-reference-list">
                  {eventIds.map((id) => <li key={id}><a href={`${textView}#event-${id}`}>{studyEvents.get(id).title}</a></li>)}
                </ul>
                <h3 className="study-small-heading">Evidence and further reading</h3>
                <ul className="study-reference-list">
                  {sources.map(({ citation, url }) => <li key={citation}>{url ? <a href={url}>{citation}</a> : citation}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </>
      ) : <StudyEmpty title="No approved date ranges yet" search={search} view="dates" />}
    </StudyPage>
  );
}
