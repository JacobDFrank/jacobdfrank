import React, { useEffect, useRef, useState } from 'react';
import { getMapsUrl } from '../../utils/travelLists';
import TravelSources from './TravelSources';
import TravelCheckbox from './TravelCheckbox';

const TravelPlace = ({ place, articles, saved, updated, holding, hidden, disabled, onToggle, onHold, onFinish, onSeen }) => {
  const noteRef = useRef(null);
  const timerRef = useRef(null);
  const activeRef = useRef(true);
  const requestRef = useRef(0);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const collapsed = saved && !updated && !holding;

  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
      requestRef.current += 1;
      clearTimeout(timerRef.current);
    };
  }, []);

  const copy = async () => {
    const request = ++requestRef.current;
    clearTimeout(timerRef.current);
    setError('');
    try {
      if (!navigator.clipboard) throw new Error('Clipboard access is unavailable.');
      await navigator.clipboard.writeText(place.note);
    } catch (failure) {
      if (!activeRef.current || request !== requestRef.current) return;
      const selection = window.getSelection();
      if (selection && noteRef.current) {
        noteRef.current.focus();
        const range = document.createRange();
        range.selectNodeContents(noteRef.current);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      setError('Copying was blocked. Select and copy the note manually; it will stay open.');
      setFeedback('Press copy');
      return;
    }
    if (!activeRef.current || request !== requestRef.current) return;
    setFeedback('Copied');
    timerRef.current = setTimeout(() => {
      setFeedback('');
      onSeen(place.id);
      onFinish(place.id);
    }, 1900);
  };

  return (
    <li className={`travel-place${collapsed ? ' travel-place--saved' : ''}`} hidden={hidden}>
      <TravelCheckbox
        name={place.name}
        checked={saved}
        disabled={disabled}
        onChange={event => {
          requestRef.current += 1;
          clearTimeout(timerRef.current);
          setFeedback('');
          setError('');
          onToggle(place.id, event.target.checked);
        }}
      />
      <div className="travel-place__body">
        <h3>
          <a className="travel-place__title-link" href={getMapsUrl(place)} target="_blank" rel="noopener noreferrer">
            {place.name}
          </a>
          <TravelSources sources={place.sources} articles={articles} />
          {place.area && <span className="travel-place__area">{place.area}</span>}
        </h3>
        {!collapsed && (
          <>
            {updated && <p className="travel-place__warning">This note changed since you saved the place. Copy it again.</p>}
            <p className="travel-place__note" ref={noteRef} tabIndex={-1}>{place.note}</p>
            {place.warning && <p className="travel-place__warning">{place.warning}</p>}
            {error && <p className="travel-place__error" role="alert">{error}</p>}
          </>
        )}
      </div>
      {!collapsed && (
        <div className="travel-place__actions">
          <a
            className="travel-place__go"
            href={getMapsUrl(place)}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={disabled}
            onClick={event => {
              if (disabled) {
                event.preventDefault();
                return;
              }
              onHold(place.id);
              onToggle(place.id, true);
              copy();
            }}
          >
            {feedback || 'Copy note and open'}
          </a>
          <a className="travel-place__map" href={getMapsUrl(place)} target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" focusable="false">
              <path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            Show on map
          </a>
        </div>
      )}
      <span className="sr-only" role="status" aria-live="polite">
        {feedback && !error ? 'Note copied' : ''}
      </span>
    </li>
  );
};

export default TravelPlace;
