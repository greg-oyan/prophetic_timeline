import React, { lazy, Suspense, useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { eras } from './data/timeline';
import ProgressBar from './components/ProgressBar';
import Navigation from './components/Navigation';
import Hero from './components/Hero';
import EraSection from './components/EraSection';
import Closing from './components/Closing';
import TextView from './components/TextView';
import { StudyLinks } from './components/StudyViews';
import Minimap from './components/Minimap';
import { ReaderDialog, ReaderTools, useReaderTools } from './components/ReaderTools';
import { currentEventId, goToReader, jumpedEventId, readingEvents, scrollToReadingId } from './reading';

import './styles/base.css';
import './styles/navigation.css';
import './styles/hero.css';
import './styles/era.css';
import './styles/events.css';
import './styles/closing.css';
import './styles/text-view.css';
import './styles/study-views.css';
import './styles/reader-tools.css';

const studyViews = new Map([
  ['web', lazy(() => import('./components/WebView'))],
  ['passage', lazy(() => import('./components/PassageView'))],
  ['traditions', lazy(() => import('./components/TraditionsView'))],
  ['dates', lazy(() => import('./components/DateRangesView'))],
  ['guided', lazy(() => import('./components/GuidedPathView'))],
]);

// Just below the scroll-margin that jumps leave above a card, whatever the viewport height.
const readingLine = 120;

function readingIndex(positions, atBottom) {
  const jumped = readingEvents.findIndex(({ id }) => id === jumpedEventId());
  if (jumped !== -1) return jumped;
  if (atBottom) return positions.length - 1;
  const index = positions.findIndex(({ bottom }) => bottom > readingLine);
  return index === -1 ? positions.length - 1 : index;
}

function Timeline({ onTextView }) {
  const [{ progress, eraIndex, activeIndex, visibleEvents, navVisible }, setPosition] = useState({
    progress: 0, eraIndex: 0, activeIndex: 0, visibleEvents: [], navVisible: false,
  });
  const [linkedEvent, setLinkedEvent] = useState(currentEventId);
  const { close, open, panel } = useReaderTools();
  const era = eras[eraIndex];
  const scrub = useCallback((id) => {
    setPosition((previous) => ({ ...previous, activeIndex: readingEvents.findIndex((event) => event.id === id) }));
    scrollToReadingId(`event-${id}`);
  }, []);

  function jumpFromOverview(id) {
    close({ restoreFocus: false });
    scrollToReadingId(`event-${id}`, true);
  }

  useEffect(() => {
    const sections = eras.map(({ id }) => document.getElementById(id));
    const cards = readingEvents.map(({ id }) => document.getElementById(`event-${id}`));
    const layers = sections.map((section) => section.querySelector('.parallax-bg .layer'));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const height = window.innerHeight;
        const scroll = window.scrollY;
        const sectionsInView = sections.map((section) => section.getBoundingClientRect());
        const positions = cards.map((card) => card.getBoundingClientRect());
        const maxScroll = document.documentElement.scrollHeight - height;
        setPosition({
          progress: maxScroll > 0 ? Math.min(100, Math.round(scroll / maxScroll * 100)) : 0,
          eraIndex: Math.max(0, sectionsInView.findLastIndex(({ top }) => top <= height * 0.4)),
          activeIndex: readingIndex(positions, maxScroll > 0 && scroll >= maxScroll - 2),
          visibleEvents: readingEvents.filter((_, i) => positions[i].bottom > 0 && positions[i].top < height).map(({ id }) => id),
          navVisible: scroll > height * 0.5,
        });
        layers.forEach((layer, index) => {
          const { top, bottom } = sectionsInView[index];
          if (reduced.matches) layer.style.transform = '';
          else if (bottom >= -200 && top <= height + 200) layer.style.transform = `translateY(${top / height * -30}px)`;
        });
      });
    };
    const syncHash = () => {
      const event = currentEventId();
      setLinkedEvent(event);
      if (event) scrollToReadingId(`event-${event}`);
      onScroll();
    };
    syncHash();
    if (/^#era-\d+$/.test(window.location.hash)) scrollToReadingId(window.location.hash.slice(1));
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('hashchange', syncHash);
    reduced.addEventListener('change', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('hashchange', syncHash);
      reduced.removeEventListener('change', onScroll);
    };
  }, []);

  return (
    <>
      <header>
        <ProgressBar progress={progress} color={era.accent} />
        <Navigation
          currentEra={era.name}
          visible={navVisible}
          accentColor={era.accent}
        />
        <div className={`reader-hud${navVisible ? ' is-visible' : ''}`}>
          <span>Event {activeIndex + 1} / {readingEvents.length}</span>
          <button type="button" className="reader-button" onClick={(event) => open('overview', event.currentTarget)} aria-haspopup="dialog">Overview</button>
        </div>
        <a className="skip-link" href="#timeline-main">Skip to main content</a>
      </header>
      <main id="timeline-main" className="timeline-main" tabIndex={-1}>
        <Hero onTextView={onTextView} />
        {eras.map((item) => (
          <EraSection key={item.id} era={item} linkedEvent={linkedEvent} />
        ))}
        <Closing />
      </main>
      {panel === 'overview' && (
        <ReaderDialog title="Timeline overview">
          <Minimap activeIndex={activeIndex} visibleEvents={visibleEvents} onScrub={scrub} onJump={jumpFromOverview} />
        </ReaderDialog>
      )}
      {createPortal(
        <StudyLinks />,
        document.getElementById('timeline-study-nav'),
      )}
    </>
  );
}

function Reader() {
  const search = window.location.search;
  const view = new URLSearchParams(search).get('view');
  const View = studyViews.get(view);
  if (View) {
    return (
      <Suspense fallback={<main className="study-page"><p role="status">Loading study view…</p></main>}>
        <View search={search} />
      </Suspense>
    );
  }
  return view === 'text'
    ? <TextView onBack={() => goToReader('')} />
    : <Timeline onTextView={() => goToReader('text')} />;
}

export default function App() {
  return <ReaderTools><Reader /></ReaderTools>;
}
