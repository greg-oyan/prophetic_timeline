import React from 'react';
import { ReaderButtons, SearchButton, useReaderTools } from './ReaderTools';

export default function Hero({ onTextView }) {
  const { open } = useReaderTools();
  return (
    <section className="hero">
      <div className="hero-tools">
        <button className="hero-text-view" type="button" onClick={onTextView}>Text View</button>
        <SearchButton />
      </div>
      <h1>The Prophetic Timeline</h1>
      <p className="subtitle">
        From Creation to the New Creation &mdash; an immersive journey through
        Biblical prophetic history
      </p>
      <div className="hero-entry">
        <ReaderButtons />
        <button type="button" className="reader-button" aria-haspopup="dialog" onClick={(event) => open('overview', event.currentTarget)}>Explore overview</button>
      </div>
      <a className="scroll-hint" href="#era-1">
        Begin the journey
        <span>&darr;</span>
      </a>
    </section>
  );
}
