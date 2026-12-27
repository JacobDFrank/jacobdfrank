export const emptySavedState = () => ({ saved: [], seen: [], art: '', hide: false });

export const readSavedState = (raw) => {
  if (raw === null) return emptySavedState();
  const value = JSON.parse(raw);
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError('Saved places must be an object.');
  }
  const saved = value.saved === undefined ? [] : value.saved;
  const seen = value.seen === undefined ? [] : value.seen;
  if (![saved, seen].every(list => Array.isArray(list) && list.every(id => typeof id === 'string'))) {
    throw new TypeError('Saved place IDs must be lists of strings.');
  }
  const hide = value.hide === undefined ? false : value.hide;
  if (typeof hide !== 'boolean') throw new TypeError('Hide saved must be true or false.');
  return { saved: [...new Set(saved)], seen: [...new Set(seen)], art: '', hide };
};

export const getMapsUrl = place =>
  `https://www.google.com/maps/place/${encodeURIComponent(place.name)}/data=!4m2!3m1!1s${place.id}`;

export const isNoteUpdated = (place, state, updatedIds) =>
  state.saved.includes(place.id) && updatedIds.includes(place.id) && !state.seen.includes(place.id);

export const isPlaceVisible = (place, state, updatedIds, holding) => {
  return !state.hide || !state.saved.includes(place.id)
    || isNoteUpdated(place, state, updatedIds) || holding.includes(place.id);
};
