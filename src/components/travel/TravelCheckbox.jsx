import React from 'react';

const TravelCheckbox = ({ name, checked, disabled, onChange }) => (
  <label className="travel-place__check">
    <input type="checkbox" aria-label={`Saved ${name}`} checked={checked} disabled={disabled} onChange={onChange} />
    <span className="travel-place__check-box" aria-hidden="true">
      <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2.5" focusable="false">
        <path d="m4 9 3 3 7-7" />
      </svg>
    </span>
  </label>
);

export default TravelCheckbox;
