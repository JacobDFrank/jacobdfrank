import React, { useEffect, useState } from 'react';
import { emptySavedState, isNoteUpdated, isPlaceVisible, readSavedState } from '../../utils/travelLists';
import TravelArticles from './TravelArticles';
import TravelFilters from './TravelFilters';
import TravelPlace from './TravelPlace';
import TravelSources from './TravelSources';

const TravelChecklist = ({ guide }) => {
  const [state, setState] = useState(emptySavedState);
  const [ready, setReady] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [holding, setHolding] = useState([]);
  const [storageError, setStorageError] = useState('');

  useEffect(() => {
    try {
      setState(readSavedState(window.localStorage.getItem(guide.storageKey)));
    } catch (error) {
      setStorageError('Saved places could not be restored. Changes can still be made here, but may not survive a refresh.');
    }
    setReady(true);
  }, [guide]);

  useEffect(() => {
    if (!ready || !dirty) return;
    try {
      window.localStorage.setItem(guide.storageKey, JSON.stringify(state));
      setStorageError('');
    } catch (error) {
      setStorageError('This browser cannot store saved places. Changes will be kept only while this page stays open.');
    }
  }, [state, ready, dirty, guide.storageKey]);

  const updateState = (update) => {
    setDirty(true);
    setState(update);
  };

  const toggle = (id, checked) => {
    if (!checked) setHolding(current => current.filter(value => value !== id));
    updateState(current => ({
      ...current,
      saved: checked ? [...new Set([...current.saved, id])] : current.saved.filter(value => value !== id),
      seen: checked ? [...new Set([...current.seen, id])] : current.seen,
    }));
  };
  const places = guide.groups.flatMap(group => group.places);
  const visible = place => isPlaceVisible(place, state, guide.updatedIds, holding);
  const skipped = guide.skipped;

  return (
    <div className="travel-checklist">
      <p className="travel-checklist__instructions">
        Copy note and open copies the note and opens the place in Google Maps. There, press Save,
        choose Want to go, and paste the note. Untick a place here to get its note back.
      </p>
      {storageError && <p className="travel-checklist__error" role="alert">{storageError}</p>}
      <TravelFilters
        state={state}
        total={places.length}
        savedCount={places.filter(place => state.saved.includes(place.id)).length}
        disabled={!ready}
        onHide={() => updateState(current => ({ ...current, hide: !current.hide }))}
      />
      {!places.some(visible) && <p className="travel-checklist__empty">Nothing left to save with this filter.</p>}
      {guide.groups.map(group => (
        <section className="travel-checklist__group" key={group.category} hidden={!group.places.some(visible)}>
          <h2>{group.category}</h2>
          <ul>
            {group.places.map(place => (
              <TravelPlace
                key={place.id}
                place={place}
                articles={guide.articles}
                saved={state.saved.includes(place.id)}
                updated={isNoteUpdated(place, state, guide.updatedIds)}
                holding={holding.includes(place.id)}
                hidden={!visible(place)}
                disabled={!ready}
                onToggle={toggle}
                onHold={id => setHolding(current => [...new Set([...current, id])])}
                onFinish={id => setHolding(current => current.filter(value => value !== id))}
                onSeen={id => updateState(current => ({ ...current, seen: [...new Set([...current.seen, id])] }))}
              />
            ))}
          </ul>
        </section>
      ))}
      {skipped.length > 0 && (
        <section className="travel-checklist__group travel-checklist__skipped">
          <h2>Skip these</h2>
          <ul>
            {skipped.map(place => (
              <li key={place.name}>
                <h3>{place.name}<TravelSources sources={place.sources} articles={guide.articles} /></h3>
                <p>{place.note}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      <TravelArticles articles={guide.articles} />
    </div>
  );
};

export default TravelChecklist;
