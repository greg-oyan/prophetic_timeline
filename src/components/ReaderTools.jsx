import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import SearchPanel from './SearchPanel';

const ReaderToolsContext = createContext(null);
// Matches the media query in reader-tools.css that hides keyboard hints.
export const noKeyboardHints = '(max-width: 767.98px), (hover: none), (pointer: coarse)';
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
  const pressedBackdrop = useRef(false);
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
      onPointerDown={(event) => { pressedBackdrop.current = event.target === event.currentTarget; }}
      onClick={(event) => { if (pressedBackdrop.current && event.target === event.currentTarget) close(); }}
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
      {panel === 'search' && <SearchPanel />}
      {panel === 'shortcuts' && (
        <ReaderDialog title="Keyboard shortcuts">
          <dl className="reader-shortcuts">
            {modifiers.map(([key, description]) => <div key={key}><dt><kbd>{key}</kbd></dt><dd>{description}</dd></div>)}
          </dl>
        </ReaderDialog>
      )}
      {createPortal(
        <button className="shortcut-help" type="button" aria-haspopup="dialog" onClick={(event) => open('shortcuts', event.currentTarget)}>Keyboard shortcuts</button>,
        document.getElementById('shortcut-help'),
      )}
    </ReaderToolsContext.Provider>
  );
}

export function CopyLink({ getLink, label = 'Copy view link', quiet = false }) {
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
    <span className={quiet ? 'copy-link copy-link-quiet' : 'copy-link'}>
      {quiet ? (
        <button type="button" aria-label={label} title={label} onClick={copy}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1" /><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" />
          </svg>
        </button>
      ) : <button className="reader-button" type="button" onClick={copy}>{label}</button>}
      <span className="copy-status" aria-live="polite">{status}</span>
      {fallback && <input aria-label="Permalink" value={fallback} readOnly onFocus={(event) => event.target.select()} />}
    </span>
  );
}

export function SearchButton() {
  const { open } = useReaderTools();
  return (
    <button className="reader-button search-button" type="button" aria-label="Search" title="Search (Ctrl+K or ⌘K)" aria-haspopup="dialog" onClick={(event) => open('search', event.currentTarget)}>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </svg>
    </button>
  );
}

export function ReaderButtons() {
  return (
    <div className="reader-actions">
      <CopyLink getLink={() => {
        const url = new URL(window.location.href);
        url.hash = '';
        url.searchParams.delete('event');
        return url;
      }} />
    </div>
  );
}
