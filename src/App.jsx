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

import './styles/base.css';
import './styles/navigation.css';
import './styles/hero.css';
import './styles/era.css';
import './styles/events.css';
import './styles/closing.css';
import './styles/text-view.css';
import './styles/study-views.css';

const studyViews = new Map([
  ['web', lazy(() => import('./components/WebView'))],
  ['passage', lazy(() => import('./components/PassageView'))],
  ['traditions', lazy(() => import('./components/TraditionsView'))],
  ['dates', lazy(() => import('./components/DateRangesView'))],
  ['guided', lazy(() => import('./components/GuidedPathView'))],
]);

function Timeline({ onTextView }) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [currentEra, setCurrentEra] = useState(eras[0].name);
  const [navVisible, setNavVisible] = useState(false);

  const accentColor =
    eras.find((e) => e.name === currentEra)?.accent || '#c8a96e';

  const handleScroll = useCallback(() => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    setScrollProgress(progress);
    setNavVisible(scrollTop > window.innerHeight * 0.5);

    // Determine current era
    const scrollCenter = scrollTop + window.innerHeight * 0.4;
    const sections = document.querySelectorAll('.era-section');
    sections.forEach((section) => {
      const top = section.offsetTop;
      const bottom = top + section.offsetHeight;
      if (scrollCenter >= top && scrollCenter < bottom) {
        const name = section.getAttribute('data-era');
        if (name) setCurrentEra(name);
      }
    });
  }, []);

  // Parallax
  const handleParallax = useCallback(() => {
    document.querySelectorAll('.parallax-bg .layer').forEach((layer) => {
      const section = layer.closest('.era-section');
      if (!section) return;
      const rect = section.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > window.innerHeight + 200) return;
      const offset = (rect.top / window.innerHeight) * -30;
      layer.style.transform = `translateY(${offset}px)`;
    });
  }, []);

  useEffect(() => {
    const onScroll = () => {
      requestAnimationFrame(() => {
        handleScroll();
        handleParallax();
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [handleScroll, handleParallax]);

  return (
    <>
      <ProgressBar progress={scrollProgress} color={accentColor} />
      <Navigation
        currentEra={currentEra}
        visible={navVisible}
        accentColor={accentColor}
      />
      <Hero onTextView={onTextView} />
      {eras.map((era) => (
        <EraSection key={era.id} era={era} />
      ))}
      <Closing />
      {createPortal(
        <StudyLinks />,
        document.getElementById('timeline-study-nav'),
      )}
    </>
  );
}

function navigateToView(view) {
  const url = new URL(window.location.href);
  if (view) url.searchParams.set('view', view);
  else url.searchParams.delete('view');
  url.hash = '';
  window.location.assign(url);
}

export default function App() {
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
    ? <TextView onBack={() => navigateToView()} />
    : <Timeline onTextView={() => navigateToView('text')} />;
}
