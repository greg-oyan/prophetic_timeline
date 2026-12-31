import React from 'react';
import { SearchButton, useReaderTools } from './ReaderTools';

export default function Hero({ onTextView }) {
  const { open } = useReaderTools();
  return (
    <section className="hero">
      <div className="hero-tools">
        <button className="hero-tool" type="button" aria-haspopup="dialog" onClick={(event) => open('overview', event.currentTarget)}>Overview</button>
        <button className="hero-tool" type="button" onClick={onTextView}>Text View</button>
        <SearchButton />
      </div>
      <h1>The Prophetic Timeline</h1>
      <p className="subtitle">
        From Creation to the New Creation &mdash; an immersive journey through
        Biblical prophetic history
      </p>
      <a className="scroll-hint" href="#era-1">
        Begin the journey
        <span aria-hidden="true">&darr;</span>
      </a>
    </section>
  );
}
