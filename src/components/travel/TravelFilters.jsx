import React from 'react';

const TravelFilters = ({ state, total, savedCount, onHide, disabled }) => (
  <div className="travel-filters" role="group" aria-label="Saved places">
    <button type="button" aria-pressed={state.hide} onClick={onHide} disabled={disabled}>
      Hide saved
    </button>
    <span className="travel-filters__count" role="status" aria-live="polite">
      {savedCount} of {total} saved
    </span>
  </div>
);

export default TravelFilters;
