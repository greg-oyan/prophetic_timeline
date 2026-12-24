import React from 'react';

export default function Hero({ onTextView }) {
  return (
    <section className="hero">
      <button className="hero-text-view" type="button" onClick={onTextView}>Text View</button>
      <h1>The Prophetic Timeline</h1>
      <p className="subtitle">
        From Creation to the New Creation &mdash; an immersive journey through
        Biblical prophetic history
      </p>
      <div className="scroll-hint">
        Begin the journey
        <span>&darr;</span>
      </div>
    </section>
  );
}
