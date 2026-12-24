import React, { createContext, lazy, Suspense, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';

const SearchPanel = lazy(() => import('./SearchPanel'));

const ReaderToolsContext = createContext(null);
const modifiers = [
  ['Ctrl / ⌘ K', 'Open search'],
  ['?', 'Open keyboard shortcuts'],
  ['↑ / ↓', 'Select a search result'],
  ['← / →', 'Move between events on the minimap'],
  ['Enter', 'Open the selected search result or minimap event'],
  ['Esc', 'Close the open panel'],
];

export function useReaderTools() {
  return useContext(ReaderToolsContext);
}

export function ReaderDialog({ title, children }) {
  const ref = useRef(null);
  const { close } = useReaderTools();
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, []);
  return (
    <dialog
      ref={ref}
      className="reader-dialog"
      aria-labelledby="reader-dialog-title"
      onCancel={(event) => { event.preventDefault(); close(); }}
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}
    >
      <div className="reader-dialog-inner">
        <header>
          <h2 id="reader-dialog-title">{title}</h2>
          <button type="button" className="reader-button" onClick={() => close()}>Close <kbd>Esc</kbd></button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

export function ReaderTools({ children }) {
  const [panel, setPanel] = useState('');
  const origin = useRef(null);
  const open = useCallback((next, trigger = document.activeElement) => {
    if (!document.querySelector('.reader-dialog[open]')) origin.current = trigger;
    setPanel(next);
  }, []);
  const close = useCallback(({ restoreFocus = true } = {}) => {
    document.querySelector('.reader-dialog[open]')?.close();
    setPanel('');
    if (restoreFocus && origin.current?.isConnected) origin.current.focus({ preventScroll: true });
    origin.current = null;
  }, []);

  useEffect(() => {
    function keydown(event) {
      if (event.defaultPrevented || event.repeat || event.isComposing) return;
      if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (panel === 'search') close();
        else open('search');
      } else if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey &&
        !event.target.closest?.('input, textarea, select, [contenteditable]')) {
        event.preventDefault();
        if (panel === 'shortcuts') close();
        else open('shortcuts');
      }
    }
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  }, [close, open, panel]);

  return (
    <ReaderToolsContext.Provider value={{ panel, open, close }}>
      {children}
      {panel === 'search' && (
        <Suspense fallback={<ReaderDialog title="Search the timeline"><p role="status">Loading search…</p></ReaderDialog>}>
          <SearchPanel />
        </Suspense>
      )}
      {panel === 'shortcuts' && (
        <ReaderDialog title="Keyboard shortcuts">
          <dl className="reader-shortcuts">
            {modifiers.map(([key, description]) => <div key={key}><dt><kbd>{key}</kbd></dt><dd>{description}</dd></div>)}
          </dl>
        </ReaderDialog>
      )}
    </ReaderToolsContext.Provider>
  );
}

export function CopyLink({ getLink, label = 'Copy view link' }) {
  const [status, setStatus] = useState('');
  const [fallback, setFallback] = useState('');
  async function copy() {
    const link = getLink().toString();
    setStatus('');
    try {
      await navigator.clipboard.writeText(link);
      setFallback('');
      setStatus('Link copied');
    } catch {
      setFallback(link);
      setStatus('Could not copy automatically. Select the link to copy it.');
    }
  }
  return (
    <span className="copy-link">
      <button className="reader-button" type="button" onClick={copy}>{label}</button>
      <span className="copy-status" aria-live="polite">{status}</span>
      {fallback && <input aria-label="Permalink" value={fallback} readOnly onFocus={(event) => event.target.select()} />}
    </span>
  );
}

export function ReaderButtons() {
  const { open } = useReaderTools();
  return (
    <div className="reader-actions">
      <button className="reader-button" type="button" aria-haspopup="dialog" onClick={(event) => open('search', event.currentTarget)}>Search <kbd>Ctrl / ⌘ K</kbd></button>
      <button className="reader-button" type="button" aria-haspopup="dialog" onClick={(event) => open('shortcuts', event.currentTarget)}>Shortcuts <kbd>?</kbd></button>
      <CopyLink getLink={() => {
        const url = new URL(window.location.href);
        url.hash = '';
        url.searchParams.delete('event');
        return url;
      }} />
    </div>
  );
}
